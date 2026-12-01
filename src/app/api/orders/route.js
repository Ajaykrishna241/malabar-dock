import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase";

export async function POST(request) {
  const adminDb = getAdminSupabase();

  if (!adminDb) {
    return NextResponse.json(
      {
        error:
          "Supabase is not configured yet. Add your Supabase keys to .env.local first.",
      },
      { status: 503 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request data." }, { status: 400 });
  }

  const customerName = String(body.customer_name || "").trim();
  const customerPhone = String(body.customer_phone || "").trim();
  const customerEmail = String(body.customer_email || "").trim();
  const shippingAddress = String(body.shipping_address || "").trim();
  const utrNumber = String(body.utr_number || "").trim().toUpperCase();
  const screenshotUrl = String(body.screenshot_url || "").trim();
  const items = Array.isArray(body.items) ? body.items : [];

  if (!customerName || !customerPhone || !shippingAddress) {
    return NextResponse.json(
      { error: "Name, phone number, and shipping address are required." },
      { status: 400 }
    );
  }

  if (items.length === 0) {
    return NextResponse.json(
      { error: "Your bag is empty." },
      { status: 400 }
    );
  }

  if (!/^[A-Z0-9]{8,30}$/.test(utrNumber)) {
    return NextResponse.json(
      { error: "Please enter a valid UTR / Transaction ID (8–30 letters/numbers)." },
      { status: 400 }
    );
  }

  if (!screenshotUrl.startsWith("https://")) {
    return NextResponse.json(
      { error: "Please upload your payment screenshot." },
      { status: 400 }
    );
  }

  // Verify product prices from the database so totals cannot be tampered with
  const productIds = items.map((item) => item.id).filter(Boolean);
  const { data: dbProducts, error: productErr } = await adminDb
    .from("products")
    .select("id, name, price, in_stock")
    .in("id", productIds);

  if (productErr) {
    return NextResponse.json(
      { error: "Could not verify product prices.", details: productErr.message },
      { status: 500 }
    );
  }

  const productMap = new Map((dbProducts || []).map((p) => [p.id, p]));
  const verifiedItems = [];
  let calculatedTotal = 0;

  for (const item of items) {
    const dbProduct = productMap.get(item.id);
    if (!dbProduct) {
      return NextResponse.json(
        {
          error:
            "One or more items in your bag are preview items or no longer exist. Please refresh the store after connecting Supabase.",
        },
        { status: 400 }
      );
    }
    if (!dbProduct.in_stock) {
      return NextResponse.json(
        { error: `${dbProduct.name} is currently sold out.` },
        { status: 400 }
      );
    }

    const quantity = Math.max(1, Math.min(20, Number(item.quantity) || 1));
    calculatedTotal += dbProduct.price * quantity;

    verifiedItems.push({
      id: dbProduct.id,
      name: dbProduct.name,
      price: dbProduct.price,
      size: String(item.size || "M"),
      quantity,
    });
  }

  // Prevent submitting the same UTR twice
  const { data: existingUtr } = await adminDb
    .from("orders")
    .select("id")
    .eq("utr_number", utrNumber)
    .maybeSingle();

  if (existingUtr) {
    return NextResponse.json(
      { error: "This UTR / Transaction ID has already been submitted." },
      { status: 409 }
    );
  }

  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const orderCode = `MD-${randomDigits}`;

  const { data: createdOrder, error: insertError } = await adminDb
    .from("orders")
    .insert({
      order_code: orderCode,
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_email: customerEmail,
      shipping_address: shippingAddress,
      items: verifiedItems,
      total_amount: calculatedTotal,
      utr_number: utrNumber,
      screenshot_url: screenshotUrl,
      payment_status: "pending",
    })
    .select("id, order_code, total_amount, utr_number, payment_status, created_at")
    .single();

  if (insertError) {
    return NextResponse.json(
      { error: "Failed to save order.", details: insertError.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ order: createdOrder }, { status: 201 });
}

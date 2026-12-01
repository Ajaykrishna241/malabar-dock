import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase";

export async function GET(request) {
  const adminDb = getAdminSupabase();

  if (!adminDb) {
    return NextResponse.json(
      { error: "Supabase is not configured yet." },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(request.url);
  const query = String(searchParams.get("q") || "").trim().toUpperCase();

  if (!/^[A-Z0-9-]{4,35}$/.test(query)) {
    return NextResponse.json(
      { error: "Enter a valid Order Code (e.g. MD-4821) or UTR number." },
      { status: 400 }
    );
  }

  // Only expose safe order status fields publicly
  const { data, error } = await adminDb
    .from("orders")
    .select("order_code, customer_name, items, total_amount, utr_number, payment_status, created_at")
    .or(`order_code.eq.${query},utr_number.eq.${query}`)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Could not look up order.", details: error.message },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "No order found matching that Order Code or UTR." },
      { status: 404 }
    );
  }

  return NextResponse.json({ order: data });
}

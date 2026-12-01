import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getAdminSupabase } from "@/lib/supabase";

export async function POST(request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const adminDb = getAdminSupabase();
  if (!adminDb) {
    return NextResponse.json(
      { error: "Supabase is not configured in .env.local." },
      { status: 503 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = String(body.name || "").trim();
  const description = String(body.description || "").trim();
  const category = String(body.category || "Tees").trim();
  const price = Number(body.price);
  const sizes = Array.isArray(body.sizes) && body.sizes.length > 0
    ? body.sizes
    : ["S", "M", "L", "XL"];
  const imageUrl = String(body.image_url || "").trim();

  if (!name || !Number.isInteger(price) || price <= 0 || !imageUrl.startsWith("https://")) {
    return NextResponse.json(
      { error: "Product name, positive whole price, and valid image are required." },
      { status: 400 }
    );
  }

  const { data, error } = await adminDb
    .from("products")
    .insert({
      name,
      description,
      price,
      category,
      sizes,
      image_url: imageUrl,
      in_stock: true,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Failed to add product.", details: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ product: data }, { status: 201 });
}

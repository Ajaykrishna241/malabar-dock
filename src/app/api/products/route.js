import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { DEMO_PRODUCTS } from "@/lib/demoData";

export async function GET() {
  // If Supabase credentials are not set yet, return starter preview products
  if (!supabase) {
    return NextResponse.json({
      products: DEMO_PRODUCTS,
      isDemo: true,
    });
  }

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Failed to load products from Supabase.", details: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    products: data || [],
    isDemo: false,
  });
}

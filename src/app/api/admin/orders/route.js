import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getAdminSupabase } from "@/lib/supabase";

export async function GET() {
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

  const { data, error } = await adminDb
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Failed to load orders.", details: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ orders: data || [] });
}

import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getAdminSupabase } from "@/lib/supabase";

export async function PATCH(request, { params }) {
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

  const { id } = await params;
  const body = await request.json();

  const { data, error } = await adminDb
    .from("products")
    .update({ in_stock: Boolean(body.in_stock) })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Could not update product.", details: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ product: data });
}

export async function DELETE(_request, { params }) {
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

  const { id } = await params;
  const { error } = await adminDb.from("products").delete().eq("id", id);

  if (error) {
    return NextResponse.json(
      { error: "Could not delete product.", details: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ deleted: true });
}

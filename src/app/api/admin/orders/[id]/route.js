import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getAdminSupabase } from "@/lib/supabase";

const ALLOWED_STATUSES = ["pending", "verified", "rejected"];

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
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const nextStatus = String(body.payment_status || "").toLowerCase();
  if (!ALLOWED_STATUSES.includes(nextStatus)) {
    return NextResponse.json(
      { error: "Invalid payment status." },
      { status: 400 }
    );
  }

  const { data, error } = await adminDb
    .from("orders")
    .update({ payment_status: nextStatus })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Could not update order.", details: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ order: data });
}

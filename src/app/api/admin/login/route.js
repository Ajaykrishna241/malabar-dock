import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminCookieValue,
  isAdminAuthenticated,
  verifyAdminPin,
} from "@/lib/adminAuth";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const check = verifyAdminPin(body.pin);
  if (!check.ok) {
    const status = check.reason.includes("not set") ? 503 : 401;
    return NextResponse.json({ error: check.reason }, { status });
  }

  const response = NextResponse.json({ authenticated: true });
  response.cookies.set(ADMIN_COOKIE_NAME, createAdminCookieValue(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}

import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "malabar_admin_session";

function getSecretPin() {
  return process.env.ADMIN_SECRET_PIN || "";
}

function signToken(pin) {
  return crypto
    .createHmac("sha256", pin)
    .update("malabar-dock-admin-v1")
    .digest("hex");
}

export function verifyAdminPin(inputPin) {
  const realPin = getSecretPin();
  if (!realPin) {
    return { ok: false, reason: "ADMIN_SECRET_PIN is not set in .env.local." };
  }

  const a = Buffer.from(String(inputPin || ""));
  const b = Buffer.from(realPin);
  if (a.length !== b.length) {
    return { ok: false, reason: "Incorrect PIN." };
  }

  const match = crypto.timingSafeEqual(a, b);
  return match ? { ok: true } : { ok: false, reason: "Incorrect PIN." };
}

export function createAdminCookieValue() {
  const realPin = getSecretPin();
  return signToken(realPin);
}

export async function isAdminAuthenticated() {
  const realPin = getSecretPin();
  if (!realPin) return false;

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return false;

  const expected = signToken(realPin);
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;

  return crypto.timingSafeEqual(a, b);
}

import { createHmac, timingSafeEqual } from "crypto";
import { authSecret } from "@/lib/secret";

export function seal(value: string, ttlMs = 10 * 60 * 1000) {
  const body = Buffer.from(JSON.stringify({ v: value, exp: Date.now() + ttlMs })).toString("base64url");
  const sig = createHmac("sha256", authSecret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function openSeal(token: string | undefined | null): string | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = createHmac("sha256", authSecret()).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as { v?: string; exp?: number };
    if (!payload.v || !payload.exp || payload.exp < Date.now()) return null;
    return payload.v;
  } catch {
    return null;
  }
}

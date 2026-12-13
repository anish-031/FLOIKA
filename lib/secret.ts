const DEV_SECRET = "floika-dev-only-secret-not-for-production";

function building() {
  return process.env.NEXT_PHASE === "phase-production-build" || process.env.npm_lifecycle_event === "build";
}

export function authSecret() {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  if (process.env.NODE_ENV !== "production" || building()) return DEV_SECRET;
  throw new Error("AUTH_SECRET is not ready.");
}

export async function warmAuthSecret() {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  if (!process.env.DATABASE_URL) {
    if (process.env.NODE_ENV !== "production") process.env.AUTH_SECRET = DEV_SECRET;
    return process.env.AUTH_SECRET;
  }
  const { randomBytes } = await import("node:crypto");
  const { getDoc, setDoc } = await import("@/lib/store");
  const existing = await getDoc<string>("auth:secret");
  if (typeof existing === "string" && existing.length >= 32) {
    process.env.AUTH_SECRET = existing;
    return existing;
  }
  const created = randomBytes(32).toString("base64url");
  await setDoc("auth:secret", created);
  process.env.AUTH_SECRET = created;
  return created;
}

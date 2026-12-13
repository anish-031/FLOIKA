import type { AuthModes, Social } from "@/lib/account-types";

export function oauthConfigured(provider: Social) {
  if (provider === "google") return Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
  if (provider === "discord") return Boolean(process.env.AUTH_DISCORD_ID && process.env.AUTH_DISCORD_SECRET);
  return Boolean(process.env.AUTH_X_ID && process.env.AUTH_X_SECRET);
}

export const DEMO_ADMIN_SALT = "a11ce0000000000000000000000000ad";

export function demoAdminEmail() {
  const first = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .find(Boolean);
  return first || null;
}

export function demoAllowed() {
  if (process.env.AUTH_DEMO === "0") return false;
  if (process.env.AUTH_DEMO === "1") return true;
  return !oauthConfigured("google") && !oauthConfigured("discord") && !oauthConfigured("x");
}

export function providerMode(provider: Social): "live" | "demo" | "off" {
  if (oauthConfigured(provider)) return "live";
  if (demoAllowed()) return "demo";
  return "off";
}

export function authModes(): AuthModes {
  return {
    google: providerMode("google"),
    discord: providerMode("discord"),
    x: providerMode("x"),
    demo: demoAllowed(),
    demoAdmin: demoAllowed() && Boolean(demoAdminEmail()),
    database: process.env.DATABASE_URL ? "postgres" : "file",
    walletConnect: Boolean(process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID && process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID.length >= 16),
  };
}

export function safeNext(next: string | undefined | null) {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return "/profile";
  return next;
}

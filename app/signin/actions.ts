"use server";

import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { AuthError } from "next-auth";
import { auth, signIn } from "@/lib/auth";
import { DEMO_ADMIN_SALT, demoAdminEmail, demoAllowed, providerMode, safeNext } from "@/lib/providers";
import { seal } from "@/lib/seal";
import { clearPendingLink, setPendingLink } from "@/lib/store";
import type { Social } from "@/lib/account-types";

export type AuthStart = { url: string } | { error: string };

type Intent = "login" | "link" | "replace";

function isNextRedirect(error: unknown) {
  return typeof error === "object" && error !== null && "digest" in error && String((error as { digest?: unknown }).digest).includes("NEXT_REDIRECT");
}

export async function startDemoAdmin(): Promise<AuthStart> {
  if (!demoAllowed() || !demoAdminEmail()) return { error: "Demo admin needs ADMIN_EMAILS." };
  try {
    const url = await signIn("demo", { social: "google", salt: DEMO_ADMIN_SALT, role: "admin", redirect: false, redirectTo: "/admin" });
    return { url: typeof url === "string" ? url : "/admin" };
  } catch (error) {
    if (isNextRedirect(error)) return { url: "/admin" };
    return { error: "Demo admin sign-in failed." };
  }
}

export async function startProvider(provider: Social, intent: Intent, next?: string): Promise<AuthStart> {
  const mode = providerMode(provider);
  if (mode === "off") return { error: "That sign-in is turned off." };
  const session = await auth();
  const jar = await cookies();
  const linking = intent === "link" || intent === "replace";
  const destination = linking ? `${safeNext(next || "/profile").split("?")[0]}?linked=1` : safeNext(next ?? "/profile");

  if (linking) {
    if (!session?.user?.id) return { error: "Sign in before linking another account." };
    jar.set("floika_link", seal(session.user.id), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 600,
    });
    if (intent === "replace") {
      jar.set("floika_replace", "1", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 600 });
    } else {
      jar.set("floika_replace", "", { path: "/", maxAge: 0 });
    }
  } else {
    jar.set("floika_link", "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
    jar.set("floika_replace", "", { path: "/", maxAge: 0 });
  }

  try {
    let url: unknown;
    if (mode === "live") {
      url = await signIn(provider === "x" ? "twitter" : provider, { redirect: false, redirectTo: destination });
    } else {
      const salt = await demoSalt(jar, intent);
      if (linking && session?.user?.id) await setPendingLink(salt, session.user.id);
      else await clearPendingLink(salt);
      url = await signIn("demo", { social: provider, salt, redirect: false, redirectTo: destination });
    }
    return { url: typeof url === "string" ? url : destination };
  } catch (error) {
    if (isNextRedirect(error)) return { url: destination };
    const message = error instanceof AuthError ? error.type : "Sign-in failed.";
    return { error: message };
  }
}

async function demoSalt(jar: Awaited<ReturnType<typeof cookies>>, intent: Intent) {
  let salt = jar.get("floika_demo_salt")?.value;
  if (intent === "replace" || !salt || !/^[a-f0-9]{32}$/.test(salt)) {
    salt = randomBytes(16).toString("hex");
    jar.set("floika_demo_salt", salt, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 400,
    });
  }
  return salt;
}

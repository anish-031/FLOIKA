"use server";

import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { auth, signIn } from "@/lib/auth";
import { DEMO_ADMIN_SALT, demoAdminEmail, demoAllowed, providerMode, safeNext } from "@/lib/providers";
import { seal } from "@/lib/seal";
import { clearPendingLink, setPendingLink } from "@/lib/store";
import type { Social } from "@/lib/account-types";

type Intent = "login" | "link" | "replace";

function isNextRedirect(error: unknown) {
  return typeof error === "object" && error !== null && "digest" in error && String((error as { digest?: unknown }).digest).includes("NEXT_REDIRECT");
}

export async function startDemoAdmin() {
  if (!demoAllowed() || !demoAdminEmail()) redirect("/signin?error=Demo%20admin%20needs%20ADMIN_EMAILS.");
  try {
    await signIn("demo", { social: "google", salt: DEMO_ADMIN_SALT, role: "admin", redirectTo: "/admin/wl" });
  } catch (error) {
    if (isNextRedirect(error)) throw error;
    redirect("/signin?error=Demo%20admin%20sign-in%20failed.");
  }
}

export async function startProvider(provider: Social, intent: Intent, next?: string) {
  const mode = providerMode(provider);
  if (mode === "off") redirect("/signin?error=That%20sign-in%20is%20turned%20off.");
  const session = await auth();
  const jar = await cookies();
  const linking = intent === "link" || intent === "replace";
  const destination = linking ? `${safeNext(next || "/profile").split("?")[0]}?linked=1` : safeNext(next ?? "/profile");

  if (linking) {
    if (!session?.user?.id) redirect(`/signin?next=${encodeURIComponent("/profile")}`);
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
    if (mode === "live") {
      await signIn(provider === "x" ? "twitter" : provider, { redirectTo: destination });
      return;
    }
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
    if (linking && session?.user?.id) await setPendingLink(salt, session.user.id);
    else await clearPendingLink(salt);
    await signIn("demo", { social: provider, salt, redirectTo: destination });
  } catch (error) {
    if (isNextRedirect(error)) throw error;
    const message = error instanceof AuthError ? error.type : "Sign-in failed.";
    redirect(`/signin?error=${encodeURIComponent(message)}`);
  }
}

"use server";

import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { auth, signIn } from "@/lib/auth";
import { providerMode, safeNext } from "@/lib/providers";
import { seal } from "@/lib/seal";
import { clearPendingLink, setPendingLink } from "@/lib/store";
import type { Social } from "@/lib/account-types";

function isNextRedirect(error: unknown) {
  return typeof error === "object" && error !== null && "digest" in error && String((error as { digest?: unknown }).digest).includes("NEXT_REDIRECT");
}

export async function startProvider(provider: Social, intent: "login" | "link", next?: string) {
  const mode = providerMode(provider);
  if (mode === "off") redirect("/signin?error=That%20sign-in%20is%20turned%20off.");
  const session = await auth();
  const jar = await cookies();
  const destination = intent === "link" ? "/profile?linked=1" : safeNext(next);

  if (intent === "link") {
    if (!session?.user?.id) redirect(`/signin?next=${encodeURIComponent("/profile")}`);
    jar.set("floika_link", seal(session.user.id), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 600,
    });
  } else {
    jar.set("floika_link", "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
  }

  try {
    if (mode === "live") {
      await signIn(provider === "x" ? "twitter" : provider, { redirectTo: destination });
      return;
    }
    let salt = jar.get("floika_demo_salt")?.value;
    if (!salt || !/^[a-f0-9]{32}$/.test(salt)) {
      salt = randomBytes(16).toString("hex");
      jar.set("floika_demo_salt", salt, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 400,
      });
    }
    if (intent === "link" && session?.user?.id) await setPendingLink(salt, session.user.id);
    else await clearPendingLink(salt);
    await signIn("demo", { social: provider, salt, redirectTo: destination });
  } catch (error) {
    if (isNextRedirect(error)) throw error;
    const message = error instanceof AuthError ? error.type : "Sign-in failed.";
    redirect(`/signin?error=${encodeURIComponent(message)}`);
  }
}

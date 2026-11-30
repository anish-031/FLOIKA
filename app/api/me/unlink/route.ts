import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { sameOrigin } from "@/lib/origin";
import { unlinkIdentity } from "@/lib/store";
import type { Social } from "@/lib/account-types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad origin." }, { status: 403 });
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { provider?: string } | null;
  const provider = body?.provider;
  if (provider !== "google" && provider !== "discord" && provider !== "x") {
    return NextResponse.json({ error: "Unknown login." }, { status: 400 });
  }
  const result = await unlinkIdentity(session.user.id, provider as Social);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true });
}

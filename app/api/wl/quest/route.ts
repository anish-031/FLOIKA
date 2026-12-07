import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { sameOrigin } from "@/lib/origin";
import { attestQuest, checkQuest } from "@/lib/wl";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad origin." }, { status: 403 });
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { action?: string; mode?: string; replyUrl?: string } | null;
  const action = body?.action;
  if (action !== "follow" && action !== "like" && action !== "repost" && action !== "reply" && action !== "notifications") {
    return NextResponse.json({ error: "Unknown quest." }, { status: 400 });
  }
  if (body?.mode === "attest" || action === "notifications") {
    const result = await attestQuest(session.user.id, action, body?.replyUrl);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({ ok: true, application: result.app, detail: "Marked for review. This was not checked on X." });
  }
  const result = await checkQuest(session.user.id, action, body?.replyUrl);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json(result);
}

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { sameOrigin } from "@/lib/origin";
import { completeRaid, getRaid, getXIdentity } from "@/lib/store";
import { verifyRaid } from "@/lib/x-raids";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad origin." }, { status: 403 });
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { raidId?: string } | null;
  if (!body?.raidId) return NextResponse.json({ error: "Missing raid." }, { status: 400 });
  const raid = await getRaid(body.raidId);
  if (!raid || !raid.active) return NextResponse.json({ error: "That raid is not open." }, { status: 404 });
  const identity = await getXIdentity(session.user.id);
  if (!identity) {
    return NextResponse.json({ error: "Link X on your profile before verifying a raid." }, { status: 400 });
  }
  const result = await verifyRaid(raid, identity);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  if (!result.verified) return NextResponse.json({ verified: false, detail: result.detail, source: result.source });
  const awarded = await completeRaid(session.user.id, raid.id, raid.points, result.source);
  return NextResponse.json({
    verified: true,
    already: awarded.already,
    points: awarded.points,
    source: result.source,
    detail: result.source === "mock" ? "Simulated. X was not called, because this account has no X API token." : "Verified on X.",
  });
}

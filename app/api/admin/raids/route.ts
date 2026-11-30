import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { RAID_ACTIONS, type RaidAction } from "@/lib/account-types";
import { auth } from "@/lib/auth";
import { sameOrigin } from "@/lib/origin";
import { createRaid, getUser, listIdentities, listRaids, setRaidActive } from "@/lib/store";

export const runtime = "nodejs";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id) return { error: NextResponse.json({ error: "Sign in first." }, { status: 401 }) };
  const user = await getUser(session.user.id);
  const identities = user ? await listIdentities(user.id) : [];
  if (!user || !isAdmin(user, identities)) return { error: NextResponse.json({ error: "This account is not an admin." }, { status: 403 }) };
  return { user };
}

export async function GET() {
  const gate = await requireAdmin();
  if (gate.error) return gate.error;
  return NextResponse.json({ raids: await listRaids(true) });
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad origin." }, { status: 403 });
  const gate = await requireAdmin();
  if (gate.error) return gate.error;
  const body = (await req.json().catch(() => null)) as {
    title?: string;
    action?: string;
    tweetId?: string;
    points?: number;
    targetHandle?: string;
    targetUserId?: string;
    active?: boolean;
    id?: string;
  } | null;
  if (!body) return NextResponse.json({ error: "Missing body." }, { status: 400 });
  if (body.id && typeof body.active === "boolean") {
    await setRaidActive(body.id, body.active);
    return NextResponse.json({ ok: true });
  }
  const title = (body.title ?? "").trim();
  const action = body.action as RaidAction;
  const tweetId = (body.tweetId ?? "").trim();
  const points = Number(body.points);
  const targetHandle = (body.targetHandle ?? "").trim().replace(/^@/, "") || null;
  const targetUserId = (body.targetUserId ?? "").trim() || null;
  if (title.length < 3 || title.length > 80) return NextResponse.json({ error: "Title should be 3 to 80 characters." }, { status: 400 });
  if (!RAID_ACTIONS.includes(action)) return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  if (!Number.isInteger(points) || points < 1 || points > 10000) return NextResponse.json({ error: "Points must be a whole number from 1 to 10000." }, { status: 400 });
  if (tweetId && !/^\d{1,30}$/.test(tweetId)) return NextResponse.json({ error: "Post id should be the numeric id from the X URL." }, { status: 400 });
  if (action !== "follow" && !tweetId) return NextResponse.json({ error: "That action needs the post id." }, { status: 400 });
  if (action === "follow" && !targetHandle && !targetUserId && !tweetId) {
    return NextResponse.json({ error: "A follow task needs a handle, a numeric user id, or a post whose author should be followed." }, { status: 400 });
  }
  if (targetUserId && !/^\d{1,30}$/.test(targetUserId)) return NextResponse.json({ error: "Target user id should be numeric." }, { status: 400 });
  const raid = await createRaid({ title, action, tweetId, points, targetHandle, targetUserId });
  return NextResponse.json({ raid });
}

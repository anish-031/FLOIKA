import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { auth } from "@/lib/auth";
import { sameOrigin } from "@/lib/origin";
import { getUser, listIdentities } from "@/lib/store";
import { ensureCode, getSettings, listApplications, reviewApplication, saveSettings } from "@/lib/wl";

export const runtime = "nodejs";

async function gate() {
  const session = await auth();
  if (!session?.user?.id) return { error: NextResponse.json({ error: "Sign in first." }, { status: 401 }) };
  const user = await getUser(session.user.id);
  const identities = user ? await listIdentities(user.id) : [];
  if (!user || !isAdmin(user, identities)) return { error: NextResponse.json({ error: "This account is not an admin." }, { status: 403 }) };
  return { user };
}

export async function GET() {
  const check = await gate();
  if (check.error) return check.error;
  const [applications, settings] = await Promise.all([listApplications(), getSettings()]);
  return NextResponse.json({ applications, settings });
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad origin." }, { status: 403 });
  const check = await gate();
  if (check.error) return check.error;
  const body = (await req.json().catch(() => null)) as { userId?: string; status?: string; targetHandle?: string; tweetId?: string; tweetUrl?: string } | null;
  if (!body) return NextResponse.json({ error: "Missing body." }, { status: 400 });
  try {
    if (body.targetHandle || body.tweetId || body.tweetUrl) {
      const current = await getSettings();
      await saveSettings({
        targetHandle: body.targetHandle || current.targetHandle,
        tweetId: body.tweetId ?? current.tweetId,
        tweetUrl: body.tweetUrl || current.tweetUrl,
      });
    }
    if (body.userId && (body.status === "pending" || body.status === "approved_gtd" || body.status === "approved_fcfs" || body.status === "rejected")) {
      await reviewApplication(body.userId, body.status);
      const code = await ensureCode(body.userId);
      revalidatePath(`/card/${code}`);
    }
    revalidatePath("/wl");
    revalidatePath("/profile");
    return NextResponse.json({ ok: true, applications: await listApplications(), settings: await getSettings(), campaign: await (await import("@/lib/wl")).campaignStats() });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not save." }, { status: 400 });
  }
}

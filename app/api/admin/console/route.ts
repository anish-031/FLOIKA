import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { adminPeople, deleteQuest, listAudit, listQuests, reorderQuests, saveQuest, setQuestReview, setUserBanned, setUserPoints, writeAudit, type QuestDef } from "@/lib/admin-data";
import { requireAdminApi } from "@/lib/require-admin";
import { sameOrigin } from "@/lib/origin";
import { campaignStats, ensureCode, getSettings, listApplications, reviewApplication, saveSettings } from "@/lib/wl";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const gate = await requireAdminApi();
  if (gate.error) return gate.error;
  const [quests, applications, settings, people, audit, campaign] = await Promise.all([
    listQuests(),
    listApplications(),
    getSettings(),
    adminPeople(),
    listAudit(),
    campaignStats(),
  ]);
  return NextResponse.json({ quests, applications, settings, people, audit, campaign });
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad origin." }, { status: 403 });
  const gate = await requireAdminApi();
  if (gate.error) return gate.error;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.action !== "string") return NextResponse.json({ error: "Missing action." }, { status: 400 });
  try {
    if (body.action === "save-quest") {
      const quest = await saveQuest(body.quest as Partial<QuestDef> & { title: string; type: QuestDef["type"] });
      await writeAudit(gate.user.id, "save-quest", quest.id, quest.title);
    } else if (body.action === "delete-quest") {
      await deleteQuest(String(body.id));
      await writeAudit(gate.user.id, "delete-quest", String(body.id), "");
    } else if (body.action === "reorder-quests") {
      await reorderQuests(body.ids as string[]);
      await writeAudit(gate.user.id, "reorder-quests", "", (body.ids as string[]).join(","));
    } else if (body.action === "review") {
      const status = body.status as "pending" | "approved_gtd" | "approved_fcfs" | "rejected";
      const ids = (body.userIds as string[]) || [];
      for (const userId of ids) {
        await reviewApplication(userId, status, typeof body.note === "string" ? body.note : undefined);
        revalidatePath(`/card/${await ensureCode(userId)}`);
      }
      await writeAudit(gate.user.id, "review", ids.join(","), status);
    } else if (body.action === "verify-quest") {
      await setQuestReview(String(body.userId), String(body.quest), body.state === "open" ? "open" : "verified");
      await writeAudit(gate.user.id, "verify-quest", String(body.userId), `${body.quest}:${body.state}`);
    } else if (body.action === "campaign") {
      const current = await getSettings();
      await saveSettings({ ...current, ...(body.settings as object) });
      await writeAudit(gate.user.id, "campaign", "", JSON.stringify(body.settings));
    } else if (body.action === "ban") {
      await setUserBanned(String(body.userId), Boolean(body.banned));
      await writeAudit(gate.user.id, body.banned ? "ban" : "unban", String(body.userId), "");
    } else if (body.action === "points") {
      await setUserPoints(String(body.userId), Number(body.points));
      await writeAudit(gate.user.id, "points", String(body.userId), String(body.points));
    } else {
      return NextResponse.json({ error: "Unknown action." }, { status: 400 });
    }
    revalidatePath("/wl");
    revalidatePath("/profile");
    const [quests, applications, settings, people, audit, campaign] = await Promise.all([
      listQuests(),
      listApplications(),
      getSettings(),
      adminPeople(),
      listAudit(),
      campaignStats(),
    ]);
    return NextResponse.json({ ok: true, quests, applications, settings, people, audit, campaign });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not save." }, { status: 400 });
  }
}

import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { getDoc, listDocs, listUsers, setDoc, setUserBanned, setUserPoints } from "@/lib/store";
import { getApplication, saveApplication, type QuestState } from "@/lib/wl";

export type QuestDef = {
  id: string;
  title: string;
  body: string;
  type: "follow" | "like" | "repost" | "reply" | "notifications" | "link" | "text";
  targetUrl: string;
  targetHandle: string;
  xp: number;
  required: boolean;
  enabled: boolean;
  position: number;
  requires: string;
};

const DEFAULTS: QuestDef[] = [
  { id: "follow", title: "Follow us on X", body: "Follow the campaign account.", type: "follow", targetUrl: "", targetHandle: "", xp: 150, required: true, enabled: true, position: 0, requires: "x" },
  { id: "like", title: "Like the post", body: "Like the campaign post.", type: "like", targetUrl: "", targetHandle: "", xp: 100, required: true, enabled: true, position: 1, requires: "x" },
  { id: "repost", title: "Repost the post", body: "Repost it from your account.", type: "repost", targetUrl: "", targetHandle: "", xp: 100, required: true, enabled: true, position: 2, requires: "x" },
  { id: "reply", title: "Reply, then paste the link", body: "The link must use your connected handle.", type: "reply", targetUrl: "", targetHandle: "", xp: 150, required: true, enabled: true, position: 3, requires: "x" },
  { id: "notifications", title: "Turn on notifications", body: "Self-confirmed. X cannot check this.", type: "notifications", targetUrl: "", targetHandle: "", xp: 50, required: true, enabled: true, position: 4, requires: "x" },
];

function pg() {
  return Boolean(process.env.DATABASE_URL);
}

export async function listQuests() {
  if (pg()) {
    const rows = await prisma().wlQuest.findMany({ orderBy: { position: "asc" } });
    if (rows.length === 0) {
      await prisma().wlQuest.createMany({ data: DEFAULTS });
      return DEFAULTS;
    }
    return rows.map(questFrom);
  }
  const stored = await getDoc<QuestDef[]>("wl:catalog");
  if (!stored?.length) {
    await setDoc("wl:catalog", DEFAULTS);
    return DEFAULTS;
  }
  return [...stored].sort((a, b) => a.position - b.position);
}

export async function saveQuest(input: Partial<QuestDef> & { title: string; type: QuestDef["type"] }) {
  const quests = await listQuests();
  const id = input.id || `quest_${randomBytes(4).toString("hex")}`;
  const current = quests.find((item) => item.id === id);
  const next: QuestDef = {
    id,
    title: input.title.slice(0, 80),
    body: (input.body || "").slice(0, 240),
    type: input.type,
    targetUrl: (input.targetUrl || "").slice(0, 300),
    targetHandle: (input.targetHandle || "").replace(/^@/, "").slice(0, 15),
    xp: Math.max(0, Math.min(10000, Number(input.xp ?? current?.xp ?? 100) || 0)),
    required: input.required !== false,
    enabled: input.enabled !== false,
    position: Number.isFinite(Number(input.position)) ? Number(input.position) : current?.position ?? quests.length,
    requires: (input.requires || current?.requires || "").slice(0, 40),
  };
  const list = current ? quests.map((item) => (item.id === id ? next : item)) : [...quests, next];
  await writeQuests(list);
  return next;
}

export async function deleteQuest(id: string) {
  await writeQuests((await listQuests()).filter((item) => item.id !== id));
}

export async function reorderQuests(ids: string[]) {
  const quests = await listQuests();
  const list = ids.map((id, position) => {
    const quest = quests.find((item) => item.id === id);
    return quest ? { ...quest, position } : null;
  }).filter((item): item is QuestDef => Boolean(item));
  const rest = quests.filter((item) => !ids.includes(item.id)).map((item, index) => ({ ...item, position: list.length + index }));
  await writeQuests([...list, ...rest]);
}

async function writeQuests(list: QuestDef[]) {
  if (pg()) {
    const db = prisma();
    await db.wlQuest.deleteMany({});
    if (list.length) await db.wlQuest.createMany({ data: list });
    return;
  }
  await setDoc("wl:catalog", list);
}

export async function writeAudit(actorId: string, action: string, target: string, detail: string) {
  const row = { id: `audit_${randomBytes(6).toString("hex")}`, actorId, action, target, detail: detail.slice(0, 500), createdAt: new Date().toISOString() };
  if (pg()) {
    await prisma().auditLog.create({ data: { ...row, createdAt: new Date(row.createdAt) } });
    return;
  }
  await setDoc(`audit:${row.id}`, row);
}

export async function listAudit() {
  if (pg()) {
    const rows = await prisma().auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 80 });
    return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
  }
  const docs = await listDocs<{ actorId: string; action: string; target: string; detail: string; createdAt: string }>("audit:");
  return docs.map((item) => ({ id: item.key, ...item.value })).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 80);
}

export async function setQuestReview(userId: string, quest: string, state: QuestState) {
  const app = await getApplication(userId);
  if (quest === "follow") {
    app.followState = state;
    app.followSource = state === "open" ? null : "attest";
  } else if (quest === "like") {
    app.likeState = state;
    app.likeSource = state === "open" ? null : "attest";
  } else if (quest === "repost") {
    app.repostState = state;
    app.repostSource = state === "open" ? null : "attest";
  } else if (quest === "reply") {
    app.replyState = state;
    app.replySource = state === "open" ? null : "attest";
  } else if (quest === "notifications") {
    app.notifications = state !== "open";
  } else {
    await setDoc(`qstate:${userId}:${quest}`, state);
  }
  await saveApplication(app);
}

export async function adminPeople() {
  return listUsers();
}

export { setUserBanned, setUserPoints };

function questFrom(row: {
  id: string;
  title: string;
  body: string;
  type: string;
  targetUrl: string;
  targetHandle: string;
  xp: number;
  required: boolean;
  enabled: boolean;
  position: number;
  requires: string;
}): QuestDef {
  return { ...row, type: row.type as QuestDef["type"] };
}

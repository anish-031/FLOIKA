import { prisma } from "@/lib/prisma";

type Application = {
  userId: string;
  status: string;
  reviewNote?: string;
  followState: string;
  followSource: string | null;
  likeState: string;
  likeSource: string | null;
  repostState: string;
  repostSource: string | null;
  replyUrl: string;
  replyState: string;
  replySource: string | null;
  notifications: boolean;
  supportText: string;
  whyText: string;
  boostUrl: string;
  submittedAt: string | null;
  reviewedAt: string | null;
};

type Card = {
  userId: string;
  code: string;
  characterId: string;
  tier: string;
  total: number;
  chainScore: number;
  socialScore: number;
  chainNote: string;
  socialNote: string;
  socialSource: string;
  rawSorsa: number | null;
  status: string;
  computedAt: string;
};

type Edge = { referrerId: string; referredId: string; code: string; countedAt: string };

const QUESTS = ["follow", "like", "repost", "reply", "notifications"] as const;

export async function prismaGetDoc<T>(key: string): Promise<T | null> {
  const db = prisma();
  if (key === "wl:settings") {
    const row = await db.wlSettings.findUnique({ where: { id: "default" } });
    if (!row) return null;
    return {
      name: row.name,
      totalSpots: row.totalSpots,
      gtdSpots: row.gtdSpots,
      fcfsSpots: row.fcfsSpots,
      open: row.open,
      targetHandle: row.targetHandle,
      tweetId: row.tweetId,
      tweetUrl: row.tweetUrl,
    } as T;
  }
  if (key.startsWith("wl:app:")) {
    const userId = key.slice("wl:app:".length);
    const row = await db.wlApplication.findUnique({ where: { userId } });
    if (!row) return null;
    const quests = await db.questCompletion.findMany({ where: { userId } });
    return applicationFrom(row, quests) as T;
  }
  if (key.startsWith("ref:user:")) {
    const user = await db.user.findUnique({ where: { id: key.slice("ref:user:".length) } });
    return (user?.referralCode ?? null) as T | null;
  }
  if (key.startsWith("ref:code:")) {
    const user = await db.user.findUnique({ where: { referralCode: key.slice("ref:code:".length) } });
    return (user?.id ?? null) as T | null;
  }
  if (key.startsWith("ref:edge:")) {
    const row = await db.referral.findUnique({ where: { referredId: key.slice("ref:edge:".length) } });
    if (!row) return null;
    return { referrerId: row.referrerId, referredId: row.referredId, code: row.code, countedAt: row.countedAt.toISOString() } as T;
  }
  if (key.startsWith("card:")) {
    const row = await db.memberCard.findUnique({ where: { userId: key.slice("card:".length) } });
    return row ? (cardFrom(row) as T) : null;
  }
  const stored = await db.kv.findUnique({ where: { key } });
  return stored ? (stored.value as T) : null;
}

export async function prismaSetDoc(key: string, value: unknown) {
  const db = prisma();
  if (key === "wl:settings") {
    const settings = value as {
      name?: string;
      totalSpots?: number;
      gtdSpots?: number;
      fcfsSpots?: number;
      open?: boolean;
      targetHandle: string;
      tweetId: string;
      tweetUrl: string;
    };
    const data = {
      name: settings.name || "Genesis Whitelist",
      totalSpots: settings.totalSpots ?? 1000,
      gtdSpots: settings.gtdSpots ?? 200,
      fcfsSpots: settings.fcfsSpots ?? 800,
      open: settings.open !== false,
      targetHandle: settings.targetHandle,
      tweetId: settings.tweetId,
      tweetUrl: settings.tweetUrl,
    };
    await db.wlSettings.upsert({
      where: { id: "default" },
      create: { id: "default", ...data },
      update: data,
    });
    return;
  }
  if (key.startsWith("wl:app:")) {
    const app = value as Application;
    await db.wlApplication.upsert({
      where: { userId: app.userId },
      create: {
        userId: app.userId,
        status: app.status,
        supportText: app.supportText,
        whyText: app.whyText,
        boostUrl: app.boostUrl,
        notifications: app.notifications,
        reviewNote: app.reviewNote || "",
        submittedAt: app.submittedAt ? new Date(app.submittedAt) : null,
        reviewedAt: app.reviewedAt ? new Date(app.reviewedAt) : null,
      },
      update: {
        status: app.status,
        supportText: app.supportText,
        whyText: app.whyText,
        boostUrl: app.boostUrl,
        notifications: app.notifications,
        reviewNote: app.reviewNote || "",
        submittedAt: app.submittedAt ? new Date(app.submittedAt) : null,
        reviewedAt: app.reviewedAt ? new Date(app.reviewedAt) : null,
      },
    });
    const rows = [
      ["follow", app.followState, app.followSource, ""],
      ["like", app.likeState, app.likeSource, ""],
      ["repost", app.repostState, app.repostSource, ""],
      ["reply", app.replyState, app.replySource, app.replyUrl],
      ["notifications", app.notifications ? "pending" : "open", app.notifications ? "attest" : null, ""],
    ] as const;
    for (const [quest, state, source, evidenceUrl] of rows) {
      await db.questCompletion.upsert({
        where: { userId_quest: { userId: app.userId, quest } },
        create: { id: `${app.userId}:${quest}`, userId: app.userId, quest, state, source, evidenceUrl },
        update: { state, source, evidenceUrl },
      });
    }
    return;
  }
  if (key.startsWith("ref:user:")) {
    const userId = key.slice("ref:user:".length);
    await db.user.update({ where: { id: userId }, data: { referralCode: String(value) } });
    return;
  }
  if (key.startsWith("ref:code:")) return;
  if (key.startsWith("ref:edge:")) {
    const edge = value as Edge;
    await db.referral.upsert({
      where: { referredId: edge.referredId },
      create: { referredId: edge.referredId, referrerId: edge.referrerId, code: edge.code, countedAt: new Date(edge.countedAt) },
      update: {},
    });
    return;
  }
  if (key.startsWith("card:")) {
    const card = value as Card;
    await db.memberCard.upsert({
      where: { userId: card.userId },
      create: { ...card, computedAt: new Date(card.computedAt) },
      update: { ...card, computedAt: new Date(card.computedAt) },
    });
    return;
  }
  await db.kv.upsert({
    where: { key },
    create: { key, value: value as object },
    update: { value: value as object },
  });
}

export async function prismaListDocs<T>(prefix: string): Promise<{ key: string; value: T }[]> {
  const db = prisma();
  if (prefix === "wl:app:") {
    const rows = await db.wlApplication.findMany();
    const quests = await db.questCompletion.findMany();
    return rows.map((row) => ({
      key: `wl:app:${row.userId}`,
      value: applicationFrom(row, quests.filter((quest) => quest.userId === row.userId)) as T,
    }));
  }
  if (prefix === "ref:edge:") {
    const rows = await db.referral.findMany();
    return rows.map((row) => ({
      key: `ref:edge:${row.referredId}`,
      value: { referrerId: row.referrerId, referredId: row.referredId, code: row.code, countedAt: row.countedAt.toISOString() } as T,
    }));
  }
  if (prefix === "card:") {
    const rows = await db.memberCard.findMany();
    return rows.map((row) => ({ key: `card:${row.userId}`, value: cardFrom(row) as T }));
  }
  return [];
}

function applicationFrom(
  row: {
    userId: string;
    status: string;
    supportText: string;
    whyText: string;
    boostUrl: string;
    notifications: boolean;
    reviewNote?: string;
    submittedAt: Date | null;
    reviewedAt: Date | null;
  },
  quests: { quest: string; state: string; source: string | null; evidenceUrl: string }[],
): Application {
  const quest = (name: string) => quests.find((item) => item.quest === name);
  return {
    userId: row.userId,
    status: row.status as Application["status"],
    followState: quest("follow")?.state || "open",
    followSource: quest("follow")?.source || null,
    likeState: quest("like")?.state || "open",
    likeSource: quest("like")?.source || null,
    repostState: quest("repost")?.state || "open",
    repostSource: quest("repost")?.source || null,
    replyUrl: quest("reply")?.evidenceUrl || "",
    replyState: quest("reply")?.state || "open",
    replySource: quest("reply")?.source || null,
    notifications: row.notifications,
    reviewNote: row.reviewNote || "",
    supportText: row.supportText,
    whyText: row.whyText,
    boostUrl: row.boostUrl,
    submittedAt: row.submittedAt?.toISOString() ?? null,
    reviewedAt: row.reviewedAt?.toISOString() ?? null,
  };
}

function cardFrom(row: {
  userId: string;
  code: string;
  characterId: string;
  tier: string;
  total: number;
  chainScore: number;
  socialScore: number;
  chainNote: string;
  socialNote: string;
  socialSource: string;
  rawSorsa: number | null;
  status: string;
  computedAt: Date;
}): Card {
  return { ...row, computedAt: row.computedAt.toISOString() };
}

void QUESTS;

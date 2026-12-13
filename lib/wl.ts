import { randomBytes } from "crypto";
import { getDoc, getUser, getWallet, listDocs, listIdentities, setDoc } from "@/lib/store";
import { verifyRaid } from "@/lib/x-raids";
import { getXIdentity } from "@/lib/store";
import { loadCast } from "@/lib/slots";
import { scoreMember } from "@/lib/score";

export type QuestState = "open" | "verified" | "pending";
export type QuestSource = "x" | "attest" | null;

export type WlStatus = "draft" | "submitted" | "pending" | "approved" | "approved_gtd" | "approved_fcfs" | "rejected";

export type WlSettings = {
  name: string;
  totalSpots: number;
  gtdSpots: number;
  fcfsSpots: number;
  open: boolean;
  targetHandle: string;
  tweetId: string;
  tweetUrl: string;
};

export type CampaignStats = {
  name: string;
  open: boolean;
  totalSpots: number;
  applications: number;
  pending: number;
  gtd: number;
  fcfs: number;
  rejected: number;
  granted: number;
  available: number;
  updatedAt: string;
};

export type Application = {
  userId: string;
  status: WlStatus;
  reviewNote: string;
  followState: QuestState;
  followSource: QuestSource;
  likeState: QuestState;
  likeSource: QuestSource;
  repostState: QuestState;
  repostSource: QuestSource;
  replyUrl: string;
  replyState: QuestState;
  replySource: QuestSource;
  notifications: boolean;
  supportText: string;
  whyText: string;
  boostUrl: string;
  submittedAt: string | null;
  reviewedAt: string | null;
};

export type ReferralEdge = {
  referrerId: string;
  referredId: string;
  code: string;
  countedAt: string;
};

export type MemberCard = {
  userId: string;
  code: string;
  characterId: string;
  tier: "common" | "uncommon" | "rare" | "legendary";
  total: number;
  chainScore: number;
  socialScore: number;
  chainNote: string;
  socialNote: string;
  socialSource: "sorsa" | "x-public" | "stand-in";
  rawSorsa: number | null;
  status: Application["status"] | "none";
  computedAt: string;
};

const POOLS: Record<MemberCard["tier"], string[]> = {
  legendary: ["gold-god", "forest-warden"],
  rare: ["fox-ears", "cyber-visor", "elf-gem", "pompadour", "builder", "oni-mask"],
  uncommon: ["beanie", "backwards-cap", "locs"],
  common: ["shades", "reader", "curly"],
};

function clampInt(value: unknown, fallback: number) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.max(0, Math.min(1_000_000, Math.round(number)));
}

export function defaultSettings(): WlSettings {
  const handle = (process.env.WL_X_HANDLE || "floika").replace(/^@/, "");
  const tweetId = process.env.WL_TWEET_ID || "20";
  const tweetUrl = process.env.WL_TWEET_URL || `https://x.com/${handle}/status/${tweetId}`;
  return { name: "Genesis Whitelist", totalSpots: 1000, gtdSpots: 200, fcfsSpots: 800, open: true, targetHandle: handle, tweetId, tweetUrl };
}

export function normalizeSettings(raw: Partial<WlSettings> | null | undefined): WlSettings {
  const base = defaultSettings();
  const merged = { ...base, ...(raw ?? {}) };
  const totalSpots = Math.max(1, clampInt(merged.totalSpots, base.totalSpots));
  return {
    ...merged,
    name: String(merged.name || base.name).slice(0, 80),
    totalSpots,
    gtdSpots: clampInt(merged.gtdSpots, base.gtdSpots),
    fcfsSpots: clampInt(merged.fcfsSpots, base.fcfsSpots),
    open: merged.open !== false,
  };
}

export function statusLabel(status: string) {
  if (status === "approved_gtd" || status === "approved") return "Approved for GTD";
  if (status === "approved_fcfs") return "Approved for FCFS";
  if (status === "rejected") return "Rejected";
  if (status === "pending" || status === "submitted") return "Pending";
  return "In progress";
}

export async function getSettings(): Promise<WlSettings> {
  return normalizeSettings(await getDoc<Partial<WlSettings>>("wl:settings"));
}

export async function saveSettings(input: Partial<WlSettings>) {
  const current = await getSettings();
  const handle = (input.targetHandle ?? current.targetHandle).replace(/^@/, "").trim();
  const tweetId = (input.tweetId ?? current.tweetId).trim();
  if (!/^[A-Za-z0-9_]{1,15}$/.test(handle)) throw new Error("Handle should be 1 to 15 letters, numbers, or underscores.");
  if (tweetId && !/^\d{1,30}$/.test(tweetId)) throw new Error("Post id should be the number from the X URL.");
  const tweetUrl = (input.tweetUrl ?? current.tweetUrl).trim() || (tweetId ? `https://x.com/${handle}/status/${tweetId}` : "");
  const next = normalizeSettings({ ...current, ...input, targetHandle: handle, tweetId, tweetUrl });
  if (next.gtdSpots + next.fcfsSpots > next.totalSpots) throw new Error("GTD and FCFS spots cannot add up to more than the total.");
  await setDoc("wl:settings", next);
}

export async function campaignStats(): Promise<CampaignStats> {
  const settings = await getSettings();
  const docs = await listDocs<Application>("wl:app:");
  const statuses = docs.map((item) => item.value.status).filter((status) => status && status !== "draft");
  const pending = statuses.filter((status) => status === "pending" || status === "submitted").length;
  const gtd = statuses.filter((status) => status === "approved_gtd" || status === "approved").length;
  const fcfs = statuses.filter((status) => status === "approved_fcfs").length;
  const rejected = statuses.filter((status) => status === "rejected").length;
  const granted = gtd + fcfs;
  return {
    name: settings.name,
    open: settings.open,
    totalSpots: settings.totalSpots,
    applications: statuses.length,
    pending,
    gtd,
    fcfs,
    rejected,
    granted,
    available: Math.max(0, settings.totalSpots - granted),
    updatedAt: new Date().toISOString(),
  };
}

function blankApp(userId: string): Application {
  return {
    userId,
    status: "draft",
    followState: "open",
    followSource: null,
    likeState: "open",
    likeSource: null,
    repostState: "open",
    repostSource: null,
    replyUrl: "",
    replyState: "open",
    replySource: null,
    notifications: false,
    reviewNote: "",
    supportText: "",
    whyText: "",
    boostUrl: "",
    submittedAt: null,
    reviewedAt: null,
  };
}

export async function getApplication(userId: string): Promise<Application> {
  const stored = await getDoc<Partial<Application>>(`wl:app:${userId}`);
  return { ...blankApp(userId), ...(stored ?? {}), userId, reviewNote: stored?.reviewNote || "" };
}

export async function saveApplication(app: Application) {
  await setDoc(`wl:app:${app.userId}`, app);
}

export async function ensureCode(userId: string) {
  const existing = await getDoc<string>(`ref:user:${userId}`);
  if (existing) return existing;
  const code = `ref_${randomBytes(5).toString("hex")}`;
  await setDoc(`ref:user:${userId}`, code);
  await setDoc(`ref:code:${code}`, userId);
  return code;
}

export async function userIdForCode(code: string) {
  if (!/^ref_[a-f0-9]{8,16}$/.test(code)) return null;
  return getDoc<string>(`ref:code:${code}`);
}

export function parseStatusUrl(value: string) {
  const match = value.trim().match(/^https?:\/\/(?:www\.)?(?:x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/(\d{1,30})(?:[/?].*)?$/i);
  if (!match) return { ok: false as const, error: "Paste a full post link, like https://x.com/name/status/123." };
  return { ok: true as const, handle: match[1], id: match[2] };
}

function livePossible(accountId: string) {
  if (process.env.X_API_MODE === "mock") return false;
  if (accountId.startsWith("demo:")) return false;
  if (process.env.X_API_MODE === "live") return Boolean(process.env.X_BEARER_TOKEN || process.env.AUTH_X_ID);
  return Boolean(process.env.X_BEARER_TOKEN || process.env.AUTH_X_ID);
}

export async function checkQuest(userId: string, action: "follow" | "like" | "repost" | "reply", replyUrl?: string) {
  const identity = await getXIdentity(userId);
  if (!identity) return { ok: false as const, error: "Connect X before the quests." };
  const settings = await getSettings();
  const app = await getApplication(userId);
  if (app.status === "approved" || app.status === "rejected") {
    return { ok: false as const, error: "This application is already reviewed." };
  }

  if (action === "reply") {
    const parsed = parseStatusUrl(replyUrl || "");
    if (!parsed.ok) return { ok: false as const, error: parsed.error };
    const connected = (identity.handle || "").replace(/^@/, "");
    if (connected && parsed.handle.toLowerCase() !== connected.toLowerCase()) {
      return { ok: false as const, error: `That link is @${parsed.handle}, not your connected @${connected}.` };
    }
    app.replyUrl = (replyUrl || "").trim();
    if (!livePossible(identity.providerAccountId) || !settings.tweetId) {
      app.replyState = "pending";
      app.replySource = "attest";
      await saveApplication(app);
      return { ok: true as const, state: "pending" as const, source: "attest" as const, detail: "Link saved for review. X was not asked to confirm the reply." };
    }
    const result = await verifyRaid(
      { id: "wl-reply", title: "reply", tweetId: settings.tweetId, action: "reply", points: 0, targetUserId: null, targetHandle: null, active: true, createdAt: new Date().toISOString() },
      identity,
    );
    if (!result.ok) {
      app.replyState = "pending";
      app.replySource = "attest";
      await saveApplication(app);
      return { ok: true as const, state: "pending" as const, source: "attest" as const, detail: `${result.error} The link stays pending review.` };
    }
    if (result.verified && result.source === "x") {
      app.replyState = "verified";
      app.replySource = "x";
    } else if (result.source === "mock") {
      app.replyState = "pending";
      app.replySource = "attest";
    } else {
      app.replyState = "pending";
      app.replySource = "attest";
    }
    await saveApplication(app);
    const detail = app.replySource === "x" ? "X confirmed a reply from your account." : "Could not confirm the reply on X. It is pending review.";
    return { ok: true as const, state: app.replyState, source: app.replySource, detail };
  }

  if (!livePossible(identity.providerAccountId)) {
    return { ok: false as const, error: "X API keys are not set. Use “I did this” so the quest stays pending review." };
  }
  const raidAction = action === "repost" ? "repost" : action;
  const result = await verifyRaid(
    {
      id: `wl-${action}`,
      title: action,
      tweetId: settings.tweetId,
      action: raidAction,
      points: 0,
      targetUserId: null,
      targetHandle: action === "follow" ? settings.targetHandle : null,
      active: true,
      createdAt: new Date().toISOString(),
    },
    identity,
  );
  const field = action === "follow" ? "follow" : action === "like" ? "like" : "repost";
  if (!result.ok || !result.verified || result.source !== "x") {
    return {
      ok: true as const,
      state: "open" as const,
      source: null,
      detail: !result.ok ? result.error : "detail" in result ? result.detail : "X did not confirm that yet.",
    };
  }
  if (field === "follow") {
    app.followState = "verified";
    app.followSource = "x";
  } else if (field === "like") {
    app.likeState = "verified";
    app.likeSource = "x";
  } else {
    app.repostState = "verified";
    app.repostSource = "x";
  }
  await saveApplication(app);
  return { ok: true as const, state: "verified" as const, source: "x" as const, detail: "Verified on X." };
}

export async function attestQuest(userId: string, action: "follow" | "like" | "repost" | "reply" | "notifications", replyUrl?: string) {
  const app = await getApplication(userId);
  if (app.status === "approved" || app.status === "rejected") return { ok: false as const, error: "This application is already reviewed." };
  if (action === "notifications") {
    app.notifications = true;
    await saveApplication(app);
    return { ok: true as const, app };
  }
  if (action === "reply") {
    const parsed = parseStatusUrl(replyUrl || "");
    if (!parsed.ok) return { ok: false as const, error: parsed.error };
    const identity = await getXIdentity(userId);
    const connected = (identity?.handle || "").replace(/^@/, "");
    if (connected && parsed.handle.toLowerCase() !== connected.toLowerCase()) {
      return { ok: false as const, error: `That link is @${parsed.handle}, not your connected @${connected}.` };
    }
    app.replyUrl = (replyUrl || "").trim();
    app.replyState = "pending";
    app.replySource = "attest";
  } else if (action === "follow") {
    app.followState = "pending";
    app.followSource = "attest";
  } else if (action === "like") {
    app.likeState = "pending";
    app.likeSource = "attest";
  } else {
    app.repostState = "pending";
    app.repostSource = "attest";
  }
  await saveApplication(app);
  return { ok: true as const, app };
}

function questDone(state: QuestState) {
  return state === "verified" || state === "pending";
}

export async function submitApplication(userId: string, input: { supportText?: string; whyText?: string }, refCode: string | null) {
  const [identities, wallet, app] = await Promise.all([listIdentities(userId), getWallet(userId), getApplication(userId)]);
  const user = await getUser(userId);
  if (user?.banned) return { ok: false as const, error: "This account is banned." };
  if (!identities.some((item) => item.provider === "x")) return { ok: false as const, error: "Connect X first." };
  if (!identities.some((item) => item.provider === "discord")) return { ok: false as const, error: "Connect Discord first." };
  if (!wallet) return { ok: false as const, error: "Connect a Robinhood Chain wallet first." };
  const { listQuests } = await import("@/lib/admin-data");
  const required = (await listQuests()).filter((quest) => quest.enabled && quest.required);
  const unmet = required.find((quest) => {
    if (quest.type === "follow") return !questDone(app.followState);
    if (quest.type === "like") return !questDone(app.likeState);
    if (quest.type === "repost") return !questDone(app.repostState);
    if (quest.type === "reply") return !questDone(app.replyState);
    if (quest.type === "notifications") return !app.notifications;
    return false;
  });
  if (unmet) return { ok: false as const, error: `Finish ${unmet.title}, or mark it for review.` };
  if (app.status === "approved" || app.status === "approved_gtd" || app.status === "approved_fcfs" || app.status === "rejected") {
    return { ok: false as const, error: "This application is already reviewed." };
  }
  const settings = await getSettings();
  if (!settings.open) return { ok: false as const, error: "The whitelist campaign is closed." };
  app.supportText = (input.supportText || "").slice(0, 600);
  app.whyText = (input.whyText || "").slice(0, 600);
  const firstSubmit = app.status === "draft";
  app.status = "pending";
  app.submittedAt = app.submittedAt || new Date().toISOString();
  await saveApplication(app);
  if (firstSubmit) await countReferral(userId, refCode);
  const card = await ensureCard(userId);
  return { ok: true as const, app, card };
}

async function countReferral(referredId: string, refCode: string | null) {
  if (!refCode) return;
  const referrerId = await userIdForCode(refCode);
  if (!referrerId || referrerId === referredId) return;
  const existing = await getDoc<ReferralEdge>(`ref:edge:${referredId}`);
  if (existing) return;
  const edge: ReferralEdge = { referrerId, referredId, code: refCode, countedAt: new Date().toISOString() };
  await setDoc(`ref:edge:${referredId}`, edge);
}

export async function referralList(userId: string) {
  const code = await ensureCode(userId);
  const edges = await listDocs<ReferralEdge>("ref:edge:");
  const mine = edges.map((item) => item.value).filter((edge) => edge.referrerId === userId);
  const rows = await Promise.all(
    mine.map(async (edge) => {
      const identities = await listIdentities(edge.referredId);
      const x = identities.find((item) => item.provider === "x");
      const user = await getUser(edge.referredId);
      return {
        name: x?.handle || user?.name || "Member",
        countedAt: edge.countedAt,
      };
    }),
  );
  return { code, count: rows.length, list: rows };
}

export function tierFor(total: number): MemberCard["tier"] {
  if (total >= 75) return "legendary";
  if (total >= 50) return "rare";
  if (total >= 25) return "uncommon";
  return "common";
}

function pickCharacter(userId: string, tier: MemberCard["tier"], taken: Set<string>) {
  const pool = POOLS[tier];
  let hash = 0;
  for (const char of userId) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  const start = hash % pool.length;
  for (let step = 0; step < pool.length; step += 1) {
    const id = pool[(start + step) % pool.length];
    if (!taken.has(id)) return id;
  }
  return pool[start];
}

export async function ensureCard(userId: string, force = false): Promise<MemberCard> {
  const code = await ensureCode(userId);
  const current = await getDoc<MemberCard>(`card:${userId}`);
  const app = await getApplication(userId);
  if (current && !force) return { ...current, code, status: app.status };
  const scored = await scoreMember(userId);
  const tier = tierFor(scored.total);
  const cards = await listDocs<MemberCard>("card:");
  const taken = new Set(cards.filter((item) => item.value.userId !== userId && item.value.tier === tier).map((item) => item.value.characterId));
  const characterId = current && current.tier === tier ? current.characterId : pickCharacter(userId, tier, taken);
  const card: MemberCard = {
    userId,
    code,
    characterId,
    tier,
    total: scored.total,
    chainScore: scored.chainScore,
    socialScore: scored.socialScore,
    chainNote: scored.chainNote,
    socialNote: scored.socialNote,
    socialSource: scored.socialSource,
    rawSorsa: scored.rawSorsa,
    status: app.status,
    computedAt: new Date().toISOString(),
  };
  await setDoc(`card:${userId}`, card);
  return card;
}

export async function cardByCode(code: string) {
  const userId = await userIdForCode(code);
  if (!userId) return null;
  const [user, identities, wallet, card, app] = await Promise.all([
    getUser(userId),
    listIdentities(userId),
    getWallet(userId),
    ensureCard(userId),
    getApplication(userId),
  ]);
  if (!user) return null;
  const cast = loadCast().find((member) => member.id === card.characterId) ?? null;
  const referrals = await referralList(userId);
  return {
    user: { name: user.name, image: user.image },
    x: identities.find((item) => item.provider === "x") ?? null,
    discord: identities.find((item) => item.provider === "discord") ?? null,
    wallet: wallet ? `${wallet.address.slice(0, 6)}…${wallet.address.slice(-4)}` : null,
    card: { ...card, status: app.status },
    quests: {
      follow: app.followState,
      like: app.likeState,
      repost: app.repostState,
      reply: app.replyState,
      notifications: app.notifications,
    },
    referralCount: referrals.count,
    character: cast ? { id: cast.id, label: cast.label, rarity: cast.rarity, src: cast.src } : null,
  };
}

export async function listApplications() {
  const docs = await listDocs<Application>("wl:app:");
  const rows = await Promise.all(
    docs.map(async ({ value }) => {
      const [user, identities, wallet, referrals] = await Promise.all([
        getUser(value.userId),
        listIdentities(value.userId),
        getWallet(value.userId),
        referralList(value.userId),
      ]);
      return {
        ...value,
        name: user?.name ?? "",
        email: user?.email ?? "",
        x: identities.find((item) => item.provider === "x")?.handle ?? "",
        discord: identities.find((item) => item.provider === "discord")?.handle || identities.find((item) => item.provider === "discord")?.name || "",
        google: identities.find((item) => item.provider === "google")?.email || identities.find((item) => item.provider === "google")?.handle || "",
        wallet: wallet?.address ?? "",
        referrals: referrals.count,
      };
    }),
  );
  return rows.sort((a, b) => (b.submittedAt || "").localeCompare(a.submittedAt || ""));
}

export async function reviewApplication(userId: string, status: "pending" | "approved_gtd" | "approved_fcfs" | "rejected", note?: string) {
  const app = await getApplication(userId);
  if (app.status === "draft") throw new Error("That application is not submitted.");
  app.status = status;
  if (typeof note === "string") app.reviewNote = note.slice(0, 500);
  app.reviewedAt = new Date().toISOString();
  await saveApplication(app);
  const card = await getDoc<MemberCard>(`card:${userId}`);
  if (card) await setDoc(`card:${userId}`, { ...card, status });
  return app;
}

export function applicationsCsv(rows: Awaited<ReturnType<typeof listApplications>>) {
  const header = ["name", "email", "x", "discord", "google", "wallet", "status", "follow", "like", "repost", "reply", "replyUrl", "notifications", "support", "why", "referrals", "submittedAt"];
  const lines = rows.map((row) =>
    [row.name, row.email, row.x, row.discord, row.google, row.wallet, row.status, row.followState, row.likeState, row.repostState, row.replyState, row.replyUrl, row.notifications ? "yes" : "no", row.supportText, row.whyText, String(row.referrals), row.submittedAt || ""]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(","),
  );
  return [header.join(","), ...lines].join("\n");
}

export async function saveBoost(userId: string, url: string) {
  const parsed = parseStatusUrl(url);
  if (!parsed.ok) return { ok: false as const, error: parsed.error };
  const app = await getApplication(userId);
  if (app.status === "draft") return { ok: false as const, error: "Submit the application first." };
  app.boostUrl = url.trim();
  await saveApplication(app);
  return { ok: true as const };
}

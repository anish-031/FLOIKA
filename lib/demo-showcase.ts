import { demoAllowed } from "@/lib/providers";
import { createUserWithIdentity, getDoc, linkIdentity, linkWallet, setDoc, setUserPoints } from "@/lib/store";
import type { Application } from "@/lib/wl";

const done = {
  followState: "verified" as const,
  followSource: "attest" as const,
  likeState: "verified" as const,
  likeSource: "attest" as const,
  repostState: "pending" as const,
  repostSource: "attest" as const,
  replyState: "verified" as const,
  replySource: "attest" as const,
  notifications: true,
};

const rows = [
  { key: "mira", name: "Mira Chen", x: "@mirachen", discord: "mira", wallet: "0x1111111111111111111111111111111111111111", status: "pending" as const, points: 120, note: "", why: "I run a weekly art night and can host a holders' room." },
  { key: "jules", name: "Jules Okonkwo", x: "@julesok", discord: "jules", wallet: "0x2222222222222222222222222222222222222222", status: "approved_gtd" as const, points: 240, note: "GTD. Strong community record.", why: "I have collected portraits for six years and I will show up." },
  { key: "sam", name: "Sam Adler", x: "@samadler", discord: "sam", wallet: "0x3333333333333333333333333333333333333333", status: "approved_fcfs" as const, points: 80, note: "FCFS. Application is complete.", why: "I want a plate and I will be in the Discord from day one." },
  { key: "noor", name: "Noor Hale", x: "@noorhale", discord: "noor", wallet: "0x4444444444444444444444444444444444444444", status: "rejected" as const, points: 40, note: "Incomplete public record.", why: "Curious about the collection." },
];

let task: Promise<void> | null = null;

export function ensureDemoShowcase() {
  if (!demoAllowed() || process.env.DATABASE_URL) return Promise.resolve();
  if (!task) {
    task = seed().catch((error) => {
      task = null;
      throw error;
    });
  }
  return task;
}

async function seed() {
  if (await getDoc("demo:showcase")) return;
  const ids: Record<string, string> = {};
  for (const row of rows) {
    const user = await createUserWithIdentity({
      provider: "x",
      providerAccountId: `demo:showcase:${row.key}:x`,
      handle: row.x,
      name: row.name,
      email: null,
      image: null,
      accessToken: null,
      refreshToken: null,
      expiresAt: null,
    });
    ids[row.key] = user.id;
    await linkIdentity(user.id, {
      provider: "discord",
      providerAccountId: `demo:showcase:${row.key}:discord`,
      handle: row.discord,
      name: row.name,
      email: null,
      image: null,
      accessToken: null,
      refreshToken: null,
      expiresAt: null,
    });
    await linkWallet(user.id, row.wallet, 4663);
    await setUserPoints(user.id, row.points);
    const app: Application = {
      userId: user.id,
      status: row.status,
      ...done,
      replyUrl: `https://x.com/${row.x.replace("@", "")}/status/20`,
      reviewNote: row.note,
      supportText: "I can host and I can write.",
      whyText: row.why,
      boostUrl: "",
      submittedAt: new Date(Date.now() - 86_400_000).toISOString(),
      reviewedAt: row.status === "pending" ? null : new Date().toISOString(),
    };
    await setDoc(`wl:app:${user.id}`, app);
    await setDoc(`ref:user:${user.id}`, `ref_demo${row.key}0001`);
  }
  await setDoc(`ref:edge:${ids.sam}`, {
    referrerId: ids.jules,
    referredId: ids.sam,
    code: "ref_demojules0001",
    countedAt: new Date().toISOString(),
  });
  await setDoc("demo:showcase", "1");
}

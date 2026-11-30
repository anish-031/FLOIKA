import type { LeaderRow, PublicRaid } from "@/lib/account-types";
import { completionsFor, getUser, getXIdentity, leaderboard, listRaids } from "@/lib/store";

export async function raidView(userId: string | null) {
  const [raids, board, completions, xIdentity, user] = await Promise.all([
    listRaids(false),
    leaderboard(),
    userId ? completionsFor(userId) : Promise.resolve([]),
    userId ? getXIdentity(userId) : Promise.resolve(null),
    userId ? getUser(userId) : Promise.resolve(null),
  ]);
  const done = new Map(completions.map((completion) => [completion.raidId, completion]));
  const publicRaids: PublicRaid[] = raids.map((raid) => ({
    id: raid.id,
    title: raid.title,
    tweetId: raid.tweetId,
    action: raid.action,
    points: raid.points,
    targetHandle: raid.targetHandle,
    targetUserId: raid.targetUserId,
    active: raid.active,
    done: done.has(raid.id),
    source: done.get(raid.id)?.source ?? null,
  }));
  const rows: LeaderRow[] = board.map((row, index) => ({ rank: index + 1, ...row }));
  const simulated = !process.env.X_BEARER_TOKEN && process.env.X_API_MODE !== "live";
  return {
    raids: publicRaids,
    leaderboard: rows,
    me: user
      ? {
          points: user.points,
          hasX: Boolean(xIdentity),
          xHandle: xIdentity?.handle ?? null,
          demoX: Boolean(xIdentity?.providerAccountId.startsWith("demo:")),
        }
      : null,
    simulated: process.env.X_API_MODE === "mock" || (simulated && process.env.X_API_MODE !== "live"),
  };
}

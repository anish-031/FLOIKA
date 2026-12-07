import { createPublicClient, formatEther, http } from "viem";
import { robinhood } from "@/lib/chain";
import { getWallet, getXIdentity } from "@/lib/store";

export type ScoreResult = {
  total: number;
  chainScore: number;
  socialScore: number;
  chainNote: string;
  socialNote: string;
  socialSource: "sorsa" | "x-public" | "stand-in";
  rawSorsa: number | null;
};

export async function scoreMember(userId: string): Promise<ScoreResult> {
  const [wallet, x] = await Promise.all([getWallet(userId), getXIdentity(userId)]);
  const chain = await chainScore(wallet?.address ?? null);
  const social = await socialScore(x?.handle ?? null, x?.providerAccountId ?? "");
  const total = Math.max(0, Math.min(100, chain.score + social.score));
  return {
    total,
    chainScore: chain.score,
    socialScore: social.score,
    chainNote: chain.note,
    socialNote: social.note,
    socialSource: social.source,
    rawSorsa: social.rawSorsa,
  };
}

async function chainScore(address: `0x${string}` | string | null) {
  if (!address) return { score: 0, note: "No wallet linked. Chain score is 0." };
  try {
    const client = createPublicClient({ chain: robinhood, transport: http(process.env.ROBINHOOD_RPC_URL || robinhood.rpcUrls.default.http[0]) });
    const [balance, nonce] = await Promise.all([
      client.getBalance({ address: address as `0x${string}` }),
      client.getTransactionCount({ address: address as `0x${string}` }),
    ]);
    const eth = Number(formatEther(balance));
    const balancePts = Math.min(15, Math.round(Math.log10(eth + 0.0001) * 4 + 12));
    const txPts = Math.min(20, Math.round(Math.log10(nonce + 1) * 10));
    const agePts = nonce > 0 ? 5 : 0;
    const score = Math.max(0, Math.min(40, balancePts + txPts + agePts));
    return {
      score,
      note: `Robinhood Chain RPC: ${nonce} transactions, ${eth.toFixed(4)} ETH. Age is estimated from the nonce. The RPC does not expose the first transaction time. ${score}/40.`,
    };
  } catch {
    return { score: 0, note: "Robinhood Chain RPC did not answer. Chain score is 0 until it does." };
  }
}

async function socialScore(handle: string | null, accountId: string) {
  const name = (handle || "").replace(/^@/, "");
  if (!name || accountId.startsWith("demo:")) {
    const stand = standIn(name || accountId || "floika");
    return {
      score: stand,
      source: "stand-in" as const,
      rawSorsa: null,
      note: `Stand-in scorer. No Sorsa key, and this login is not a live X account. The number is stable for @${name || "demo"}, not a Sorsa score. ${stand}/60.`,
    };
  }
  const key = process.env.SORSA_API_KEY;
  if (key) {
    try {
      const base = (process.env.SORSA_BASE_URL || "https://api.sorsa.io/v3").replace(/\/$/, "");
      const res = await fetch(`${base}/score?username=${encodeURIComponent(name)}`, {
        headers: { ApiKey: key },
        signal: AbortSignal.timeout(20_000),
      });
      if (res.ok) {
        const body = (await res.json()) as { score?: number };
        const raw = Number(body.score ?? 0);
        const score = Math.max(0, Math.min(60, Math.round(raw / 20)));
        return { score, source: "sorsa" as const, rawSorsa: raw, note: `Sorsa score ${raw}. Mapped to ${score}/60.` };
      }
    } catch {
      // Fall through to public metrics or the stand-in.
    }
  }
  if (process.env.X_BEARER_TOKEN) {
    try {
      const res = await fetch(`https://api.x.com/2/users/by/username/${encodeURIComponent(name)}?user.fields=public_metrics,created_at`, {
        headers: { Authorization: `Bearer ${process.env.X_BEARER_TOKEN}` },
        signal: AbortSignal.timeout(12_000),
      });
      if (res.ok) {
        const body = (await res.json()) as { data?: { created_at?: string; public_metrics?: { followers_count?: number; following_count?: number; tweet_count?: number } } };
        const metrics = body.data?.public_metrics;
        const followers = metrics?.followers_count ?? 0;
        const tweets = metrics?.tweet_count ?? 0;
        const created = body.data?.created_at ? Date.parse(body.data.created_at) : Date.now();
        const years = Math.max(0, (Date.now() - created) / (365 * 24 * 60 * 60 * 1000));
        const score = Math.min(60, Math.round(Math.log10(followers + 1) * 12 + Math.log10(tweets + 1) * 6 + Math.min(15, years * 3)));
        return {
          score,
          source: "x-public" as const,
          rawSorsa: null,
          note: `Not Sorsa. Public X metrics only: ${followers} followers, ${tweets} posts, account age about ${years.toFixed(1)} years. ${score}/60.`,
        };
      }
    } catch {
      // Fall through.
    }
  }
  const stand = standIn(name);
  return {
    score: stand,
    source: "stand-in" as const,
    rawSorsa: null,
    note: `Stand-in scorer. Set SORSA_API_KEY for a Sorsa score, or X_BEARER_TOKEN for public X metrics. ${stand}/60 from the handle.`,
  };
}

function standIn(seed: string) {
  let hash = 0;
  for (const char of seed) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  return 12 + (hash % 36);
}

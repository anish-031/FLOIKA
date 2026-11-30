import type { Identity, Raid } from "@/lib/store";
import { cacheGet, cacheSet, updateTokens } from "@/lib/store";

type XResult =
  | { ok: true; verified: true; source: "x" | "mock" }
  | { ok: true; verified: false; source: "x"; detail: string }
  | { ok: false; error: string; status: number };

const TIER_HINT: Record<Raid["action"], string> = {
  like: "Likes use your X login (scope like.read) on GET /2/users/:id/liked_tweets. A bearer token can fall back to GET /2/tweets/:id/liking_users. New X apps are pay-per-use; legacy Basic is often rejected for this read. A 403 means the token's access level cannot read likes.",
  repost: "Reposts are read from your own posts first, then GET /2/tweets/:id/retweeted_by (app bearer works). Recent search no longer returns reposts, so this app does not use search for them.",
  quote: "Quotes are read from your own posts, then GET /2/tweets/:id/quote_tweets. Both need a read-capable X API project.",
  reply: "Replies use your own posts first, then recent search (GET /2/tweets/search/recent) for the last 7 days. Search is a metered read. A reply older than 7 days and no longer in your latest posts will not be found.",
  follow: "Follows use your X login (scope follows.read) on GET /2/users/:id/following. An app-only bearer token cannot prove a follow.",
};

type XResponse = { status: number; body: Record<string, unknown>; reset: number | null };

function clip(value: unknown) {
  const text = typeof value === "string" ? value : "";
  return text.replace(/\s+/g, " ").slice(0, 180);
}

export async function verifyRaid(raid: Raid, identity: Identity): Promise<XResult> {
  const demo = identity.providerAccountId.startsWith("demo:");
  if (process.env.X_API_MODE === "mock" || demo) {
    return { ok: true, verified: true, source: "mock" };
  }

  const token = await userToken(identity);
  const bearer = process.env.X_BEARER_TOKEN || null;
  if (!token && !bearer) {
    if (process.env.X_API_MODE === "live") {
      return { ok: false, status: 503, error: "X API credentials are not configured. Add the user's X login or X_BEARER_TOKEN." };
    }
    return { ok: true, verified: true, source: "mock" };
  }

  try {
    if (raid.action === "like") return await checkLike(raid, identity, token, bearer);
    if (raid.action === "repost") return await checkReferenced(raid, identity, token, bearer, "retweeted");
    if (raid.action === "quote") return await checkReferenced(raid, identity, token, bearer, "quoted");
    if (raid.action === "reply") return await checkReply(raid, identity, token, bearer);
    return await checkFollow(raid, identity, token, bearer);
  } catch (error) {
    const message = error instanceof Error ? error.message : "X could not be reached.";
    return { ok: false, status: 502, error: message };
  }
}

async function userToken(identity: Identity) {
  if (!identity.accessToken) return null;
  const expiresMs = identity.expiresAt ? identity.expiresAt * 1000 : null;
  if (expiresMs && expiresMs < Date.now() + 30_000) {
    return refresh(identity);
  }
  return identity.accessToken;
}

async function refresh(identity: Identity) {
  const id = process.env.AUTH_X_ID;
  const secret = process.env.AUTH_X_SECRET;
  if (!id || !secret || !identity.refreshToken) return null;
  const res = await fetch("https://api.x.com/2/oauth2/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: identity.refreshToken,
      client_id: id,
    }),
    signal: AbortSignal.timeout(12_000),
  });
  if (!res.ok) return null;
  const json = (await res.json()) as { access_token?: string; refresh_token?: string; expires_in?: number };
  if (!json.access_token) return null;
  const expiresAt = Math.floor(Date.now() / 1000) + (json.expires_in ?? 7200);
  await updateTokens(identity.id, {
    accessToken: json.access_token,
    refreshToken: json.refresh_token ?? identity.refreshToken,
    expiresAt,
  });
  identity.accessToken = json.access_token;
  identity.refreshToken = json.refresh_token ?? identity.refreshToken;
  identity.expiresAt = expiresAt;
  return json.access_token;
}

async function xFetch(path: string, token: string, cacheKey: string): Promise<XResponse> {
  const cached = await cacheGet(cacheKey);
  if (cached) return JSON.parse(cached) as XResponse;
  const res = await fetch(`https://api.x.com${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(12_000),
    cache: "no-store",
  });
  let body: Record<string, unknown> = {};
  try {
    body = (await res.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }
  const resetHeader = res.headers.get("x-rate-limit-reset");
  const payload: XResponse = {
    status: res.status,
    body,
    reset: resetHeader ? Number(resetHeader) : null,
  };
  const ttl = res.status === 200 ? 45_000 : res.status === 429 ? 20_000 : res.status === 403 ? 120_000 : 0;
  if (ttl) await cacheSet(cacheKey, JSON.stringify(payload), ttl);
  return payload;
}

function failure(res: XResponse, action: Raid["action"]): XResult {
  if (res.status === 429) {
    const wait = res.reset ? Math.max(1, res.reset - Math.floor(Date.now() / 1000)) : 60;
    return { ok: false, status: 429, error: `X rate limit reached. Try again in about ${wait}s. Results are cached so a double click does not spend another read.` };
  }
  const detail = clip((res.body.detail as string) || (res.body.title as string) || "");
  if (res.status === 401 || res.status === 403) {
    return {
      ok: false,
      status: res.status,
      error: `X refused this check (${res.status}). ${TIER_HINT[action]}${detail ? ` X said: ${detail}` : ""}`,
    };
  }
  return { ok: false, status: res.status || 502, error: `X returned ${res.status || "an error"}.${detail ? ` ${detail}` : ""}` };
}

function rows(body: Record<string, unknown>) {
  return Array.isArray(body.data) ? (body.data as Record<string, unknown>[]) : [];
}

async function checkLike(raid: Raid, identity: Identity, token: string | null, bearer: string | null): Promise<XResult> {
  if (token && !identity.providerAccountId.startsWith("demo:")) {
    let next: string | null = null;
    for (let page = 0; page < 3; page += 1) {
      const query = new URLSearchParams({ max_results: "100" });
      if (next) query.set("pagination_token", next);
      const path = `/2/users/${identity.providerAccountId}/liked_tweets?${query}`;
      const res = await xFetch(path, token, `like:${identity.providerAccountId}:${page}:${next ?? ""}`);
      if (res.status === 200) {
        if (rows(res.body).some((tweet) => String(tweet.id) === raid.tweetId)) return { ok: true, verified: true, source: "x" };
        next = ((res.body.meta as { next_token?: string } | undefined)?.next_token) ?? null;
        if (!next) break;
        continue;
      }
      if (res.status !== 403) return failure(res, "like");
      break;
    }
    if (!bearer) {
      return { ok: true, verified: false, source: "x", detail: "That like is not in the latest likes X returned for your account." };
    }
  }
  if (!bearer && !token) return { ok: false, status: 403, error: TIER_HINT.like };
  const auth = token || bearer;
  if (!auth) return { ok: false, status: 403, error: TIER_HINT.like };
  let next: string | null = null;
  for (let page = 0; page < 3; page += 1) {
    const query = new URLSearchParams({ max_results: "100" });
    if (next) query.set("pagination_token", next);
    const res = await xFetch(`/2/tweets/${raid.tweetId}/liking_users?${query}`, auth, `liking:${raid.tweetId}:${page}:${next ?? ""}`);
    if (res.status !== 200) return failure(res, "like");
    if (rows(res.body).some((user) => String(user.id) === identity.providerAccountId)) return { ok: true, verified: true, source: "x" };
    next = ((res.body.meta as { next_token?: string } | undefined)?.next_token) ?? null;
    if (!next) break;
  }
  return { ok: true, verified: false, source: "x", detail: "Your account is not in the likes X returned for that post." };
}

async function checkReferenced(raid: Raid, identity: Identity, token: string | null, bearer: string | null, kind: "retweeted" | "quoted"): Promise<XResult> {
  const action = kind === "retweeted" ? "repost" : "quote";
  if (token) {
    const found = await scanOwnTweets(identity, token, (tweet) => referenced(tweet, kind, raid.tweetId));
    if (found === "yes") return { ok: true, verified: true, source: "x" };
    if (found !== "no" && found) return found;
  }
  const auth = bearer || token;
  if (!auth) return { ok: false, status: 403, error: TIER_HINT[action] };
  const endpoint = kind === "retweeted" ? "retweeted_by" : "quote_tweets";
  let next: string | null = null;
  for (let page = 0; page < 3; page += 1) {
    const query = new URLSearchParams({ max_results: "100" });
    if (kind === "quoted") query.set("expansions", "author_id");
    if (next) query.set("pagination_token", next);
    const res = await xFetch(`/2/tweets/${raid.tweetId}/${endpoint}?${query}`, auth, `${endpoint}:${raid.tweetId}:${page}:${next ?? ""}`);
    if (res.status !== 200) {
      if (token && res.status === 403 && page === 0) {
        return { ok: true, verified: false, source: "x", detail: `That ${action} is not in your latest posts, and X refused the public list.` };
      }
      return failure(res, action);
    }
    const list = rows(res.body);
    if (kind === "retweeted" && list.some((user) => String(user.id) === identity.providerAccountId)) {
      return { ok: true, verified: true, source: "x" };
    }
    if (kind === "quoted" && list.some((tweet) => String(tweet.author_id) === identity.providerAccountId)) {
      return { ok: true, verified: true, source: "x" };
    }
    next = ((res.body.meta as { next_token?: string } | undefined)?.next_token) ?? null;
    if (!next) break;
  }
  return { ok: true, verified: false, source: "x", detail: `X did not show that ${action} on the post or in your latest posts.` };
}

async function checkReply(raid: Raid, identity: Identity, token: string | null, bearer: string | null): Promise<XResult> {
  if (token) {
    const found = await scanOwnTweets(identity, token, (tweet) => referenced(tweet, "replied_to", raid.tweetId));
    if (found === "yes") return { ok: true, verified: true, source: "x" };
    if (found !== "no" && found) return found;
  }
  const auth = bearer || token;
  if (!auth) return { ok: false, status: 403, error: TIER_HINT.reply };
  const query = new URLSearchParams({
    query: `conversation_id:${raid.tweetId} from:${identity.providerAccountId}`,
    max_results: "10",
    "tweet.fields": "author_id,conversation_id",
  });
  const res = await xFetch(`/2/tweets/search/recent?${query}`, auth, `reply:${raid.tweetId}:${identity.providerAccountId}`);
  if (res.status !== 200) return failure(res, "reply");
  if (rows(res.body).length > 0) return { ok: true, verified: true, source: "x" };
  return { ok: true, verified: false, source: "x", detail: "No reply from your account showed up in your latest posts or in the last 7 days of search." };
}

async function checkFollow(raid: Raid, identity: Identity, token: string | null, bearer: string | null): Promise<XResult> {
  if (!token) {
    return { ok: false, status: 403, error: "Follow checks need your linked X login. An app bearer token cannot see who you follow." };
  }
  const target = await resolveTarget(raid, token, bearer);
  if ("error" in target) return { ok: false, status: target.status, error: target.error };
  let next: string | null = null;
  for (let page = 0; page < 5; page += 1) {
    const query = new URLSearchParams({ max_results: "1000" });
    if (next) query.set("pagination_token", next);
    const res = await xFetch(`/2/users/${identity.providerAccountId}/following?${query}`, token, `follow:${identity.providerAccountId}:${page}:${next ?? ""}`);
    if (res.status !== 200) return failure(res, "follow");
    if (rows(res.body).some((user) => String(user.id) === target.id)) return { ok: true, verified: true, source: "x" };
    next = ((res.body.meta as { next_token?: string } | undefined)?.next_token) ?? null;
    if (!next) break;
  }
  return { ok: true, verified: false, source: "x", detail: `Your latest follows from X do not include ${target.label}. If you follow more than 5,000 accounts, unlink and tell an admin to set the numeric user id.` };
}

async function resolveTarget(raid: Raid, token: string, bearer: string | null): Promise<{ id: string; label: string } | { error: string; status: number }> {
  if (raid.targetUserId) return { id: raid.targetUserId, label: raid.targetHandle ? `@${raid.targetHandle.replace(/^@/, "")}` : raid.targetUserId };
  const auth = bearer || token;
  if (raid.targetHandle) {
    const handle = raid.targetHandle.replace(/^@/, "");
    const res = await xFetch(`/2/users/by/username/${encodeURIComponent(handle)}`, auth, `user:${handle}`);
    if (res.status !== 200) return { status: res.status, error: `X could not find @${handle}. ${clip((res.body.detail as string) || "")}` };
    const data = res.body.data as { id?: string } | undefined;
    if (!data?.id) return { status: 404, error: `X could not find @${handle}.` };
    return { id: data.id, label: `@${handle}` };
  }
  if (raid.tweetId) {
    const res = await xFetch(`/2/tweets/${raid.tweetId}?expansions=author_id`, auth, `author:${raid.tweetId}`);
    if (res.status !== 200) return { status: res.status, error: "X could not read the post author for this follow task." };
    const author = (res.body.data as { author_id?: string } | undefined)?.author_id;
    if (!author) return { status: 404, error: "That post has no author id." };
    return { id: author, label: "the post author" };
  }
  return { status: 400, error: "This follow task needs a target handle, a target user id, or a post id." };
}

async function scanOwnTweets(identity: Identity, token: string, match: (tweet: Record<string, unknown>) => boolean): Promise<"yes" | "no" | XResult> {
  let next: string | null = null;
  for (let page = 0; page < 3; page += 1) {
    const query = new URLSearchParams({ max_results: "100", "tweet.fields": "referenced_tweets,conversation_id" });
    if (next) query.set("pagination_token", next);
    const res = await xFetch(`/2/users/${identity.providerAccountId}/tweets?${query}`, token, `tweets:${identity.providerAccountId}:${page}:${next ?? ""}`);
    if (res.status !== 200) {
      if (res.status === 403 || res.status === 401) return "no";
      return failure(res, "repost");
    }
    if (rows(res.body).some(match)) return "yes";
    next = ((res.body.meta as { next_token?: string } | undefined)?.next_token) ?? null;
    if (!next) break;
  }
  return "no";
}

function referenced(tweet: Record<string, unknown>, type: string, id: string) {
  const refs = tweet.referenced_tweets;
  if (!Array.isArray(refs)) return false;
  return refs.some((ref) => {
    const row = ref as { type?: string; id?: string };
    return row.type === type && String(row.id) === id;
  });
}

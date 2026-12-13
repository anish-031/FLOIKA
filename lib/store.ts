import fs from "fs";
import path from "path";
import { randomBytes } from "crypto";
import type { Pool } from "pg";
import type { RaidAction, Social } from "@/lib/account-types";
import { prismaGetDoc, prismaListDocs, prismaSetDoc } from "@/lib/prisma-docs";
import {
  prismaCreateUser,
  prismaFindIdentity,
  prismaFindWallet,
  prismaGetUser,
  prismaGetWallet,
  prismaGetXIdentity,
  prismaLinkIdentity,
  prismaLinkWallet,
  prismaListIdentities,
  prismaUnlinkWallet,
} from "@/lib/prisma-accounts";

export type User = {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  points: number;
  banned?: boolean;
  createdAt: string;
};

export type Identity = {
  id: string;
  userId: string;
  provider: Social;
  providerAccountId: string;
  handle: string | null;
  name: string | null;
  email: string | null;
  image: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  expiresAt: number | null;
  createdAt: string;
};

export type WalletLink = {
  address: string;
  userId: string;
  chainId: number;
  linkedAt: string;
};

export type Nonce = {
  id: string;
  userId: string;
  address: string;
  nonce: string;
  message: string;
  expiresAt: string;
  used: boolean;
};

export type Raid = {
  id: string;
  title: string;
  tweetId: string;
  action: RaidAction;
  points: number;
  targetUserId: string | null;
  targetHandle: string | null;
  active: boolean;
  createdAt: string;
};

export type Completion = {
  userId: string;
  raidId: string;
  points: number;
  source: "x" | "mock";
  verifiedAt: string;
};

type PendingLink = { salt: string; userId: string; expiresAt: string };
type CacheRow = { key: string; payload: string; expiresAt: string };
type DocRow = { key: string; payload: string };

type DB = {
  users: User[];
  identities: Identity[];
  wallets: WalletLink[];
  nonces: Nonce[];
  raids: Raid[];
  completions: Completion[];
  pendingLinks: PendingLink[];
  cache: CacheRow[];
  docs: DocRow[];
};

export type IdentityInput = {
  provider: Social;
  providerAccountId: string;
  handle: string | null;
  name: string | null;
  email: string | null;
  image: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  expiresAt: number | null;
};

const DATA_FILE = process.env.FLOIKA_DATA_PATH || path.join(process.cwd(), "data", "floika-db.json");

function nid(prefix: string) {
  return `${prefix}_${randomBytes(9).toString("hex")}`;
}

function nowIso() {
  return new Date().toISOString();
}

function seedRaids(): Raid[] {
  const createdAt = nowIso();
  return [
    {
      id: "raid_sample_like",
      title: "Sample: like the launch post",
      tweetId: "20",
      action: "like",
      points: 25,
      targetUserId: null,
      targetHandle: null,
      active: true,
      createdAt,
    },
    {
      id: "raid_sample_follow",
      title: "Sample: follow the house account",
      tweetId: "",
      action: "follow",
      points: 40,
      targetUserId: null,
      targetHandle: "floika",
      active: true,
      createdAt,
    },
  ];
}

function emptyDb(): DB {
  return {
    users: [],
    identities: [],
    wallets: [],
    nonces: [],
    raids: seedRaids(),
    completions: [],
    pendingLinks: [],
    cache: [],
    docs: [],
  };
}

function dbIsPostgres() {
  return Boolean(process.env.DATABASE_URL);
}

let poolPromise: Promise<Pool> | null = null;
let schemaReady: Promise<void> | null = null;

async function pool() {
  if (!poolPromise) {
    poolPromise = import("pg").then(({ Pool: PgPool }) => new PgPool({ connectionString: process.env.DATABASE_URL }));
  }
  return poolPromise;
}


async function ensureSchema() {
  // Postgres schema is owned by Prisma migrations (`npx prisma migrate deploy`).
  // This no-op keeps older call sites from creating a second, conflicting schema.
  if (!schemaReady) schemaReady = Promise.resolve();
  await schemaReady;
}

function mapUser(row: Record<string, unknown>): User {
  return {
    id: String(row.id),
    name: (row.name as string | null) ?? null,
    email: (row.email as string | null) ?? null,
    image: (row.image as string | null) ?? null,
    points: Number(row.points ?? 0),
    createdAt: new Date(String(row.created_at ?? row.createdAt)).toISOString(),
  };
}

function mapIdentity(row: Record<string, unknown>): Identity {
  return {
    id: String(row.id),
    userId: String(row.user_id ?? row.userId),
    provider: String(row.provider) as Social,
    providerAccountId: String(row.provider_account_id ?? row.providerAccountId),
    handle: (row.handle as string | null) ?? null,
    name: (row.name as string | null) ?? null,
    email: (row.email as string | null) ?? null,
    image: (row.image as string | null) ?? null,
    accessToken: (row.access_token as string | null) ?? (row.accessToken as string | null) ?? null,
    refreshToken: (row.refresh_token as string | null) ?? (row.refreshToken as string | null) ?? null,
    expiresAt: row.expires_at == null && row.expiresAt == null ? null : Number(row.expires_at ?? row.expiresAt),
    createdAt: new Date(String(row.created_at ?? row.createdAt)).toISOString(),
  };
}

function mapRaid(row: Record<string, unknown>): Raid {
  return {
    id: String(row.id),
    title: String(row.title),
    tweetId: String(row.tweet_id ?? row.tweetId ?? ""),
    action: String(row.action) as RaidAction,
    points: Number(row.points),
    targetUserId: (row.target_user_id as string | null) ?? (row.targetUserId as string | null) ?? null,
    targetHandle: (row.target_handle as string | null) ?? (row.targetHandle as string | null) ?? null,
    active: Boolean(row.active),
    createdAt: new Date(String(row.created_at ?? row.createdAt)).toISOString(),
  };
}

let fileQueue: Promise<unknown> = Promise.resolve();

function withFile<T>(fn: (db: DB) => T): Promise<T> {
  const run = fileQueue.then(() => {
    const db = readFile();
    const result = fn(db);
    writeFile(db);
    return result;
  });
  fileQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function readFile(): DB {
  if (!fs.existsSync(DATA_FILE)) {
    const created = emptyDb();
    writeFile(created);
    return created;
  }
  const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf8")) as DB;
  parsed.users ??= [];
  parsed.identities ??= [];
  parsed.wallets ??= [];
  parsed.nonces ??= [];
  parsed.raids ??= [];
  parsed.completions ??= [];
  parsed.pendingLinks ??= [];
  parsed.cache ??= [];
  parsed.docs ??= [];
  return parsed;
}

function writeFile(db: DB) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  const tmp = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db));
  fs.renameSync(tmp, DATA_FILE);
}

function publicIdentity(identity: Identity): Identity {
  return { ...identity, accessToken: null, refreshToken: null };
}

export async function getUser(id: string): Promise<User | null> {
  if (dbIsPostgres()) return prismaGetUser(id);
  return withFile((db) => db.users.find((user) => user.id === id) ?? null);
}

export async function listIdentities(userId: string): Promise<Identity[]> {
  if (dbIsPostgres()) return prismaListIdentities(userId);
  return withFile((db) => db.identities.filter((identity) => identity.userId === userId).map(publicIdentity));
}

export async function getXIdentity(userId: string): Promise<Identity | null> {
  if (dbIsPostgres()) return prismaGetXIdentity(userId);
  return withFile((db) => db.identities.find((identity) => identity.userId === userId && identity.provider === "x") ?? null);
}

export async function findIdentity(provider: Social, providerAccountId: string): Promise<Identity | null> {
  if (dbIsPostgres()) return prismaFindIdentity(provider, providerAccountId);
  return withFile((db) => db.identities.find((identity) => identity.provider === provider && identity.providerAccountId === providerAccountId) ?? null);
}

function applyProfile(user: User, input: IdentityInput) {
  if (!user.name && input.name) user.name = input.name;
  if (!user.email && input.email) user.email = input.email;
  if (!user.image && input.image) user.image = input.image;
  if (input.name) user.name = user.name || input.name;
}

export async function createUserWithIdentity(input: IdentityInput): Promise<User> {
  const user: User = {
    id: nid("usr"),
    name: input.name,
    email: input.email,
    image: input.image,
    points: 0,
    createdAt: nowIso(),
  };
  const identity = identityFrom(user.id, input);
  if (dbIsPostgres()) return prismaCreateUser(user, identity);
  return withFile((db) => {
    db.users.push(user);
    db.identities.push(identity);
    return user;
  });
}

function identityFrom(userId: string, input: IdentityInput): Identity {
  return {
    id: nid("idn"),
    userId,
    provider: input.provider,
    providerAccountId: input.providerAccountId,
    handle: input.handle,
    name: input.name,
    email: input.email,
    image: input.image,
    accessToken: input.accessToken,
    refreshToken: input.refreshToken,
    expiresAt: input.expiresAt,
    createdAt: nowIso(),
  };
}

export async function linkIdentity(userId: string, input: IdentityInput): Promise<void> {
  if (dbIsPostgres()) {
    await prismaLinkIdentity(userId, identityFrom(userId, input), input);
    return;
  }
  return withFile((db) => {
    if (db.identities.some((identity) => identity.userId === userId && identity.provider === input.provider)) {
      throw new Error(`A ${input.provider} login is already linked. Unlink it first.`);
    }
    db.identities.push(identityFrom(userId, input));
    const user = db.users.find((item) => item.id === userId);
    if (user) applyProfile(user, input);
  });
}

export async function touchIdentity(identityId: string, input: IdentityInput): Promise<void> {
  if (dbIsPostgres()) {
    await ensureSchema();
    const client = await pool();
    await client.query(
      `UPDATE identities SET handle = $2, name = $3, email = $4, image = $5, access_token = $6, refresh_token = $7, expires_at = $8 WHERE id = $1`,
      [identityId, input.handle, input.name, input.email, input.image, input.accessToken, input.refreshToken, input.expiresAt],
    );
    const row = await client.query("SELECT user_id FROM identities WHERE id = $1", [identityId]);
    const userId = row.rows[0]?.user_id as string | undefined;
    if (userId) {
      await client.query(
        `UPDATE users SET name = COALESCE($2, name), email = COALESCE($3, email), image = COALESCE($4, image) WHERE id = $1`,
        [userId, input.name, input.email, input.image],
      );
    }
    return;
  }
  return withFile((db) => {
    const identity = db.identities.find((item) => item.id === identityId);
    if (!identity) return;
    identity.handle = input.handle;
    identity.name = input.name;
    identity.email = input.email;
    identity.image = input.image;
    identity.accessToken = input.accessToken;
    identity.refreshToken = input.refreshToken;
    identity.expiresAt = input.expiresAt;
    const user = db.users.find((item) => item.id === identity.userId);
    if (user) {
      if (input.name) user.name = input.name;
      if (input.email) user.email = input.email;
      if (input.image) user.image = input.image;
    }
  });
}

export async function updateTokens(identityId: string, tokens: { accessToken: string; refreshToken: string | null; expiresAt: number | null }) {
  if (dbIsPostgres()) {
    await ensureSchema();
    const client = await pool();
    await client.query("UPDATE identities SET access_token = $2, refresh_token = $3, expires_at = $4 WHERE id = $1", [
      identityId,
      tokens.accessToken,
      tokens.refreshToken,
      tokens.expiresAt,
    ]);
    return;
  }
  return withFile((db) => {
    const identity = db.identities.find((item) => item.id === identityId);
    if (!identity) return;
    identity.accessToken = tokens.accessToken;
    identity.refreshToken = tokens.refreshToken;
    identity.expiresAt = tokens.expiresAt;
  });
}

export async function unlinkIdentity(userId: string, provider: Social): Promise<{ ok: true } | { ok: false; error: string }> {
  const fail = (error: string) => ({ ok: false as const, error });
  if (dbIsPostgres()) {
    await ensureSchema();
    const client = await pool();
    const count = await client.query("SELECT COUNT(*)::int AS count FROM identities WHERE user_id = $1", [userId]);
    if (Number(count.rows[0]?.count ?? 0) <= 1) return fail("Keep at least one way to sign in.");
    const res = await client.query("DELETE FROM identities WHERE user_id = $1 AND provider = $2", [userId, provider]);
    if (!res.rowCount) return fail("That login is not linked.");
    return { ok: true };
  }
  return withFile((db) => {
    const mine = db.identities.filter((identity) => identity.userId === userId);
    if (mine.length <= 1) return fail("Keep at least one way to sign in.");
    const index = db.identities.findIndex((identity) => identity.userId === userId && identity.provider === provider);
    if (index < 0) return fail("That login is not linked.");
    db.identities.splice(index, 1);
    return { ok: true };
  });
}

export async function setPendingLink(salt: string, userId: string) {
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
  if (dbIsPostgres()) {
    await ensureSchema();
    const client = await pool();
    await client.query(
      `INSERT INTO pending_links (salt, user_id, expires_at) VALUES ($1,$2,$3)
       ON CONFLICT (salt) DO UPDATE SET user_id = $2, expires_at = $3`,
      [salt, userId, expiresAt],
    );
    return;
  }
  return withFile((db) => {
    db.pendingLinks = db.pendingLinks.filter((link) => link.expiresAt > nowIso() && link.salt !== salt);
    db.pendingLinks.push({ salt, userId, expiresAt });
  });
}

export async function consumePendingLink(salt: string): Promise<string | null> {
  if (dbIsPostgres()) {
    await ensureSchema();
    const client = await pool();
    const res = await client.query("DELETE FROM pending_links WHERE salt = $1 AND expires_at > NOW() RETURNING user_id", [salt]);
    return (res.rows[0]?.user_id as string | undefined) ?? null;
  }
  return withFile((db) => {
    const link = db.pendingLinks.find((item) => item.salt === salt && item.expiresAt > nowIso());
    db.pendingLinks = db.pendingLinks.filter((item) => item.salt !== salt && item.expiresAt > nowIso());
    return link?.userId ?? null;
  });
}

export async function clearPendingLink(salt: string) {
  if (dbIsPostgres()) {
    await ensureSchema();
    const client = await pool();
    await client.query("DELETE FROM pending_links WHERE salt = $1", [salt]);
    return;
  }
  return withFile((db) => {
    db.pendingLinks = db.pendingLinks.filter((link) => link.salt !== salt);
  });
}

export async function createNonce(input: { userId: string; address: string; nonce: string; message: string }) {
  const row: Nonce = {
    id: nid("nonce"),
    userId: input.userId,
    address: input.address,
    nonce: input.nonce,
    message: input.message,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    used: false,
  };
  if (dbIsPostgres()) {
    await ensureSchema();
    const client = await pool();
    await client.query("DELETE FROM nonces WHERE user_id = $1 OR expires_at < NOW()", [input.userId]);
    await client.query(
      "INSERT INTO nonces (id, user_id, address, nonce, message, expires_at, used) VALUES ($1,$2,$3,$4,$5,$6,FALSE)",
      [row.id, row.userId, row.address, row.nonce, row.message, row.expiresAt],
    );
    return row;
  }
  return withFile((db) => {
    db.nonces = db.nonces.filter((nonce) => nonce.userId !== input.userId && nonce.expiresAt > nowIso());
    db.nonces.push(row);
    return row;
  });
}

export async function takeNonce(userId: string, nonce: string): Promise<Nonce | null> {
  if (dbIsPostgres()) {
    await ensureSchema();
    const client = await pool();
    const res = await client.query(
      `UPDATE nonces SET used = TRUE
       WHERE user_id = $1 AND nonce = $2 AND used = FALSE AND expires_at > NOW()
       RETURNING *`,
      [userId, nonce],
    );
    const row = res.rows[0];
    if (!row) return null;
    return {
      id: String(row.id),
      userId: String(row.user_id),
      address: String(row.address),
      nonce: String(row.nonce),
      message: String(row.message),
      expiresAt: new Date(String(row.expires_at)).toISOString(),
      used: true,
    };
  }
  return withFile((db) => {
    const row = db.nonces.find((item) => item.userId === userId && item.nonce === nonce && !item.used && item.expiresAt > nowIso());
    if (!row) return null;
    row.used = true;
    return { ...row };
  });
}

export async function getWallet(userId: string): Promise<WalletLink | null> {
  if (dbIsPostgres()) return prismaGetWallet(userId);
  return withFile((db) => db.wallets.find((wallet) => wallet.userId === userId) ?? null);
}

export async function findWallet(address: string): Promise<WalletLink | null> {
  const key = address.toLowerCase();
  if (dbIsPostgres()) return prismaFindWallet(address);
  return withFile((db) => db.wallets.find((wallet) => wallet.address.toLowerCase() === key) ?? null);
}

export async function linkWallet(userId: string, address: string, chainId: number) {
  const linkedAt = nowIso();
  if (dbIsPostgres()) {
    await prismaLinkWallet(userId, address, chainId);
    return;
  }
  return withFile((db) => {
    db.wallets = db.wallets.filter((wallet) => wallet.userId !== userId && wallet.address.toLowerCase() !== address.toLowerCase());
    db.wallets.push({ address, userId, chainId, linkedAt });
  });
}

export async function unlinkWallet(userId: string) {
  if (dbIsPostgres()) {
    await prismaUnlinkWallet(userId);
    return;
  }
  return withFile((db) => {
    db.wallets = db.wallets.filter((wallet) => wallet.userId !== userId);
  });
}

export async function listRaids(includeInactive = false): Promise<Raid[]> {
  if (dbIsPostgres()) {
    await ensureSchema();
    const client = await pool();
    const res = await client.query(`SELECT * FROM raids ${includeInactive ? "" : "WHERE active = TRUE"} ORDER BY created_at DESC`);
    return res.rows.map((row) => mapRaid(row));
  }
  return withFile((db) => db.raids.filter((raid) => includeInactive || raid.active).slice().reverse());
}

export async function getRaid(id: string): Promise<Raid | null> {
  if (dbIsPostgres()) {
    await ensureSchema();
    const client = await pool();
    const res = await client.query("SELECT * FROM raids WHERE id = $1", [id]);
    return res.rows[0] ? mapRaid(res.rows[0]) : null;
  }
  return withFile((db) => db.raids.find((raid) => raid.id === id) ?? null);
}

export async function createRaid(input: Omit<Raid, "id" | "createdAt" | "active"> & { active?: boolean }): Promise<Raid> {
  const raid: Raid = {
    id: nid("raid"),
    title: input.title,
    tweetId: input.tweetId,
    action: input.action,
    points: input.points,
    targetUserId: input.targetUserId,
    targetHandle: input.targetHandle,
    active: input.active ?? true,
    createdAt: nowIso(),
  };
  if (dbIsPostgres()) {
    await ensureSchema();
    const client = await pool();
    await client.query(
      `INSERT INTO raids (id, title, tweet_id, action, points, target_user_id, target_handle, active, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [raid.id, raid.title, raid.tweetId, raid.action, raid.points, raid.targetUserId, raid.targetHandle, raid.active, raid.createdAt],
    );
    return raid;
  }
  return withFile((db) => {
    db.raids.push(raid);
    return raid;
  });
}

export async function setRaidActive(id: string, active: boolean) {
  if (dbIsPostgres()) {
    await ensureSchema();
    const client = await pool();
    await client.query("UPDATE raids SET active = $2 WHERE id = $1", [id, active]);
    return;
  }
  return withFile((db) => {
    const raid = db.raids.find((item) => item.id === id);
    if (raid) raid.active = active;
  });
}

export async function completionsFor(userId: string): Promise<Completion[]> {
  if (dbIsPostgres()) {
    await ensureSchema();
    const client = await pool();
    const res = await client.query("SELECT * FROM completions WHERE user_id = $1", [userId]);
    return res.rows.map((row) => ({
      userId: String(row.user_id),
      raidId: String(row.raid_id),
      points: Number(row.points),
      source: row.source === "mock" ? "mock" : "x",
      verifiedAt: new Date(String(row.verified_at)).toISOString(),
    }));
  }
  return withFile((db) => db.completions.filter((completion) => completion.userId === userId));
}

export async function completeRaid(userId: string, raidId: string, points: number, source: "x" | "mock") {
  if (dbIsPostgres()) {
    await ensureSchema();
    const client = await (await pool()).connect();
    try {
      await client.query("BEGIN");
      const existing = await client.query("SELECT 1 FROM completions WHERE user_id = $1 AND raid_id = $2", [userId, raidId]);
      if (existing.rows[0]) {
        const user = await client.query("SELECT points FROM users WHERE id = $1", [userId]);
        await client.query("COMMIT");
        return { already: true, points: Number(user.rows[0]?.points ?? 0) };
      }
      await client.query("INSERT INTO completions (user_id, raid_id, points, source) VALUES ($1,$2,$3,$4)", [userId, raidId, points, source]);
      const updated = await client.query("UPDATE users SET points = points + $2 WHERE id = $1 RETURNING points", [userId, points]);
      await client.query("COMMIT");
      return { already: false, points: Number(updated.rows[0]?.points ?? points) };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
  return withFile((db) => {
    const user = db.users.find((item) => item.id === userId);
    if (!user) throw new Error("Account not found.");
    if (db.completions.some((completion) => completion.userId === userId && completion.raidId === raidId)) {
      return { already: true, points: user.points };
    }
    db.completions.push({ userId, raidId, points, source, verifiedAt: nowIso() });
    user.points += points;
    return { already: false, points: user.points };
  });
}

export async function leaderboard(): Promise<{ name: string; handle: string | null; image: string | null; points: number }[]> {
  if (dbIsPostgres()) {
    await ensureSchema();
    const client = await pool();
    const res = await client.query(
      `SELECT u.name, u.image, u.points,
        (SELECT handle FROM identities i WHERE i.user_id = u.id AND i.provider = 'x' LIMIT 1) AS handle
       FROM users u
       WHERE u.points > 0
       ORDER BY u.points DESC, u.created_at ASC
       LIMIT 20`,
    );
    return res.rows.map((row) => ({
      name: (row.name as string | null) || "FLOIKA",
      handle: (row.handle as string | null) ?? null,
      image: (row.image as string | null) ?? null,
      points: Number(row.points),
    }));
  }
  return withFile((db) =>
    db.users
      .filter((user) => user.points > 0)
      .sort((a, b) => b.points - a.points || a.createdAt.localeCompare(b.createdAt))
      .slice(0, 20)
      .map((user) => ({
        name: user.name || "FLOIKA",
        handle: db.identities.find((identity) => identity.userId === user.id && identity.provider === "x")?.handle ?? null,
        image: user.image,
        points: user.points,
      })),
  );
}

export async function replaceIdentity(userId: string, input: IdentityInput) {
  if (dbIsPostgres()) {
    await ensureSchema();
    const client = await pool();
    const res = await client.query(
      `UPDATE identities
       SET provider_account_id = $3, handle = $4, name = $5, email = $6, image = $7, access_token = $8, refresh_token = $9, expires_at = $10
       WHERE user_id = $1 AND provider = $2`,
      [userId, input.provider, input.providerAccountId, input.handle, input.name, input.email, input.image, input.accessToken, input.refreshToken, input.expiresAt],
    );
    if (!res.rowCount) throw new Error("That login is not on this account.");
    return;
  }
  return withFile((db) => {
    const identity = db.identities.find((item) => item.userId === userId && item.provider === input.provider);
    if (!identity) throw new Error("That login is not on this account.");
    identity.providerAccountId = input.providerAccountId;
    identity.handle = input.handle;
    identity.name = input.name;
    identity.email = input.email;
    identity.image = input.image;
    identity.accessToken = input.accessToken;
    identity.refreshToken = input.refreshToken;
    identity.expiresAt = input.expiresAt;
  });
}

export async function getDoc<T>(key: string): Promise<T | null> {
  if (dbIsPostgres()) return prismaGetDoc<T>(key);
  return withFile((db) => {
    const row = db.docs.find((item) => item.key === key);
    return row ? (JSON.parse(row.payload) as T) : null;
  });
}

export async function setDoc(key: string, value: unknown) {
  const payload = JSON.stringify(value);
  if (dbIsPostgres()) {
    await prismaSetDoc(key, value);
    return;
  }
  return withFile((db) => {
    const row = db.docs.find((item) => item.key === key);
    if (row) row.payload = payload;
    else db.docs.push({ key, payload });
  });
}

export async function listDocs<T>(prefix: string): Promise<{ key: string; value: T }[]> {
  if (dbIsPostgres()) return prismaListDocs<T>(prefix);
  return withFile((db) =>
    db.docs.filter((item) => item.key.startsWith(prefix)).map((item) => ({ key: item.key, value: JSON.parse(item.payload) as T })),
  );
}

export async function cacheGet(key: string): Promise<string | null> {
  if (dbIsPostgres()) {
    await ensureSchema();
    const client = await pool();
    const res = await client.query("SELECT payload FROM api_cache WHERE cache_key = $1 AND expires_at > NOW()", [key]);
    return (res.rows[0]?.payload as string | undefined) ?? null;
  }
  return withFile((db) => {
    const row = db.cache.find((item) => item.key === key && item.expiresAt > nowIso());
    return row?.payload ?? null;
  });
}

export async function cacheSet(key: string, payload: string, ttlMs: number) {
  const expiresAt = new Date(Date.now() + ttlMs).toISOString();
  if (dbIsPostgres()) {
    await ensureSchema();
    const client = await pool();
    await client.query(
      `INSERT INTO api_cache (cache_key, payload, expires_at) VALUES ($1,$2,$3)
       ON CONFLICT (cache_key) DO UPDATE SET payload = $2, expires_at = $3`,
      [key, payload, expiresAt],
    );
    return;
  }
  return withFile((db) => {
    db.cache = db.cache.filter((item) => item.key !== key && item.expiresAt > nowIso());
    db.cache.push({ key, payload, expiresAt });
  });
}

export async function listUsers(): Promise<User[]> {
  if (dbIsPostgres()) {
    const rows = await (await import("@/lib/prisma")).prisma().user.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      image: row.image,
      points: row.points,
      banned: row.banned,
      createdAt: row.createdAt.toISOString(),
    }));
  }
  return withFile((db) => db.users.map((user) => ({ ...user, banned: Boolean(user.banned) })));
}

export async function setUserPoints(userId: string, points: number) {
  const next = Math.max(0, Math.round(points));
  if (dbIsPostgres()) {
    await (await import("@/lib/prisma")).prisma().user.update({ where: { id: userId }, data: { points: next } });
    return;
  }
  return withFile((db) => {
    const user = db.users.find((item) => item.id === userId);
    if (!user) throw new Error("Account not found.");
    user.points = next;
  });
}

export async function setUserBanned(userId: string, banned: boolean) {
  if (dbIsPostgres()) {
    await (await import("@/lib/prisma")).prisma().user.update({ where: { id: userId }, data: { banned } });
    return;
  }
  return withFile((db) => {
    const user = db.users.find((item) => item.id === userId);
    if (!user) throw new Error("Account not found.");
    user.banned = banned;
  });
}

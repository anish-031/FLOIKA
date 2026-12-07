import { cookies } from "next/headers";
import type { Social } from "@/lib/account-types";
import { openSeal } from "@/lib/seal";
import {
  consumePendingLink,
  createUserWithIdentity,
  findIdentity,
  getUser,
  linkIdentity,
  listIdentities,
  replaceIdentity,
  touchIdentity,
  type IdentityInput,
} from "@/lib/store";

type Account = {
  provider: string;
  providerAccountId: string;
  access_token?: string | null;
  refresh_token?: string | null;
  expires_at?: number | null;
};

type UserLike = {
  id?: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  floikaId?: string;
};

export async function resolveSignIn(args: { user: UserLike; account: Account; profile?: unknown }) {
  const social = socialOf(args.account, args.user);
  if (!social) return { ok: false as const, error: "That sign-in provider is not supported." };
  const input = profileOf(social, args.profile, args.user, args.account);
  const salt = social.salt;
  const pending = salt ? await consumePendingLink(salt) : null;
  const jar = await cookies();
  const cookieLink = openSeal(jar.get("floika_link")?.value);
  const replace = jar.get("floika_replace")?.value === "1";
  jar.set("floika_link", "", { path: "/", maxAge: 0 });
  jar.set("floika_replace", "", { path: "/", maxAge: 0 });
  const linkUid = pending || cookieLink;

  const existing = await findIdentity(input.provider, input.providerAccountId);
  if (linkUid) {
    const owner = await getUser(linkUid);
    if (!owner) return { ok: false as const, error: "The account you were linking from no longer exists. Sign in again.", where: "profile" as const };
    if (existing && existing.userId !== linkUid) {
      return { ok: false as const, error: "That login already belongs to a different FLOIKA account.", where: "profile" as const };
    }
    try {
      if (existing) await touchIdentity(existing.id, input);
      else {
        const mine = await listIdentities(linkUid);
        const prior = mine.find((item) => item.provider === input.provider);
        if (prior && replace) await replaceIdentity(linkUid, input);
        else if (prior) {
          return { ok: false as const, error: "That provider is already on this account. Use Change to swap it.", where: "profile" as const };
        } else await linkIdentity(linkUid, input);
      }
    } catch (error) {
      return { ok: false as const, error: error instanceof Error ? error.message : "That login could not be linked.", where: "profile" as const };
    }
    const fresh = await getUser(linkUid);
    return done(fresh?.id ?? linkUid, fresh?.name ?? input.name, fresh?.email ?? input.email, fresh?.image ?? input.image, args.user);
  }

  if (existing) {
    await touchIdentity(existing.id, input);
    const owner = await getUser(existing.userId);
    if (!owner) return { ok: false as const, error: "That login points at a missing account." };
    return done(owner.id, owner.name, owner.email, owner.image, args.user);
  }

  const created = await createUserWithIdentity(input);
  return done(created.id, created.name, created.email, created.image, args.user);
}

function done(id: string, name: string | null, email: string | null, image: string | null, user: UserLike) {
  user.floikaId = id;
  user.name = name;
  user.email = email;
  user.image = image;
  return { ok: true as const, userId: id };
}

function socialOf(account: Account, user: UserLike): { provider: Social; salt: string | null } | null {
  if (account.provider === "demo") {
    const [provider, salt] = (user.id ?? "").split(":");
    if (provider !== "google" && provider !== "discord" && provider !== "x") return null;
    if (!salt || !/^[a-f0-9]{16,64}$/.test(salt)) return null;
    return { provider, salt };
  }
  if (account.provider === "twitter" || account.provider === "x") return { provider: "x", salt: null };
  if (account.provider === "google" || account.provider === "discord") return { provider: account.provider, salt: null };
  return null;
}

function profileOf(social: { provider: Social; salt: string | null }, profile: unknown, user: UserLike, account: Account): IdentityInput {
  const raw = (profile ?? {}) as Record<string, unknown>;
  const data = (raw.data && typeof raw.data === "object" ? raw.data : raw) as Record<string, unknown>;
  const provider = social.provider;
  const accountId =
    provider === social.provider && account.provider === "demo"
      ? `demo:${provider}:${social.salt}`
      : account.providerAccountId;
  if (provider === "x") {
    const username = typeof data.username === "string" ? data.username.replace(/^@/, "") : null;
    return {
      provider,
      providerAccountId: accountId,
      handle: username ? `@${username}` : social.salt ? "@floika_demo" : null,
      name: stringOf(data.name) ?? user.name ?? "Demo on X",
      email: stringOf(data.email) ?? user.email ?? null,
      image: stringOf(data.profile_image_url) ?? user.image ?? null,
      accessToken: account.access_token ?? null,
      refreshToken: account.refresh_token ?? null,
      expiresAt: account.expires_at ?? null,
    };
  }
  if (provider === "discord") {
    return {
      provider,
      providerAccountId: accountId,
      handle: stringOf(data.username) ?? stringOf(data.global_name) ?? (social.salt ? "floika_demo" : null),
      name: stringOf(data.global_name) ?? stringOf(data.username) ?? user.name ?? null,
      email: stringOf(data.email) ?? user.email ?? null,
      image: user.image ?? null,
      accessToken: account.access_token ?? null,
      refreshToken: account.refresh_token ?? null,
      expiresAt: account.expires_at ?? null,
    };
  }
  return {
    provider,
    providerAccountId: accountId,
    handle: stringOf(data.email) ?? user.email ?? null,
    name: stringOf(data.name) ?? user.name ?? null,
    email: stringOf(data.email) ?? user.email ?? null,
    image: stringOf(data.picture) ?? user.image ?? null,
    accessToken: account.access_token ?? null,
    refreshToken: account.refresh_token ?? null,
    expiresAt: account.expires_at ?? null,
  };
}

function stringOf(value: unknown) {
  return typeof value === "string" && value.trim() ? value : null;
}

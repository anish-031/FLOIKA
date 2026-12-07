import type { Social } from "@/lib/account-types";
import type { Identity, IdentityInput, User, WalletLink } from "@/lib/store";
import { prisma } from "@/lib/prisma";

function userFrom(row: { id: string; name: string | null; email: string | null; image: string | null; points: number; createdAt: Date }): User {
  return { id: row.id, name: row.name, email: row.email, image: row.image, points: row.points, createdAt: row.createdAt.toISOString() };
}

function identityFrom(row: {
  id: string;
  userId: string;
  provider: string;
  providerAccountId: string;
  handle: string | null;
  name: string | null;
  email: string | null;
  image: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  expiresAt: bigint | null;
  createdAt: Date;
}, strip: boolean): Identity {
  return {
    id: row.id,
    userId: row.userId,
    provider: row.provider as Social,
    providerAccountId: row.providerAccountId,
    handle: row.handle,
    name: row.name,
    email: row.email,
    image: row.image,
    accessToken: strip ? null : row.accessToken,
    refreshToken: strip ? null : row.refreshToken,
    expiresAt: row.expiresAt == null ? null : Number(row.expiresAt),
    createdAt: row.createdAt.toISOString(),
  };
}

export async function prismaGetUser(id: string) {
  const row = await prisma().user.findUnique({ where: { id } });
  return row ? userFrom(row) : null;
}

export async function prismaListIdentities(userId: string) {
  const rows = await prisma().identity.findMany({ where: { userId }, orderBy: { createdAt: "asc" } });
  return rows.map((row) => identityFrom(row, true));
}

export async function prismaGetXIdentity(userId: string) {
  const row = await prisma().identity.findFirst({ where: { userId, provider: "x" } });
  return row ? identityFrom(row, false) : null;
}

export async function prismaFindIdentity(provider: Social, providerAccountId: string) {
  const row = await prisma().identity.findUnique({ where: { provider_providerAccountId: { provider, providerAccountId } } });
  return row ? identityFrom(row, false) : null;
}

export async function prismaCreateUser(user: User, identity: Identity) {
  await prisma().$transaction([
    prisma().user.create({ data: { id: user.id, name: user.name, email: user.email, image: user.image, points: 0, createdAt: new Date(user.createdAt) } }),
    prisma().identity.create({ data: identityData(identity) }),
  ]);
  return user;
}

export async function prismaLinkIdentity(userId: string, identity: Identity, input: IdentityInput) {
  const existing = await prisma().identity.findUnique({ where: { userId_provider: { userId, provider: input.provider } } });
  if (existing) throw new Error(`A ${input.provider} login is already linked. Unlink it first.`);
  await prisma().identity.create({ data: identityData(identity) });
  await prisma().user.update({
    where: { id: userId },
    data: { name: input.name ?? undefined, email: input.email ?? undefined, image: input.image ?? undefined },
  });
}

export async function prismaGetWallet(userId: string): Promise<WalletLink | null> {
  const row = await prisma().wallet.findUnique({ where: { userId } });
  return row ? { address: row.address, userId: row.userId, chainId: row.chainId, linkedAt: row.linkedAt.toISOString() } : null;
}

export async function prismaFindWallet(address: string): Promise<WalletLink | null> {
  const row = await prisma().wallet.findFirst({ where: { address: { equals: address, mode: "insensitive" } } });
  return row ? { address: row.address, userId: row.userId, chainId: row.chainId, linkedAt: row.linkedAt.toISOString() } : null;
}

export async function prismaLinkWallet(userId: string, address: string, chainId: number) {
  await prisma().wallet.upsert({
    where: { userId },
    create: { address, userId, chainId },
    update: { address, chainId },
  });
}

export async function prismaUnlinkWallet(userId: string) {
  await prisma().wallet.deleteMany({ where: { userId } });
}

function identityData(identity: Identity) {
  return {
    id: identity.id,
    userId: identity.userId,
    provider: identity.provider,
    providerAccountId: identity.providerAccountId,
    handle: identity.handle,
    name: identity.name,
    email: identity.email,
    image: identity.image,
    accessToken: identity.accessToken,
    refreshToken: identity.refreshToken,
    expiresAt: identity.expiresAt == null ? null : BigInt(identity.expiresAt),
    createdAt: new Date(identity.createdAt),
  };
}

import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { auth } from "@/lib/auth";
import { authModes } from "@/lib/providers";
import { getUser, getWallet, listIdentities } from "@/lib/store";

export const runtime = "nodejs";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const user = await getUser(session.user.id);
  if (!user) return NextResponse.json({ error: "That account is missing." }, { status: 401 });
  const identities = await listIdentities(user.id);
  const wallet = await getWallet(user.id);
  return NextResponse.json({
    me: {
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      points: user.points,
      identities: identities.map((identity) => ({
        provider: identity.provider,
        handle: identity.handle,
        name: identity.name,
        image: identity.image,
      })),
      wallet: wallet ? { address: wallet.address, chainId: wallet.chainId } : null,
      admin: isAdmin(user, identities),
    },
    modes: authModes(),
  });
}

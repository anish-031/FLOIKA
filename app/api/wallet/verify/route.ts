import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { ROBINHOOD_CHAIN_ID } from "@/lib/chain";
import { requestHost, sameOrigin } from "@/lib/origin";
import { verifyLinkMessage } from "@/lib/siwe";
import { findWallet, linkWallet, takeNonce } from "@/lib/store";
import { parseSiweMessage } from "viem/siwe";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad origin." }, { status: 403 });
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in before linking a wallet." }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { message?: string; signature?: string } | null;
  if (!body?.message || !body.signature) return NextResponse.json({ error: "Missing signature." }, { status: 400 });
  const parsed = parseSiweMessage(body.message);
  if (!parsed.nonce) return NextResponse.json({ error: "The message has no nonce." }, { status: 400 });
  const nonce = await takeNonce(session.user.id, parsed.nonce);
  if (!nonce || nonce.message !== body.message) {
    return NextResponse.json({ error: "That signature request expired. Ask for a new one." }, { status: 400 });
  }
  const verified = await verifyLinkMessage({
    message: body.message,
    signature: body.signature,
    domain: requestHost(req),
    nonce: nonce.nonce,
    expectedAddress: nonce.address,
  });
  if (!verified.ok) return NextResponse.json({ error: verified.error }, { status: 400 });
  const taken = await findWallet(verified.address);
  if (taken && taken.userId !== session.user.id) {
    return NextResponse.json({ error: "That address is already linked to another FLOIKA account." }, { status: 409 });
  }
  if (!taken || taken.userId !== session.user.id) {
    await linkWallet(session.user.id, verified.address, ROBINHOOD_CHAIN_ID);
  }
  return NextResponse.json({ ok: true, address: verified.address, chainId: ROBINHOOD_CHAIN_ID });
}

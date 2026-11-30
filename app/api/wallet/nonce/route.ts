import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { requestHost, requestOrigin, sameOrigin } from "@/lib/origin";
import { buildLinkMessage } from "@/lib/siwe";
import { createNonce } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad origin." }, { status: 403 });
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in before linking a wallet." }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { address?: string } | null;
  if (!body?.address) return NextResponse.json({ error: "Connect a wallet first." }, { status: 400 });
  try {
    const built = buildLinkMessage({
      address: body.address,
      domain: requestHost(req),
      uri: `${requestOrigin(req)}/profile`,
    });
    await createNonce({ userId: session.user.id, address: built.address, nonce: built.nonce, message: built.message });
    return NextResponse.json({ message: built.message });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not prepare the signature." }, { status: 400 });
  }
}

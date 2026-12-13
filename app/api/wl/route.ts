import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getWallet, listIdentities } from "@/lib/store";
import { listQuests } from "@/lib/admin-data";
import { ensureCard, ensureCode, getApplication, getSettings, referralList } from "@/lib/wl";
import { sameOrigin } from "@/lib/origin";

export const runtime = "nodejs";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const userId = session.user.id;
  const [settings, application, identities, wallet, referral] = await Promise.all([
    getSettings(),
    getApplication(userId),
    listIdentities(userId),
    getWallet(userId),
    referralList(userId),
  ]);
  const card = application.status === "draft" ? null : await ensureCard(userId);
  const code = await ensureCode(userId);
  return NextResponse.json({
    settings,
    application,
    x: identities.find((item) => item.provider === "x") ?? null,
    discord: identities.find((item) => item.provider === "discord") ?? null,
    wallet: wallet ? { address: wallet.address, chainId: wallet.chainId } : null,
    referral: { ...referral, code },
    card,
    quests: await listQuests(),
    xLive: process.env.X_API_MODE !== "mock" && !identities.find((item) => item.provider === "x")?.handle?.includes("demo") && Boolean(process.env.X_BEARER_TOKEN || process.env.AUTH_X_ID),
  });
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad origin." }, { status: 403 });
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const jar = await cookies();
  const body = (await req.json().catch(() => null)) as { supportText?: string; whyText?: string } | null;
  const { submitApplication } = await import("@/lib/wl");
  const result = await submitApplication(session.user.id, body ?? {}, jar.get("floika_ref")?.value ?? null);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  revalidatePath("/wl");
  revalidatePath("/profile");
  if (result.card?.code) revalidatePath(`/card/${result.card.code}`);
  return NextResponse.json(result);
}

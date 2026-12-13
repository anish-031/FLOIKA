import { NextResponse } from "next/server";
import { cardByCode } from "@/lib/wl";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const card = await cardByCode(code);
  if (!card) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ status: card.card.status }, { headers: { "cache-control": "no-store" } });
}

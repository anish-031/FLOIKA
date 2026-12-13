import { readFile } from "fs/promises";
import { NextResponse } from "next/server";
import { castFile } from "@/lib/slots";
import { cardByCode } from "@/lib/wl";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const data = await cardByCode(code);
  const file = data ? castFile(data.card.characterId) : null;
  if (!file) return new NextResponse("Not found", { status: 404 });
  const bytes = await readFile(file);
  return new NextResponse(bytes, {
    headers: {
      "content-type": "image/webp",
      "cache-control": "private, max-age=300",
      "x-content-type-options": "nosniff",
    },
  });
}

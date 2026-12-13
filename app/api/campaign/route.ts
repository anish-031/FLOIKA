import { NextResponse } from "next/server";
import { campaignStats } from "@/lib/wl";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await campaignStats(), { headers: { "cache-control": "no-store" } });
}

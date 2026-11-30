import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { raidView } from "@/lib/raid-view";

export const runtime = "nodejs";

export async function GET() {
  const session = await auth();
  const view = await raidView(session?.user?.id || null);
  return NextResponse.json(view);
}

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getApplication } from "@/lib/wl";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const app = await getApplication(session.user.id);
  return NextResponse.json({ status: app.status, note: app.reviewNote }, { headers: { "cache-control": "no-store" } });
}

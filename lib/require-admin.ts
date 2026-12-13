import { notFound, redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { auth } from "@/lib/auth";
import { getUser, listIdentities } from "@/lib/store";

export async function requireAdminPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin?next=/admin");
  const user = await getUser(session.user.id);
  const identities = user ? await listIdentities(user.id) : [];
  if (!user || !isAdmin(user, identities)) notFound();
  return user;
}

export async function requireAdminApi() {
  const session = await auth();
  if (!session?.user?.id) return { error: NextResponse.json({ error: "Sign in first." }, { status: 401 }) };
  const user = await getUser(session.user.id);
  const identities = user ? await listIdentities(user.id) : [];
  if (!user || !isAdmin(user, identities)) return { error: NextResponse.json({ error: "Not an admin." }, { status: 403 }) };
  return { user };
}

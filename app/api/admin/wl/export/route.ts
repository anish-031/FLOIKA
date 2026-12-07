import { isAdmin } from "@/lib/admin";
import { auth } from "@/lib/auth";
import { getUser, listIdentities } from "@/lib/store";
import { applicationsCsv, listApplications } from "@/lib/wl";

export const runtime = "nodejs";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return new Response("Sign in first.", { status: 401 });
  const user = await getUser(session.user.id);
  const identities = user ? await listIdentities(user.id) : [];
  if (!user || !isAdmin(user, identities)) return new Response("This account is not an admin.", { status: 403 });
  const csv = applicationsCsv(await listApplications());
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": "attachment; filename=floika-wl.csv",
    },
  });
}

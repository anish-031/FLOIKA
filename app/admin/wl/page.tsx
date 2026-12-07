import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin";
import { auth } from "@/lib/auth";
import { InnerPage } from "@/components/inner-page";
import { AdminWl } from "@/components/admin-wl";
import { getUser, listIdentities } from "@/lib/store";
import { getSettings, listApplications } from "@/lib/wl";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Whitelist admin", robots: { index: false, follow: false } };

export default async function AdminWlPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin?next=/admin/wl");
  const user = await getUser(session.user.id);
  const identities = user ? await listIdentities(user.id) : [];
  if (!user || !isAdmin(user, identities)) {
    return <InnerPage kicker="Admin" title="This door stays shut." lede="Whitelist review is limited to ADMIN_EMAILS or ADMIN_X_IDS."><p className="text-ink-soft">Sign in with an allow-listed account.</p></InnerPage>;
  }
  const [applications, settings] = await Promise.all([listApplications(), getSettings()]);
  return (
    <InnerPage kicker="Admin" title="Whitelist desk." lede="Export the list, mark a decision, or change the account and post the quests point at.">
      <AdminWl initial={applications} settings={settings} />
    </InnerPage>
  );
}

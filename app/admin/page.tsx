import type { Metadata } from "next";
import { AdminConsole } from "@/components/admin-console";
import { InnerPage } from "@/components/inner-page";
import { listAudit, listQuests } from "@/lib/admin-data";
import { ensureDemoShowcase } from "@/lib/demo-showcase";
import { requireAdminPage } from "@/lib/require-admin";
import { listUsers } from "@/lib/store";
import { campaignStats, getSettings, listApplications } from "@/lib/wl";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminPage() {
  await requireAdminPage();
  await ensureDemoShowcase();
  const [quests, applications, settings, people, audit, campaign] = await Promise.all([
    listQuests(),
    listApplications(),
    getSettings(),
    listUsers(),
    listAudit(),
    campaignStats(),
  ]);
  return (
    <InnerPage kicker="Admin" title="The desk." lede="Campaign, quests, applications, users, and the audit log. Only ADMIN_EMAILS can open this.">
      <AdminConsole initial={{ quests, applications, settings, people, audit, campaign }} />
    </InnerPage>
  );
}

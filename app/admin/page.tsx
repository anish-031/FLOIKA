import type { Metadata } from "next";
import { AdminConsole } from "@/components/admin-console";
import { InnerPage } from "@/components/inner-page";
import { requireAdminPage } from "@/lib/require-admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminPage() {
  await requireAdminPage();
  return (
    <InnerPage kicker="Admin" title="The desk." lede="Campaign, quests, applications, users, and the audit log. Only ADMIN_EMAILS can open this.">
      <AdminConsole />
    </InnerPage>
  );
}

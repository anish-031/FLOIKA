import type { Metadata } from "next";
import { InnerPage } from "@/components/inner-page";
import { AdminRaids } from "@/components/admin-raids";
import { requireAdminPage } from "@/lib/require-admin";
import { listRaids } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin raids", robots: { index: false, follow: false } };

export default async function AdminRaidsPage() {
  await requireAdminPage();
  const raids = await listRaids(true);
  return (
    <InnerPage kicker="Admin" title="Post a raid." lede="The board only shows open tasks. Closing one keeps the points already awarded.">
      <AdminRaids
        initial={raids.map((raid) => ({
          id: raid.id,
          title: raid.title,
          tweetId: raid.tweetId,
          action: raid.action,
          points: raid.points,
          targetHandle: raid.targetHandle,
          targetUserId: raid.targetUserId,
          active: raid.active,
        }))}
      />
    </InnerPage>
  );
}

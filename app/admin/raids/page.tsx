import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin";
import { auth } from "@/lib/auth";
import { InnerPage } from "@/components/inner-page";
import { AdminRaids } from "@/components/admin-raids";
import { getUser, listIdentities, listRaids } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin raids", robots: { index: false, follow: false } };

export default async function AdminRaidsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin?next=/admin/raids");
  const user = await getUser(session.user.id);
  const identities = user ? await listIdentities(user.id) : [];
  if (!user || !isAdmin(user, identities)) {
    return (
      <InnerPage kicker="Admin" title="This door stays shut." lede="Raid posting is limited to accounts listed in ADMIN_EMAILS or ADMIN_X_IDS.">
        <p className="text-ink-soft">Sign in with an allow-listed Google email or X user id, then reload.</p>
      </InnerPage>
    );
  }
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

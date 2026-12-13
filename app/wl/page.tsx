import type { Metadata } from "next";
import { CampaignCard } from "@/components/campaign-card";
import { InnerPage } from "@/components/inner-page";
import { WlWizard } from "@/components/wl-wizard";
import { auth } from "@/lib/auth";
import { campaignStats } from "@/lib/wl";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Whitelist" };

export default async function WlPage() {
  const session = await auth();
  return (
    <InnerPage kicker="Your next adventure" title="Little quests. Big energy." lede="Make connections. Collect XP. Find your people.">
      <CampaignCard initial={await campaignStats()} />
      <div id="apply" className="mt-8">
      {session?.user?.id ? (
        <WlWizard />
      ) : (
        <a href="/signin?next=/wl" className="inline-flex h-11 items-center rounded-full bg-lime px-5 text-sm font-medium">
          Sign in to apply
        </a>
      )}
      </div>
    </InnerPage>
  );
}

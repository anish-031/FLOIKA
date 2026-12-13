import type { Metadata } from "next";
import { InnerPage } from "@/components/inner-page";
import { WlWizard } from "@/components/wl-wizard";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Whitelist" };

export default async function WlPage() {
  const session = await auth();
  return (
    <InnerPage kicker="Your next adventure" title="Little quests. Big energy." lede="Make connections. Collect XP. Find your people.">
      {session?.user?.id ? (
        <WlWizard />
      ) : (
        <a href="/signin?next=/wl" className="inline-flex h-11 items-center rounded-full bg-lime px-5 text-sm font-medium">
          Sign in to apply
        </a>
      )}
    </InnerPage>
  );
}

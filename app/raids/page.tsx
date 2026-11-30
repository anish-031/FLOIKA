import type { Metadata } from "next";
import { InnerPage } from "@/components/inner-page";
import { RaidsClient } from "@/components/raids-client";
import { auth } from "@/lib/auth";
import { raidView } from "@/lib/raid-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Raids" };

export default async function RaidsPage() {
  const session = await auth();
  const view = await raidView(session?.user?.id || null);
  return (
    <InnerPage
      kicker="Raids"
      title="Do the thing. Then prove it."
      lede="An admin posts a task against an X post. You do it with the account you linked, then verify. The server asks X. Points are once per task."
    >
      <RaidsClient initial={view} signedIn={Boolean(session?.user?.id)} />
    </InnerPage>
  );
}

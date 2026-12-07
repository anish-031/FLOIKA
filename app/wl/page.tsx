import type { Metadata } from "next";
import { InnerPage } from "@/components/inner-page";
import { WlWizard } from "@/components/wl-wizard";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Whitelist" };

export default async function WlPage() {
  const session = await auth();
  return (
    <InnerPage kicker="Whitelist" title="Four steps. Then the card." lede="X, Discord, a Robinhood Chain signature, and the quests. Anything the X API cannot prove stays pending review, in those words.">
      {session?.user?.id ? (
        <WlWizard />
      ) : (
        <a href="/signin?next=/wl" className="inline-flex h-12 items-center bg-ink px-6 font-mono text-sm tracking-[0.16em] text-yellow uppercase">
          Sign in to apply
        </a>
      )}
    </InnerPage>
  );
}

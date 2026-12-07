import type { Metadata } from "next";
import { InnerPage } from "@/components/inner-page";
import { ProfileClient } from "@/components/profile-client";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const session = await auth();
  const query = await searchParams;
  if (!session?.user?.id) {
    return (
      <InnerPage
        kicker="Profile"
        title="Your side of the room."
        lede="Sign in with X, Discord, or Google. Demo sign-in is open on this preview, and it stays in this browser."
      >
        <a href="/signin?next=/profile" className="inline-flex h-12 items-center bg-ink px-6 font-mono text-sm tracking-[0.16em] text-yellow uppercase">
          Sign in
        </a>
      </InnerPage>
    );
  }
  return (
    <InnerPage kicker="Profile" title="Your side of the room." lede="Linked logins, the Robinhood Chain address, and the points those raids have paid.">
      <ProfileClient noticeFromServer={query.error || ""} />
    </InnerPage>
  );
}

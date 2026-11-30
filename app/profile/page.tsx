import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { InnerPage } from "@/components/inner-page";
import { ProfileClient } from "@/components/profile-client";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin?next=/profile");
  return (
    <InnerPage kicker="Profile" title="Your side of the room." lede="Linked logins, the Robinhood Chain address, and the points those raids have paid.">
      <ProfileClient />
    </InnerPage>
  );
}

import { redirect } from "next/navigation";
import { requireAdminPage } from "@/lib/require-admin";

export const dynamic = "force-dynamic";

export default async function AdminWlPage() {
  await requireAdminPage();
  redirect("/admin");
}

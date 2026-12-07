import type { Metadata } from "next";
import { SignInPanel } from "@/components/sign-in-panel";
import { InnerPage } from "@/components/inner-page";
import { authModes } from "@/lib/providers";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Sign in" };

const ERRORS: Record<string, string> = {
  AccessDenied: "That login was refused. It may already belong to another FLOIKA account.",
  Configuration: "Auth is missing a key. The list is in SETUP.md.",
  CredentialsSignin: "Demo sign-in was rejected.",
  Verification: "The sign-in link could not be verified.",
};

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const query = await searchParams;
  const error = query.error ? ERRORS[query.error] ?? query.error : undefined;
  return (
    <InnerPage
      kicker="Account"
      title="One account. Three ways in."
      lede="X, Discord, or Google. Any of them signs you in and opens the same profile, where the other two can be linked."
    >
      <SignInPanel modes={authModes()} error={error} next={query.next} />
    </InnerPage>
  );
}

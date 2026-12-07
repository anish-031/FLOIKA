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
      title="Three doors. One room."
      lede="X, Discord, or Google. Each one is a real sign-in and each one opens the same FLOIKA account. The profile is the next room."
    >
      <SignInPanel modes={authModes()} error={error} next={query.next} />
    </InnerPage>
  );
}

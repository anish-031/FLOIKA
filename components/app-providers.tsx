"use client";

import { SessionProvider } from "next-auth/react";
import { WalletShell } from "@/components/wallet-shell";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <div className="grain" aria-hidden />
      <WalletShell>{children}</WalletShell>
    </SessionProvider>
  );
}

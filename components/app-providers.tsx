"use client";

import { RainbowKitProvider, lightTheme } from "@rainbow-me/rainbowkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider } from "next-auth/react";
import { useState } from "react";
import { WagmiProvider } from "wagmi";
import { robinhood } from "@/lib/chain";
import { wagmiConfig, walletConnectReady } from "@/lib/wagmi";
import "@rainbow-me/rainbowkit/styles.css";

const theme = lightTheme({
  accentColor: "#0f2c33",
  accentColorForeground: "#ffe566",
  borderRadius: "small",
  fontStack: "system",
});

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  const wallet = (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        {walletConnectReady ? (
          <RainbowKitProvider theme={theme} initialChain={robinhood}>
            {children}
          </RainbowKitProvider>
        ) : (
          children
        )}
      </QueryClientProvider>
    </WagmiProvider>
  );
  return (
    <SessionProvider>
      <div className="grain" aria-hidden />
      {wallet}
    </SessionProvider>
  );
}

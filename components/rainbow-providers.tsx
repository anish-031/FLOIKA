"use client";

import { getDefaultConfig, RainbowKitProvider, lightTheme, type Wallet } from "@rainbow-me/rainbowkit";
import { injectedWallet, metaMaskWallet, walletConnectWallet } from "@rainbow-me/rainbowkit/wallets";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { WagmiProvider, createConnector, injected } from "wagmi";
import type { EIP1193Provider } from "viem";
import { robinhood } from "@/lib/chain";
import "@rainbow-me/rainbowkit/styles.css";

const theme = lightTheme({
  accentColor: "#0f2c33",
  accentColorForeground: "#ffe566",
  borderRadius: "small",
  fontStack: "system",
});

const ICON =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="#0f2c33"/><path d="M8 24V8h10.2a5.4 5.4 0 0 1 0 10.8H12.4V24H8zm4.4-8.2h5.2a2.2 2.2 0 0 0 0-4.4h-5.2v4.4z" fill="#ffe566"/></svg>`,
  );

function robinhoodWallet(): Wallet {
  return {
    id: "robinhood-wallet",
    name: "Robinhood Wallet",
    iconUrl: ICON,
    iconBackground: "#0f2c33",
    downloadUrls: {
      chrome: "https://robinhood.com/us/en/support/articles/robinhood-wallet/",
      ios: "https://robinhood.com/us/en/support/articles/robinhood-wallet/",
      android: "https://robinhood.com/us/en/support/articles/robinhood-wallet/",
      qrCode: "https://robinhood.com/wallet",
    },
    createConnector: (walletDetails) =>
      createConnector((config) => ({
        ...injected({
          target() {
            if (typeof window === "undefined") return undefined;
            const eth = (window as Window & { ethereum?: EIP1193Provider & { providers?: EIP1193Provider[]; isRobinhood?: boolean }; robinhood?: { ethereum?: EIP1193Provider } }).ethereum;
            const list = eth?.providers ?? (eth ? [eth] : []);
            const provider = list.find((item: EIP1193Provider & { isRobinhood?: boolean }) => item.isRobinhood) ?? (window as Window & { robinhood?: { ethereum?: EIP1193Provider } }).robinhood?.ethereum;
            if (!provider) return undefined;
            return { id: "robinhood", name: "Robinhood Wallet", provider };
          },
        })(config),
        ...walletDetails,
      })),
  };
}

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID?.trim() ?? "";

const rainbowConfig = getDefaultConfig({
  appName: "FLOIKA",
  appDescription: "Link a Robinhood Chain wallet to a FLOIKA account. No transactions.",
  appUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:43123",
  projectId,
  chains: [robinhood],
  ssr: true,
  wallets: [
    {
      groupName: "Recommended",
      wallets: [robinhoodWallet, metaMaskWallet, injectedWallet, walletConnectWallet],
    },
  ],
});

export function RainbowProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  return (
    <WagmiProvider config={rainbowConfig}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider theme={theme} initialChain={robinhood}>
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

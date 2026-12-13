"use client";

import type { EIP1193Provider } from "viem";
import { cookieStorage, createConfig, createStorage, http, injected } from "wagmi";
import { robinhood } from "@/lib/chain";

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID?.trim() ?? "";

export const walletConnectReady = projectId.length >= 16;

function findRobinhoodProvider(): EIP1193Provider | undefined {
  if (typeof window === "undefined") return undefined;
  const eth = (window as Window & { ethereum?: EIP1193Provider & { providers?: EIP1193Provider[]; isRobinhood?: boolean }; robinhood?: { ethereum?: EIP1193Provider } }).ethereum;
  const list = eth?.providers ?? (eth ? [eth] : []);
  const flagged = list.find((provider: EIP1193Provider & { isRobinhood?: boolean }) => provider.isRobinhood);
  return flagged ?? (window as Window & { robinhood?: { ethereum?: EIP1193Provider } }).robinhood?.ethereum;
}

function robinhoodConnector() {
  return injected({
    target() {
      const provider = findRobinhoodProvider();
      if (!provider) return undefined;
      return {
        id: "robinhood",
        name: "Robinhood Wallet",
        provider,
      };
    },
  });
}

export const wagmiConfig = createConfig({
  chains: [robinhood],
  connectors: [
    robinhoodConnector(),
    injected({
      shimDisconnect: true,
      target() {
        if (typeof window === "undefined" || !window.ethereum) return undefined;
        return {
          id: "browserWallet",
          name: "Browser wallet",
          provider: window.ethereum,
        };
      },
    }),
  ],
  transports: {
    [robinhood.id]: http(robinhood.rpcUrls.default.http[0]),
  },
  ssr: true,
  storage: createStorage({ storage: cookieStorage }),
});

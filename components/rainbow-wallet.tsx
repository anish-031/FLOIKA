"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";

function buttonClass(className: string) {
  return `inline-flex h-11 items-center border border-ink/25 px-4 font-mono text-[0.72rem] tracking-[0.14em] uppercase hover:bg-ink hover:text-yellow ${className}`;
}

export function WalletButton({ className = "" }: { className?: string }) {
  return <RainbowWallet className={className} />;
}

function RainbowWallet({ className = "" }: { className?: string }) {
  return (
    <ConnectButton.Custom>
      {({ account, chain, openConnectModal, openChainModal, mounted }) => {
        if (!mounted) return <span className={`inline-block h-11 w-28 border border-ink/15 ${className}`} />;
        if (!account) {
          return (
            <button type="button" className={buttonClass(className)} onClick={openConnectModal}>
              Connect wallet
            </button>
          );
        }
        if (chain?.unsupported) {
          return (
            <button type="button" className={buttonClass(className)} onClick={openChainModal}>
              Switch to Robinhood
            </button>
          );
        }
        return (
          <button type="button" className={buttonClass(className)} onClick={openChainModal}>
            {account.displayName}
          </button>
        );
      }}
    </ConnectButton.Custom>
  );
}

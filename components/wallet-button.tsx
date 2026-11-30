"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useState } from "react";
import { useAccount, useConnect, useDisconnect, useSwitchChain } from "wagmi";
import { robinhood } from "@/lib/chain";
import { walletConnectReady } from "@/lib/wagmi";

function short(address: string) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

export function WalletButton({ className = "" }: { className?: string }) {
  if (walletConnectReady) return <RainbowWallet className={className} />;
  return <InjectedWallet className={className} />;
}

function RainbowWallet({ className }: { className: string }) {
  return (
    <ConnectButton.Custom>
      {({ account, chain, openConnectModal, openChainModal, mounted }) => {
        const ready = mounted;
        if (!ready) return <span className={`inline-block h-11 w-28 border border-ink/15 ${className}`} />;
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

function InjectedWallet({ className }: { className: string }) {
  const { address, isConnected, chainId } = useAccount();
  const { connect, connectors, isPending, error } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain, isPending: switching } = useSwitchChain();
  const [open, setOpen] = useState(false);
  const wrongChain = isConnected && chainId !== robinhood.id;

  if (!isConnected) {
    return (
      <span className="relative">
        <button type="button" className={buttonClass(className)} onClick={() => setOpen((value) => !value)} aria-expanded={open}>
          Connect wallet
        </button>
        {open ? (
          <span className="absolute top-12 right-0 z-[70] w-64 border border-ink/20 bg-paper p-3 text-left shadow-lg">
            <span className="block font-mono text-[0.65rem] tracking-[0.16em] uppercase text-ink-soft">Robinhood Chain · 4663</span>
            <span className="mt-2 block text-sm leading-snug text-ink-soft">
              No WalletConnect id is set, so this preview connects an injected wallet only. Robinhood Wallet works when it is installed in the browser.
            </span>
            <span className="mt-3 flex flex-col gap-2">
              {connectors.map((connector) => (
                <button
                  key={connector.uid}
                  type="button"
                  className="border border-ink/20 px-3 py-2 text-left text-sm hover:bg-yellow"
                  disabled={isPending}
                  onClick={() => {
                    connect({ connector, chainId: robinhood.id });
                    setOpen(false);
                  }}
                >
                  {connector.name}
                </button>
              ))}
            </span>
            {error ? <span className="mt-2 block text-sm text-magma">{error.message}</span> : null}
          </span>
        ) : null}
      </span>
    );
  }

  if (wrongChain) {
    return (
      <button
        type="button"
        className={buttonClass(className)}
        disabled={switching}
        onClick={() => switchChain({ chainId: robinhood.id })}
      >
        Switch to Robinhood
      </button>
    );
  }

  return (
    <button type="button" className={buttonClass(className)} onClick={() => disconnect()}>
      {address ? short(address) : "Wallet"}
    </button>
  );
}

function buttonClass(className: string) {
  return `inline-flex h-11 items-center border border-ink/25 px-4 font-mono text-[0.72rem] tracking-[0.14em] uppercase hover:bg-ink hover:text-yellow ${className}`;
}

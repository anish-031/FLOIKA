"use client";

import { signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { useAccount, useSignMessage, useSwitchChain } from "wagmi";
import { startProvider } from "@/app/signin/actions";
import type { AuthModes, Me, Social } from "@/lib/account-types";
import { robinhood } from "@/lib/chain";
import { WalletButton } from "@/components/wallet-button";

const PROVIDERS: { id: Social; label: string }[] = [
  { id: "x", label: "X" },
  { id: "discord", label: "Discord" },
  { id: "google", label: "Google" },
];

export function ProfileClient() {
  const [me, setMe] = useState<Me | null>(null);
  const [modes, setModes] = useState<AuthModes | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const { address, isConnected, chainId } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const { switchChainAsync } = useSwitchChain();

  async function load() {
    const res = await fetch("/api/me");
    if (res.status === 401) {
      window.location.href = "/signin?next=/profile";
      return;
    }
    const body = await res.json();
    setMe(body.me);
    setModes(body.modes);
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/me")
      .then(async (res) => {
        if (res.status === 401) {
          window.location.href = "/signin?next=/profile";
          return null;
        }
        return res.json();
      })
      .then((body) => {
        if (cancelled || !body) return;
        setMe(body.me);
        setModes(body.modes);
      })
      .catch(() => {
        if (!cancelled) setError("The account could not be loaded.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function unlink(provider: Social) {
    setBusy(provider);
    setError(null);
    const res = await fetch("/api/me/unlink", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ provider }),
    });
    const body = await res.json();
    setBusy(null);
    if (!res.ok) {
      setError(body.error ?? "Could not unlink.");
      return;
    }
    await load();
  }

  async function linkWallet() {
    setBusy("wallet");
    setError(null);
    setNotice(null);
    try {
      if (!address) throw new Error("Connect a wallet first.");
      if (chainId !== robinhood.id) await switchChainAsync({ chainId: robinhood.id });
      const nonce = await fetch("/api/wallet/nonce", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ address }),
      });
      const prepared = await nonce.json();
      if (!nonce.ok) throw new Error(prepared.error ?? "Could not start the signature.");
      const signature = await signMessageAsync({ message: prepared.message });
      const verified = await fetch("/api/wallet/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: prepared.message, signature }),
      });
      const result = await verified.json();
      if (!verified.ok) throw new Error(result.error ?? "The signature was rejected.");
      setNotice("Wallet linked. No transaction was sent.");
      await load();
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "The wallet was not linked.";
      setError(message.includes("User rejected") || message.includes("denied") ? "Signature cancelled. Nothing was sent." : message);
    } finally {
      setBusy(null);
    }
  }

  async function unlinkWallet() {
    setBusy("wallet-off");
    setError(null);
    const res = await fetch("/api/wallet/unlink", { method: "POST" });
    setBusy(null);
    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? "Could not unlink the wallet.");
      return;
    }
    await load();
  }

  if (!me || !modes) {
    return <p className="font-mono text-xs tracking-[0.16em] text-ink-soft uppercase">{error ?? "Loading account"}</p>;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="border border-ink/15 bg-paper/75 p-6 md:p-8">
        <div className="flex items-center gap-4">
          {me.image ? <img src={me.image} alt="" className="h-16 w-16 object-cover" /> : <span className="grid h-16 w-16 place-items-center bg-ink font-display text-2xl text-yellow">F</span>}
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight">{me.name ?? "FLOIKA account"}</h2>
            <p className="font-mono text-xs tracking-[0.14em] text-ink-soft uppercase">{me.points} raid points{me.admin ? " · admin" : ""}</p>
          </div>
        </div>
        {modes.demo ? (
          <p className="mt-5 text-sm leading-relaxed text-ink-soft">
            This browser is on a demo login. Linking another demo provider joins it to this same account. A second browser gets a different account.
          </p>
        ) : null}
        <ul className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
          {PROVIDERS.map((provider) => {
            const linked = me.identities.find((identity) => identity.provider === provider.id);
            const mode = modes[provider.id];
            return (
              <li key={provider.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div>
                  <p className="font-display text-xl font-semibold">{provider.label}</p>
                  <p className="text-sm text-ink-soft">{linked ? linked.handle || linked.name || "Linked" : mode === "off" ? "Not configured" : "Not linked"}</p>
                </div>
                {linked ? (
                  <button
                    type="button"
                    className="font-mono text-[0.68rem] tracking-[0.16em] uppercase disabled:opacity-40"
                    disabled={me.identities.length < 2 || busy === provider.id}
                    onClick={() => unlink(provider.id)}
                  >
                    {me.identities.length < 2 ? "Last login" : busy === provider.id ? "Removing" : "Unlink"}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="border border-ink/25 px-3 py-2 font-mono text-[0.68rem] tracking-[0.16em] uppercase disabled:opacity-40"
                    disabled={mode === "off" || busy !== null}
                    onClick={async () => {
                      setBusy(provider.id);
                      setError(null);
                      try {
                        await startProvider(provider.id, "link");
                      } catch {
                        // The action redirects back to this page. Refresh even if that redirect rejects.
                      }
                      await load();
                      setBusy(null);
                    }}
                  >
                    {busy === provider.id ? "Linking" : mode === "demo" ? "Link demo" : "Link"}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        <button type="button" className="mt-6 font-mono text-[0.72rem] tracking-[0.16em] uppercase" onClick={() => signOut({ callbackUrl: "/" })}>
          Sign out
        </button>
      </section>
      <section className="border border-ink/15 bg-paper/75 p-6 md:p-8">
        <p className="font-mono text-[0.72rem] tracking-[0.18em] text-teal uppercase">Robinhood Chain</p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight">Wallet</h2>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          Chain id 4663. The signature links the address to this account. It does not send a transaction, and the site never asks for a seed phrase.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <WalletButton />
          {isConnected && address ? (
            <button type="button" className="inline-flex h-11 items-center bg-ink px-4 font-mono text-[0.72rem] tracking-[0.14em] text-yellow uppercase disabled:opacity-50" disabled={busy === "wallet"} onClick={linkWallet}>
              {busy === "wallet" ? "Waiting for signature" : "Sign to link"}
            </button>
          ) : null}
        </div>
        {me.wallet ? (
          <div className="mt-5 border border-ink/15 p-4">
            <p className="font-mono text-xs tracking-[0.12em] uppercase">Linked</p>
            <p className="mt-2 break-all font-mono text-sm">{me.wallet.address}</p>
            <a className="mt-2 inline-block text-sm text-teal underline" href={`https://robinhoodchain.blockscout.com/address/${me.wallet.address}`} target="_blank" rel="noreferrer">
              View on Blockscout
            </a>
            <button type="button" className="mt-3 block font-mono text-[0.68rem] tracking-[0.16em] uppercase" onClick={unlinkWallet} disabled={busy === "wallet-off"}>
              Unlink wallet
            </button>
          </div>
        ) : (
          <p className="mt-5 text-sm text-ink-soft">No wallet linked yet.</p>
        )}
        {notice ? <p className="mt-4 text-sm text-teal">{notice}</p> : null}
        {error ? <p className="mt-4 text-sm text-ink">{error}</p> : null}
        {me.admin ? (
          <a href="/admin/raids" className="mt-6 inline-block font-mono text-[0.72rem] tracking-[0.16em] uppercase">
            Admin raids
          </a>
        ) : null}
      </section>
    </div>
  );
}

"use client";

import { signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { useAccount, useSignMessage, useSwitchChain } from "wagmi";
import { startProvider } from "@/app/signin/actions";
import type { AuthModes, Me, Social } from "@/lib/account-types";
import { robinhood } from "@/lib/chain";
import { WalletButton } from "@/components/wallet-button";
import { WlStatusBadge } from "@/components/wl-status-badge";

const PROVIDERS: { id: Social; label: string }[] = [
  { id: "x", label: "X" },
  { id: "discord", label: "Discord" },
  { id: "google", label: "Google" },
];

export function ProfileClient({ noticeFromServer = "" }: { noticeFromServer?: string }) {
  const [me, setMe] = useState<Me | null>(null);
  const [modes, setModes] = useState<AuthModes | null>(null);
  const [error, setError] = useState<string | null>(noticeFromServer || null);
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

  async function connect(provider: Social, intent: "link" | "replace") {
    setBusy(provider);
    setError(null);
    const result = await startProvider(provider, intent);
    if ("url" in result) {
      window.location.assign(result.url);
      return;
    }
    setError(result.error);
    await load();
    setBusy(null);
  }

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
      <section className="sheet rise border border-ink/15 p-6 md:p-8">
        <div className="flex items-center gap-4">
          {me.image ? <img src={me.image} alt="" className="h-16 w-16 object-cover" /> : <span className="grid h-16 w-16 place-items-center bg-ink font-display text-2xl text-yellow">F</span>}
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight">{me.name ?? "FLOIKA account"}</h2>
            <div className="mt-2"><WlStatusBadge initial="draft" href="/api/wl/status" /></div>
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
                <div className="flex flex-wrap gap-2">
                  {linked ? (
                    <>
                      <button type="button" className="border border-ink/25 px-3 py-2 font-mono text-[0.68rem] tracking-[0.14em] uppercase" disabled={busy !== null} onClick={() => connect(provider.id, "link")}>
                        Reconnect
                      </button>
                      <button type="button" className="border border-ink/25 px-3 py-2 font-mono text-[0.68rem] tracking-[0.14em] uppercase" disabled={busy !== null} onClick={() => connect(provider.id, "replace")}>
                        Change
                      </button>
                      <button type="button" className="font-mono text-[0.68rem] tracking-[0.14em] uppercase disabled:opacity-40" disabled={me.identities.length < 2 || busy === provider.id} title={me.identities.length < 2 ? "The last sign-in stays on the account." : "Disconnect"} onClick={() => unlink(provider.id)}>
                        Disconnect
                      </button>
                    </>
                  ) : (
                    <button type="button" className="border border-ink/25 px-3 py-2 font-mono text-[0.68rem] tracking-[0.14em] uppercase disabled:opacity-40" disabled={mode === "off" || busy !== null} onClick={() => connect(provider.id, "link")}>
                      {mode === "demo" ? "Connect demo" : "Connect"}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <button type="button" className="mt-6 font-mono text-[0.72rem] tracking-[0.16em] uppercase" onClick={() => signOut({ callbackUrl: "/" })}>
          Sign out
        </button>
      </section>
      <section className="sheet rise border border-ink/15 p-6 md:p-8">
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
            <div className="mt-3 flex flex-wrap gap-3">
              <button type="button" className="font-mono text-[0.68rem] tracking-[0.16em] uppercase" onClick={linkWallet} disabled={busy === "wallet" || !isConnected}>
                Reconnect
              </button>
              <button type="button" className="font-mono text-[0.68rem] tracking-[0.16em] uppercase" onClick={unlinkWallet} disabled={busy === "wallet-off"}>
                Change / Disconnect
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-5 text-sm text-ink-soft">No wallet linked yet.</p>
        )}
        <p className="mt-3 text-sm text-ink-soft">Disconnect, then sign a new address if you want to change wallets. Reconnect signs the same address again. Neither one sends a transaction.</p>
        {notice ? <p className="mt-4 text-sm text-teal">{notice}</p> : null}
        {error ? <p className="mt-4 text-sm text-ink">{error}</p> : null}
        <ReferralPanel />
        {me.admin ? (
          <p className="mt-6 flex gap-4 font-mono text-[0.72rem] tracking-[0.16em] uppercase">
            <a href="/admin/wl">Whitelist admin</a>
            <a href="/admin/raids">Raids</a>
          </p>
        ) : null}
      </section>
    </div>
  );
}

export function ReferralPanel() {
  const [data, setData] = useState<{ code: string; count: number; list: { name: string; countedAt: string }[] } | null>(null);
  useEffect(() => {
    fetch("/api/wl")
      .then((res) => (res.ok ? res.json() : null))
      .then((body) => {
        if (body?.referral) setData(body.referral);
      })
      .catch(() => undefined);
  }, []);
  if (!data) return null;
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const link = `${origin}/wl?ref=${data.code}`;
  return (
    <section id="referrals" className="mt-8 rounded-2xl border border-[#ececec] bg-white p-5">
      <p className="text-xs font-semibold tracking-[0.16em] text-[#8a8a8a] uppercase">Referrals</p>
      <p className="mt-2 text-4xl font-bold">{data.count}</p>
      <p className="mt-2 text-sm text-[#8a8a8a]">Only a submitted whitelist application counts. You cannot refer yourself, and each account counts once.</p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input readOnly value={link} aria-label="Referral link" onFocus={(event) => event.currentTarget.select()} className="h-11 flex-1 rounded-lg border border-black/10 px-3 font-mono text-xs" />
        <button type="button" className="h-11 rounded-full bg-lime px-4 text-sm font-medium" onClick={() => void navigator.clipboard.writeText(link)}>Copy link</button>
      </div>
      <ul className="mt-4 text-sm">
        {data.list.length === 0 ? <li className="text-[#8a8a8a]">No completed referrals yet.</li> : null}
        {data.list.map((row) => (
          <li key={row.countedAt + row.name} className="border-t border-black/5 py-2">{row.name}</li>
        ))}
      </ul>
    </section>
  );
}

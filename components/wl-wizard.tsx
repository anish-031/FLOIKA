"use client";

import { useEffect, useState } from "react";
import { useAccount, useSignMessage, useSwitchChain } from "wagmi";
import { startProvider } from "@/app/signin/actions";
import type { Application, MemberCard, WlSettings } from "@/lib/wl";
import { robinhood } from "@/lib/chain";
import { WalletButton } from "@/components/wallet-button";

type Identity = { handle: string | null; name: string | null; image: string | null };
type View = {
  settings: WlSettings;
  application: Application;
  x: Identity | null;
  discord: Identity | null;
  wallet: { address: string } | null;
  referral: { code: string; count: number; list: { name: string }[] };
  card: MemberCard | null;
};

const STEPS = ["X", "Discord", "Wallet", "Quests"];

export function WlWizard() {
  const [view, setView] = useState<View | null>(null);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [detail, setDetail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [reply, setReply] = useState("");
  const [support, setSupport] = useState("");
  const [why, setWhy] = useState("");
  const [boost, setBoost] = useState("");
  const { address, isConnected, chainId } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const { switchChainAsync } = useSwitchChain();

  async function load() {
    const res = await fetch("/api/wl");
    if (res.status === 401) {
      window.location.href = "/signin?next=/wl";
      return;
    }
    const body = await res.json();
    setView(body);
    setReply(body.application?.replyUrl || "");
    setSupport(body.application?.supportText || "");
    setWhy(body.application?.whyText || "");
    setBoost(body.application?.boostUrl || "");
    if (body.application?.status && body.application.status !== "draft") setStep(4);
  }

  useEffect(() => {
    load().catch(() => setError("The application could not be loaded."));
  }, []);

  async function quest(action: string, mode: "verify" | "attest") {
    setBusy(true);
    setError(null);
    setDetail(null);
    const res = await fetch("/api/wl/quest", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action, mode, replyUrl: reply }),
    });
    const body = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(body.error || "Could not update that quest.");
      return;
    }
    setDetail(body.detail || "Saved.");
    await load();
  }

  async function connectSocial(provider: "x" | "discord") {
    setBusy(true);
    setError(null);
    try {
      await startProvider(provider, "link", "/wl");
    } catch {
      // The action redirects back to this page. Refresh either way.
    }
    await load();
    setBusy(false);
  }

  async function linkWallet() {
    setBusy(true);
    setError(null);
    try {
      if (!address) throw new Error("Connect a wallet first.");
      if (chainId !== robinhood.id) await switchChainAsync({ chainId: robinhood.id });
      const nonce = await fetch("/api/wallet/nonce", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ address }) });
      const prepared = await nonce.json();
      if (!nonce.ok) throw new Error(prepared.error || "Could not start the signature.");
      const signature = await signMessageAsync({ message: prepared.message });
      const verified = await fetch("/api/wallet/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: prepared.message, signature }) });
      const result = await verified.json();
      if (!verified.ok) throw new Error(result.error || "The signature was rejected.");
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The wallet was not linked.");
    } finally {
      setBusy(false);
    }
  }

  async function submit() {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/wl", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ supportText: support, whyText: why }) });
    const body = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(body.error || "Could not submit.");
      return;
    }
    await load();
    setStep(4);
  }

  if (!view) return <p className="font-mono text-xs tracking-[0.16em] uppercase text-ink-soft">{error || "Loading application"}</p>;
  const done = view.application.status !== "draft";
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const cardLink = `${origin}/card/${view.referral.code}`;
  const refLink = `${origin}/wl?ref=${view.referral.code}`;
  const tweet = encodeURIComponent(`I'm in line for @FLOIKA.\n\nMember card: ${cardLink}\nJoin with me: ${refLink}`);
  const intent = `https://twitter.com/intent/tweet?text=${tweet}`;

  return (
    <div>
      <div className="mb-3 h-1 bg-ink/10" aria-hidden>
        <div className="h-full bg-ink transition-all" style={{ width: `${((Math.min(step, 3) + 1) / 4) * 100}%` }} />
      </div>
      <ol className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {STEPS.map((label, index) => (
          <li key={label}>
            <button type="button" onClick={() => setStep(index)} className={`w-full border px-3 py-3 text-left transition hover:-translate-y-0.5 ${step === index ? "border-ink bg-ink text-yellow" : "border-ink/15 bg-paper/80"}`}>
              <span className="block font-mono text-[0.65rem] tracking-[0.16em] uppercase">{String(index + 1).padStart(2, "0")}</span>
              <span className="mt-1 block font-display text-xl font-bold md:text-2xl">{label}</span>
            </button>
          </li>
        ))}
      </ol>
      <div key={step} className="rise sheet mt-6 border border-ink/15 p-5 md:p-8">
        {step === 0 ? (
          <StepBody title="Connect X" done={Boolean(view.x)} doneLabel={view.x ? `${view.x.handle || view.x.name || "X"} connected` : ""}>
            {view.x ? null : (
              <button type="button" className="bg-ink px-4 py-3 font-mono text-xs tracking-[0.14em] text-yellow uppercase disabled:opacity-50" disabled={busy} onClick={() => connectSocial("x")}>
                {busy ? "Connecting" : "Connect X"}
              </button>
            )}
          </StepBody>
        ) : null}
        {step === 1 ? (
          <StepBody title="Connect Discord" done={Boolean(view.discord)} doneLabel={view.discord ? `${view.discord.handle || view.discord.name || "Discord"} connected` : ""}>
            {view.discord ? null : (
              <button type="button" className="bg-ink px-4 py-3 font-mono text-xs tracking-[0.14em] text-yellow uppercase disabled:opacity-50" disabled={busy} onClick={() => connectSocial("discord")}>
                {busy ? "Connecting" : "Connect Discord"}
              </button>
            )}
          </StepBody>
        ) : null}
        {step === 2 ? (
          <StepBody title="Robinhood Chain wallet" done={Boolean(view.wallet)} doneLabel={view.wallet ? `${view.wallet.address.slice(0, 6)}…${view.wallet.address.slice(-4)} connected` : ""}>
            <p className="text-sm text-ink-soft">Signature only. Chain id 4663. You can reconnect or change it from the profile. No transaction is sent.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <WalletButton />
              {isConnected ? (
                <button type="button" className="bg-ink px-4 py-3 font-mono text-xs tracking-[0.14em] text-yellow uppercase" disabled={busy} onClick={linkWallet}>
                  {view.wallet ? "Reconnect" : "Sign to connect"}
                </button>
              ) : null}
              {view.wallet ? (
                <button type="button" className="border border-ink/25 px-4 py-3 font-mono text-xs tracking-[0.14em] uppercase" onClick={async () => { await fetch("/api/wallet/unlink", { method: "POST" }); await load(); }}>
                  Change
                </button>
              ) : null}
            </div>
          </StepBody>
        ) : null}
        {step === 3 ? (
          <div>
            <h2 className="font-display text-3xl font-bold">Quests</h2>
            <p className="mt-2 text-sm text-ink-soft">
              Target @{view.settings.targetHandle}. {view.settings.tweetUrl ? <a className="underline" href={view.settings.tweetUrl}>The post</a> : "No post URL yet."} Checks that can reach the X API are marked verified. Everything else is pending review, and it says so.
            </p>
            <ul className="mt-5 flex flex-col gap-4">
              <QuestRow label={`Follow @${view.settings.targetHandle}`} state={view.application.followState} source={view.application.followSource} onVerify={() => quest("follow", "verify")} onAttest={() => quest("follow", "attest")} busy={busy} />
              <QuestRow label="Like the post" state={view.application.likeState} source={view.application.likeSource} onVerify={() => quest("like", "verify")} onAttest={() => quest("like", "attest")} busy={busy} />
              <QuestRow label="Repost the post" state={view.application.repostState} source={view.application.repostSource} onVerify={() => quest("repost", "verify")} onAttest={() => quest("repost", "attest")} busy={busy} />
              <li className="border border-ink/15 p-4">
                <p className="font-display text-xl font-semibold">Reply, then paste the link</p>
                <p className="mt-1 text-sm text-ink-soft">The link must look like https://x.com/you/status/123 and use your connected handle. X confirms it when the API allows.</p>
                <input className="mt-3 h-11 w-full border border-ink/20 bg-yellow/30 px-3 font-mono text-sm" value={reply} onChange={(event) => setReply(event.target.value)} placeholder="https://x.com/you/status/123" />
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" className="bg-ink px-3 py-2 font-mono text-[0.68rem] tracking-[0.14em] text-yellow uppercase" disabled={busy} onClick={() => quest("reply", "verify")}>Check reply</button>
                  <button type="button" className="border border-ink/25 px-3 py-2 font-mono text-[0.68rem] tracking-[0.14em] uppercase" disabled={busy} onClick={() => quest("reply", "attest")}>Submit for review</button>
                  <Mark state={view.application.replyState} source={view.application.replySource} />
                </div>
              </li>
              <li className="border border-ink/15 p-4">
                <label className="flex items-start gap-3 text-sm">
                  <input type="checkbox" className="mt-1" checked={view.application.notifications} onChange={() => quest("notifications", "attest")} />
                  <span>I turned on notifications for @{view.settings.targetHandle}. This cannot be checked. It stays self-confirmed.</span>
                </label>
              </li>
            </ul>
            <label className="mt-5 block text-sm">How can you support the project?
              <textarea className="mt-2 h-24 w-full border border-ink/20 bg-yellow/30 p-3" value={support} onChange={(event) => setSupport(event.target.value)} maxLength={600} />
            </label>
            <label className="mt-4 block text-sm">Why should we give you WL?
              <textarea className="mt-2 h-24 w-full border border-ink/20 bg-yellow/30 p-3" value={why} onChange={(event) => setWhy(event.target.value)} maxLength={600} />
            </label>
            <button type="button" className="mt-5 h-12 bg-ink px-6 font-mono text-sm tracking-[0.14em] text-yellow uppercase disabled:opacity-50" disabled={busy || done} onClick={submit}>
              {done ? "Submitted" : "Submit application"}
            </button>
          </div>
        ) : null}
        {step === 4 && done ? (
          <div>
            <p className="font-mono text-[0.72rem] tracking-[0.16em] uppercase text-teal">Application {view.application.status}</p>
            <h2 className="mt-2 font-display text-4xl font-bold">Boost your chance.</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft">The post is prefilled with your member card and your referral link. Posting it is optional. A referral counts only after that person submits their own application.</p>
            <a href={intent} target="_blank" rel="noreferrer" className="mt-5 inline-flex h-12 items-center bg-ink px-5 font-mono text-xs tracking-[0.14em] text-yellow uppercase">Post on X</a>
            <p className="mt-4 break-all font-mono text-xs">Card {cardLink}</p>
            <p className="mt-1 break-all font-mono text-xs">Referral {refLink}</p>
            <label className="mt-4 block text-sm">Optional: paste the link to the post you made
              <input className="mt-2 h-11 w-full border border-ink/20 bg-yellow/30 px-3 font-mono text-sm" value={boost} onChange={(event) => setBoost(event.target.value)} />
            </label>
            <button type="button" className="mt-3 border border-ink/25 px-4 py-2 font-mono text-[0.68rem] tracking-[0.14em] uppercase" onClick={async () => {
              const res = await fetch("/api/wl/boost", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url: boost }) });
              const body = await res.json();
              setError(res.ok ? null : body.error);
              setDetail(res.ok ? "Post link saved." : null);
            }}>Save post link</button>
            {view.card ? <a className="mt-4 block text-sm underline" href={`/card/${view.card.code}`}>Open your member card</a> : null}
          </div>
        ) : null}
        {error ? <p className="mt-4 text-sm">{error}</p> : null}
        {detail ? <p className="mt-4 text-sm text-teal">{detail}</p> : null}
        <div className="mt-6 flex justify-between">
          <button type="button" className="font-mono text-xs tracking-[0.14em] uppercase disabled:opacity-30" disabled={step === 0} onClick={() => setStep((value) => Math.max(0, value - 1))}>Back</button>
          {step < 3 ? <button type="button" className="font-mono text-xs tracking-[0.14em] uppercase" onClick={() => setStep((value) => value + 1)}>Next</button> : null}
        </div>
      </div>
    </div>
  );
}

function StepBody({ title, done, doneLabel, children }: { title: string; done: boolean; doneLabel: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-display text-3xl font-bold">{title}</h2>
      {done ? <p className="mt-3 font-mono text-sm tracking-[0.12em] uppercase text-teal">✓ {doneLabel}</p> : null}
      <div className="mt-4">{children}</div>
    </div>
  );
}

function QuestRow({ label, state, source, onVerify, onAttest, busy }: { label: string; state: string; source: string | null; onVerify: () => void; onAttest: () => void; busy: boolean }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 border border-ink/15 p-4">
      <div>
        <p className="font-display text-xl font-semibold">{label}</p>
        <Mark state={state} source={source} />
      </div>
      <div className="flex gap-2">
        <button type="button" className="bg-ink px-3 py-2 font-mono text-[0.68rem] tracking-[0.14em] text-yellow uppercase" disabled={busy} onClick={onVerify}>Check on X</button>
        <button type="button" className="border border-ink/25 px-3 py-2 font-mono text-[0.68rem] tracking-[0.14em] uppercase" disabled={busy} onClick={onAttest}>I did this</button>
      </div>
    </li>
  );
}

function Mark({ state, source }: { state: string; source: string | null }) {
  if (state === "verified") return <p className="text-sm text-teal">Verified on X</p>;
  if (state === "pending") return <p className="text-sm text-ink-soft">{source === "attest" ? "Pending review · self-attested, not checked on X" : "Pending review"}</p>;
  return <p className="text-sm text-ink-soft">Not done</p>;
}

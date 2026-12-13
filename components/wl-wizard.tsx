"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Bell, Heart, Lock, MessageCircle, Repeat2, Star, UserPlus, Wallet } from "lucide-react";
import { useAccount, useSignMessage, useSwitchChain } from "wagmi";
import { startProvider } from "@/app/signin/actions";
import { WalletButton } from "@/components/wallet-button";
import { WlStatusBadge } from "@/components/wl-status-badge";
import { robinhood } from "@/lib/chain";
import type { Application, MemberCard, WlSettings } from "@/lib/wl";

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
type Filter = "all" | "required" | "social";

export function WlWizard() {
  const [view, setView] = useState<View | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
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
    const res = await fetch("/api/wl", { cache: "no-store" });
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
  }

  useEffect(() => {
    load().catch(() => setError("The application could not be loaded."));
  }, []);

  async function quest(action: string, mode: "verify" | "attest") {
    setBusy(true);
    setError(null);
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
    window.dispatchEvent(new Event("floika-campaign"));
  }

  async function connectSocial(provider: "x" | "discord", intent: "link" | "replace") {
    setBusy(true);
    setError(null);
    const result = await startProvider(provider, intent, "/wl");
    if ("url" in result) {
      window.location.assign(result.url);
      return;
    }
    setError(result.error);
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
    window.dispatchEvent(new Event("floika-campaign"));
  }

  if (!view) {
    return <p className="text-sm text-[#8a8a8a]" aria-busy={!error}>{error || "Loading quests"}</p>;
  }

  const app = view.application;
  const done = app.status !== "draft";
  const xLocked = !view.x;
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const cardLink = `${origin}/card/${view.referral.code}`;
  const refLink = `${origin}/wl?ref=${view.referral.code}`;
  const tweetText = `I'm in line for @${view.settings.targetHandle}.\n\nMember card: ${cardLink}\nJoin with me: ${refLink}`;

  const cards = [
    { id: "wallet", group: "required" as const, title: "Connect your wallet", body: view.wallet ? shortAddress(view.wallet.address) : "Link and verify your wallet.", xp: 100, tile: "bg-[#e7f6d8]", icon: <Wallet className="h-4 w-4" />, tag: view.wallet ? "Done" : "Required", locked: false },
    { id: "x", group: "required" as const, title: "Connect X", body: view.x ? view.x.handle || view.x.name || "Connected" : "The account the quests check.", xp: 150, tile: "bg-[#f8d7dc]", icon: <span className="text-sm font-bold">X</span>, tag: view.x ? "Done" : "Required", locked: false },
    { id: "discord", group: "social" as const, title: "Join the Discord", body: view.discord ? view.discord.handle || view.discord.name || "Connected" : "Join the FLOIKA Discord.", xp: 150, tile: "bg-[#e6dff6]", icon: <MessageCircle className="h-4 w-4" />, tag: view.discord ? "Done" : "Required", locked: false },
    { id: "follow", group: "social" as const, title: `Follow @${view.settings.targetHandle}`, body: "Follow FLOIKA on X.", xp: 150, tile: "bg-[#f8d7dc]", icon: <UserPlus className="h-4 w-4" />, tag: questTag(app.followState, xLocked), locked: xLocked },
    { id: "like", group: "social" as const, title: "Like the post", body: "Like the campaign post.", xp: 100, tile: "bg-[#f8d7dc]", icon: <Heart className="h-4 w-4" />, tag: questTag(app.likeState, xLocked), locked: xLocked },
    { id: "repost", group: "social" as const, title: "Repost the post", body: "Repost it from your account.", xp: 100, tile: "bg-[#f8d7dc]", icon: <Repeat2 className="h-4 w-4" />, tag: questTag(app.repostState, xLocked), locked: xLocked },
    { id: "reply", group: "social" as const, title: "Reply, then paste the link", body: "The link must be your connected handle.", xp: 150, tile: "bg-[#f8d7dc]", icon: <MessageCircle className="h-4 w-4" />, tag: questTag(app.replyState, xLocked), locked: xLocked },
    { id: "notes", group: "social" as const, title: "Turn on notifications", body: "Self-confirmed. X cannot check this.", xp: 50, tile: "bg-[#f8efc8]", icon: <Bell className="h-4 w-4" />, tag: app.notifications ? "Done" : xLocked ? "Locked" : "Optional", locked: xLocked },
    { id: "friend", group: "social" as const, title: "Bring a friend", body: "Invite someone with your link.", xp: 200, tile: "bg-[#f8efc8]", icon: <UserPlus className="h-4 w-4" />, tag: "Optional", locked: false },
  ].filter((card) => {
    if (filter === "all") return true;
    if (filter === "required") return ["wallet", "x", "discord", "follow", "like", "repost", "reply"].includes(card.id);
    return card.group === "social";
  });

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Quest filters">
        {(["all", "required", "social"] as const).map((item) => (
          <button key={item} type="button" role="tab" aria-selected={filter === item} onClick={() => setFilter(item)} className={`h-9 rounded-full px-4 text-sm ${filter === item ? "bg-lime font-medium" : "border border-black/10 bg-white text-[#444]"}`}>
            {item === "all" ? "All quests" : item === "required" ? "Required" : "Social quests"}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <article key={card.id} className="lift flex min-h-[230px] flex-col rounded-2xl border border-[#ececec] bg-white p-5 shadow-[0_10px_30px_rgba(20,20,20,0.04)]">
            <div className="flex items-start justify-between">
              <span className={`grid h-11 w-11 place-items-center rounded-xl ${card.tile}`}>{card.icon}</span>
              <span className={`rounded-full px-2.5 py-1 text-xs ${card.tag === "Required" || card.tag === "Done" ? "bg-[#e7f6c8]" : "text-[#8a8a8a]"}`}>{card.tag}</span>
            </div>
            <h2 className="mt-5 text-lg font-semibold">{card.title}</h2>
            <p className="mt-1 text-sm text-[#8a8a8a]">{card.body}</p>
            <div className="mt-auto flex items-center justify-between gap-2 pt-5">
              <span className="inline-flex items-center gap-1 text-sm text-[#8a8a8a]"><Star className="h-3.5 w-3.5" /> +{card.xp} XP</span>
              <CardAction card={card.id} locked={card.locked} busy={busy} view={view} isConnected={isConnected} onConnectX={() => connectSocial("x", "link")} onChangeX={() => connectSocial("x", "replace")} onConnectDiscord={() => connectSocial("discord", "link")} onChangeDiscord={() => connectSocial("discord", "replace")} onLinkWallet={linkWallet} onQuest={quest} />
            </div>
            {card.id === "reply" && !card.locked ? (
              <label className="mt-3 block text-xs text-[#8a8a8a]" htmlFor="reply-url">
                Reply link
                <input id="reply-url" value={reply} onChange={(event) => setReply(event.target.value)} placeholder="https://x.com/you/status/123" className="mt-1 h-10 w-full rounded-lg border border-black/10 px-3 text-sm text-ink" />
              </label>
            ) : null}
          </article>
        ))}
      </div>
      <fieldset className="mt-6 rounded-2xl border border-dashed border-black/15 p-4">
        <legend className="px-2 text-xs font-semibold tracking-[0.14em] text-[#8a8a8a] uppercase">Optional</legend>
        <label className="block text-sm" htmlFor="wl-support">How can you support the project?
          <textarea id="wl-support" value={support} onChange={(event) => setSupport(event.target.value)} maxLength={600} className="mt-2 h-24 w-full rounded-xl border border-black/10 p-3" />
        </label>
        <label className="mt-3 block text-sm" htmlFor="wl-why">Why should we give you WL?
          <textarea id="wl-why" value={why} onChange={(event) => setWhy(event.target.value)} maxLength={600} className="mt-2 h-24 w-full rounded-xl border border-black/10 p-3" />
        </label>
      </fieldset>
      <button type="button" disabled={busy || done} onClick={submit} className="mt-4 h-11 rounded-full bg-lime px-5 text-sm font-medium disabled:opacity-50">{done ? "Submitted" : "Submit application"}</button>
      {error ? <p className="mt-3 text-sm" role="alert">{error}</p> : null}
      {detail ? <p className="mt-3 text-sm text-[#3c8f2e]">{detail}</p> : null}
      {done ? (
        <section className="mt-8 rounded-2xl border border-[#ececec] bg-white p-5">
          <WlStatusBadge initial={app.status} href="/api/wl/status" />
          <h2 className="mt-3 text-2xl font-bold">Boost your chance.</h2>
          <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-[#f6f6f4] p-4 text-sm">{tweetText}</pre>
          <a className="mt-3 inline-flex h-11 items-center rounded-full bg-lime px-5 text-sm font-medium" href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}`} target="_blank" rel="noreferrer">Post on X</a>
        </section>
      ) : null}
    </div>
  );
}

function questTag(state: string, locked: boolean) {
  if (locked) return "Locked";
  if (state === "verified" || state === "pending") return "Done";
  return "Required";
}

function shortAddress(address: string) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

function CardAction({
  card, locked, busy, view, isConnected, onConnectX, onChangeX, onConnectDiscord, onChangeDiscord, onLinkWallet, onQuest,
}: {
  card: string;
  locked: boolean;
  busy: boolean;
  view: View;
  isConnected: boolean;
  onConnectX: () => void;
  onChangeX: () => void;
  onConnectDiscord: () => void;
  onChangeDiscord: () => void;
  onLinkWallet: () => void;
  onQuest: (action: string, mode: "verify" | "attest") => void;
}) {
  if (locked) {
    return <span className="inline-flex h-9 items-center gap-1 rounded-full bg-[#f3f3f3] px-3 text-sm text-[#9a9a9a]"><Lock className="h-3.5 w-3.5" /> Locked</span>;
  }
  if (card === "x") {
    return view.x ? <Mini onClick={onChangeX} label="Change" /> : <Mini onClick={onConnectX} label="Connect" arrow busy={busy} />;
  }
  if (card === "discord") {
    return view.discord ? <Mini onClick={onChangeDiscord} label="Change" /> : <Mini onClick={onConnectDiscord} label="Connect Discord" arrow busy={busy} />;
  }
  if (card === "wallet") {
    return (
      <span className="flex items-center gap-2">
        <WalletButton />
        {isConnected ? <Mini onClick={onLinkWallet} label={view.wallet ? "Reconnect" : "Sign"} busy={busy} /> : null}
      </span>
    );
  }
  if (card === "notes") {
    return <Mini onClick={() => onQuest("notifications", "attest")} label={view.application.notifications ? "Done" : "I did this"} busy={busy} />;
  }
  if (card === "friend") {
    return <a className="inline-flex h-9 items-center gap-1 rounded-full border border-black/10 px-3 text-sm" href="#referrals">Invite <ArrowUpRight className="h-3.5 w-3.5" /></a>;
  }
  const state = card === "follow" ? view.application.followState : card === "like" ? view.application.likeState : card === "repost" ? view.application.repostState : view.application.replyState;
  if (state === "verified" || state === "pending") return <span className="text-xs text-[#3c8f2e]">{state === "verified" ? "Verified on X" : "Pending review"}</span>;
  return <Mini onClick={() => onQuest(card, "attest")} label="I did this" busy={busy} />;
}

function Mini({ onClick, label, busy, arrow }: { onClick: () => void; label: string; busy?: boolean; arrow?: boolean }) {
  return (
    <button type="button" disabled={busy} onClick={onClick} className="inline-flex h-9 items-center gap-1 rounded-full border border-black/10 bg-white px-3 text-sm disabled:opacity-50">
      {label}
      {arrow ? <ArrowUpRight className="h-3.5 w-3.5" /> : null}
    </button>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InnerPage } from "@/components/inner-page";
import { ProofStamp } from "@/components/marks";
import { WlStatusBadge } from "@/components/wl-status-badge";
import { cardByCode } from "@/lib/wl";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  const card = await cardByCode(code);
  return { title: card?.x?.handle ? `${card.x.handle} · FLOIKA card` : "FLOIKA member card" };
}

export default async function CardPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const data = await cardByCode(code);
  if (!data) notFound();
  const quests = [
    ["Follow", data.quests.follow],
    ["Like", data.quests.like],
    ["Repost", data.quests.repost],
    ["Reply", data.quests.reply],
    ["Notifications", data.quests.notifications ? "self-confirmed" : "open"],
  ] as const;
  return (
    <InnerPage kicker="Member card" title={data.x?.handle || data.x?.name || data.user.name || "FLOIKA member"} lede={data.card.socialNote}>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,380px)_1fr]">
        <article className={`lift rounded-[28px] p-3 ${data.card.tier === "legendary" ? "bg-[#f8efc8]" : data.card.tier === "rare" ? "bg-[#f8d7dc]" : data.card.tier === "uncommon" ? "bg-[#e6dff6]" : "bg-[#e7f6d8]"}`}>
          <div className="rounded-[22px] bg-white p-4">
            <div className="flex justify-between text-[0.65rem] font-semibold tracking-[0.16em] uppercase text-[#8a8a8a]">
              <span>FLOIKA</span>
              <span>{data.card.tier}</span>
            </div>
            <div className="relative mt-3 flex h-80 items-end justify-center rounded-2xl bg-[#f6f6f4]">
              {data.character?.src ? <img src={data.character.src} alt={data.character.label} className="h-full w-auto object-contain object-bottom" /> : null}
            </div>
            <h2 className="mt-4 text-3xl font-bold">{data.character?.label || data.card.characterId}</h2>
            <p className="text-sm text-[#8a8a8a]">{data.x?.handle || data.user.name || "FLOIKA member"}</p>
          </div>
        </article>
        <div className="sheet border border-ink/15 p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-mono text-[0.72rem] tracking-[0.16em] uppercase">Score {data.card.total}/100</p>
              <WlStatusBadge initial={data.card.status} href={`/api/card/${code}/status`} />
            </div>
            <ProofStamp />
          </div>
          <dl className="mt-4 grid gap-3 text-sm">
            <div><dt className="text-ink-soft">X</dt><dd>{data.x ? data.x.handle || data.x.name || "Connected" : "Not connected"}</dd></div>
            <div><dt className="text-ink-soft">Discord</dt><dd>{data.discord?.handle || data.discord?.name || "Not connected"}</dd></div>
            <div><dt className="text-ink-soft">Wallet</dt><dd className="font-mono">{data.wallet || "Not connected"}</dd></div>
            <div><dt className="text-ink-soft">Referrals</dt><dd>{data.referralCount}</dd></div>
          </dl>
          <ul className="mt-4 flex flex-wrap gap-2">
            {quests.map(([label, state]) => (
              <li key={label} className="border border-ink/15 px-2 py-1 font-mono text-[0.68rem] tracking-[0.12em] uppercase">{label} · {state}</li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-ink-soft">{data.card.chainNote}</p>
          <p className="mt-2 text-sm text-ink-soft">Chain {data.card.chainScore}/40 · Social {data.card.socialScore}/60 · source {data.card.socialSource}{data.card.rawSorsa != null ? ` · Sorsa raw ${data.card.rawSorsa}` : ""}</p>
          <p className="mt-3 text-sm text-ink-soft">Uncommon uses three common-floor cutouts. The collection files do not include a separate uncommon plate.</p>
          <a className="mt-5 inline-flex h-11 items-center border border-ink/25 px-4 font-mono text-[0.72rem] tracking-[0.14em] uppercase" href={`/card/${code}/opengraph-image`}>
            Download PNG
          </a>
        </div>
      </div>
    </InnerPage>
  );
}

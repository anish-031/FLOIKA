import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InnerPage } from "@/components/inner-page";
import { CropMarks, ProofStamp } from "@/components/marks";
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
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <div className="sheet border border-ink/15 bg-paper p-4">
          <CropMarks />
          {data.character?.src ? <img src={data.character.src} alt={data.character.label} className="rise mx-auto h-72 w-auto object-contain" /> : null}
          <p className="mt-3 text-center font-display text-2xl font-bold">{data.character?.label || data.card.characterId}</p>
          <p className="text-center font-mono text-xs tracking-[0.16em] uppercase text-teal">{data.card.tier}</p>
        </div>
        <div className="sheet border border-ink/15 p-6">
          <div className="flex items-start justify-between gap-4">
            <p className="font-mono text-[0.72rem] tracking-[0.16em] uppercase">Score {data.card.total}/100 · {data.card.status}</p>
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

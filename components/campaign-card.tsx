"use client";

import { useEffect, useState } from "react";
import type { CampaignStats } from "@/lib/wl";

export function CampaignCard({ initial }: { initial: CampaignStats }) {
  const [stats, setStats] = useState(initial);

  useEffect(() => {
    let stop = false;
    const tick = async () => {
      const res = await fetch("/api/campaign", { cache: "no-store" });
      if (!res.ok || stop) return;
      setStats(await res.json());
    };
    const id = window.setInterval(tick, 4000);
    window.addEventListener("floika-campaign", tick);
    window.addEventListener("focus", tick);
    return () => {
      stop = true;
      window.clearInterval(id);
      window.removeEventListener("floika-campaign", tick);
      window.removeEventListener("focus", tick);
    };
  }, []);

  const spots = Math.max(1, stats.totalSpots);
  const gtdPct = Math.min(100, (stats.gtd / spots) * 100);
  const fcfsPct = Math.min(100 - gtdPct, (stats.fcfs / spots) * 100);

  return (
    <section className="rounded-2xl border border-[#e6e6e6] bg-white p-6 shadow-[0_8px_30px_rgba(20,20,20,0.03)] md:p-8" aria-live="polite">
      <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-start">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-[#6d6d6d] uppercase">
            <span className={`h-2.5 w-2.5 rounded-full ${stats.open ? "bg-[#7dce3a]" : "bg-[#c8c8c8]"}`} aria-hidden />
            {stats.open ? "Live campaign" : "Campaign closed"}
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">{stats.name}</h2>
        </div>
        <div className="md:text-right">
          <p className="text-sm text-[#8a8a8a]">Whitelist spots</p>
          <p className="text-3xl font-bold tracking-tight">{stats.available.toLocaleString()} <span className="text-base font-medium text-[#8a8a8a]">available spots</span></p>
        </div>
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-3 text-sm sm:grid-cols-5">
        <Count label="Applications" value={stats.applications} />
        <Count label="Pending" value={stats.pending} />
        <Count label="Approved FCFS" value={stats.fcfs} />
        <Count label="Approved GTD" value={stats.gtd} />
        <Count label="Rejected" value={stats.rejected} />
      </dl>
      <div className="mt-5 flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#ececec]" role="img" aria-label={`${stats.gtd} GTD and ${stats.fcfs} FCFS granted of ${stats.totalSpots} spots`}>
          <div className="flex h-full">
            <span className="h-full bg-[#7dce3a]" style={{ width: `${gtdPct}%` }} />
            <span className="h-full bg-[#d6f25c]" style={{ width: `${fcfsPct}%` }} />
          </div>
        </div>
        <a href="#apply" className="text-lg" aria-label="Go to the application">→</a>
      </div>
      <p className="mt-3 text-sm text-[#8a8a8a]">{stats.granted.toLocaleString()} WL granted</p>
    </section>
  );
}

function Count({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-[#8a8a8a]">{label}</dt>
      <dd className="text-xl font-semibold">{value.toLocaleString()}</dd>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { statusLabel } from "@/lib/status-label";

export function WlStatusBadge({ initial, href }: { initial: string; href: string }) {
  const [status, setStatus] = useState(initial);

  useEffect(() => {
    setStatus(initial);
  }, [initial]);

  useEffect(() => {
    let stop = false;
    const tick = async () => {
      const res = await fetch(href, { cache: "no-store" });
      if (!res.ok || stop) return;
      const body = (await res.json()) as { status?: string };
      if (body.status) setStatus(body.status);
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
  }, [href]);

  if (!status || status === "draft" || status === "none") return null;
  const label = statusLabel(status);
  const tone = status === "rejected" ? "bg-[#f8d7dc]" : status.startsWith("approved") ? "bg-[#e7f6d8]" : "bg-[#f8efc8]";
  return <span className={`inline-flex h-8 items-center rounded-full px-3 text-sm font-medium ${tone}`}>{label}</span>;
}

"use client";

import { useEffect, useState } from "react";
import { getLenis } from "@/lib/lenis-store";

export function Loader() {
  const [count, setCount] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    const hold = window.setInterval(() => getLenis()?.stop(), 40);
    let released = false;
    const release = () => {
      if (released) return;
      released = true;
      window.clearInterval(hold);
      root.style.overflow = previous;
      document.documentElement.classList.remove("lenis-stopped");
      getLenis()?.start();
    };
    if (reduce) {
      release();
      setGone(true);
      return;
    }
    let frame = 0;
    let timer = 0;
    const start = performance.now();
    const duration = 1400;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      setCount(Math.round(eased * 100));
      if (t < 1) {
        frame = requestAnimationFrame(step);
      } else {
        setLeaving(true);
        timer = window.setTimeout(() => {
          release();
          setGone(true);
        }, 720);
      }
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      release();
    };
  }, []);

  if (!ready || gone) return null;

  return (
    <div
      className={`fixed inset-0 z-[80] ${leaving ? "pointer-events-none" : ""}`}
      role="status"
      aria-live="polite"
      aria-busy={!leaving}
      aria-label={leaving ? "FLOIKA is ready" : "Opening the yellow room"}
    >
      <div
        className={`absolute inset-x-0 top-0 h-1/2 bg-yellow transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.18,1)] motion-reduce:transition-none ${leaving ? "-translate-y-full" : ""}`}
      />
      <div
        className={`absolute inset-x-0 bottom-0 h-1/2 bg-yellow transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.18,1)] motion-reduce:transition-none ${leaving ? "translate-y-full" : ""}`}
      />
      <div
        className={`relative z-10 flex h-full flex-col justify-between px-5 py-8 transition-opacity duration-300 md:px-10 ${leaving ? "opacity-0" : "opacity-100"}`}
      >
        <div className="flex items-center justify-between font-mono text-[0.72rem] tracking-[0.18em] uppercase">
          <span>FLK / 001</span>
          <span>Proof</span>
        </div>
        <div>
          <p className="max-w-full font-display text-[clamp(2.6rem,14vw,10rem)] leading-[0.8] font-extrabold tracking-[-0.06em]">
            FLOIKA
          </p>
          <div className="mt-6 h-px w-full bg-ink/20">
            <div className="h-px bg-ink" style={{ width: `${count}%` }} />
          </div>
        </div>
        <div className="flex items-end justify-between font-mono text-xs tracking-[0.16em] uppercase">
          <span>Opening the room</span>
          <span className="text-2xl tracking-normal">{String(count).padStart(3, "0")}</span>
        </div>
      </div>
    </div>
  );
}

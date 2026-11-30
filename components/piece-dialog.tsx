"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export type ViewPiece = {
  id: string;
  name: string;
  rarity: string;
  number: number;
  src?: string | null;
  alt?: string;
  blurb: string;
  width?: number;
  height?: number;
};

export function PieceDialog({
  piece,
  onClose,
}: {
  piece: ViewPiece | null;
  onClose: () => void;
}) {
  const last = useRef<ViewPiece | null>(null);
  if (piece) last.current = piece;
  const shown = piece ?? last.current;

  return (
    <Dialog open={piece !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-w-[calc(100%-1.25rem)] overflow-hidden bg-paper p-0 text-ink sm:max-w-3xl">
        {shown ? (
          <div className="grid md:grid-cols-[1.05fr_0.95fr]">
            <div className="relative aspect-[3/4] bg-yellow md:aspect-[3/5]">
              {shown.src ? (
                <Image
                  src={shown.src}
                  alt={shown.alt || shown.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 480px"
                  className="object-contain object-bottom"
                />
              ) : (
                <div className="flex h-full flex-col justify-between p-6">
                  <span className="font-mono text-xs tracking-[0.16em] uppercase">
                    {shown.rarity} · {String(shown.number).padStart(2, "0")}
                  </span>
                  <span className="font-display text-5xl font-extrabold tracking-tight">Proof</span>
                </div>
              )}
            </div>
            <div className="flex flex-col justify-between gap-8 p-6 md:p-8">
              <DialogHeader className="gap-3">
                <p className="font-mono text-[0.72rem] tracking-[0.18em] uppercase text-magma">
                  {shown.rarity} · {String(shown.number).padStart(2, "0")}
                </p>
                <DialogTitle className="font-display text-4xl leading-none font-bold tracking-tight">
                  {shown.name}
                </DialogTitle>
                <DialogDescription className="text-base leading-relaxed text-ink-soft">
                  {shown.blurb}
                </DialogDescription>
              </DialogHeader>
              <p className="font-mono text-[0.72rem] tracking-[0.16em] uppercase">
                FLK · {shown.id}
              </p>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

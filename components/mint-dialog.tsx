"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function MintButton({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        className={`h-11 rounded-full border border-black/10 bg-white px-5 text-sm font-medium text-ink hover:bg-[#f3f3f1] ${className}`}
      >
        Mint coming soon
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-paper text-ink sm:max-w-md">
          <DialogHeader>
            <p className="font-mono text-[0.72rem] tracking-[0.18em] uppercase text-magma">
              Window closed
            </p>
            <DialogTitle className="font-display text-3xl font-bold tracking-tight">
              Mint coming soon
            </DialogTitle>
            <DialogDescription className="text-base leading-relaxed text-ink-soft">
              The 1,000 portraits are not for sale on this page. A wallet here only
              links an address to your account. It does not sign a transaction.
              When the window opens, the date lands here first, then on X and Discord.
            </DialogDescription>
          </DialogHeader>
          <dl className="grid grid-cols-2 gap-px bg-ink/15 font-mono text-xs tracking-[0.14em] uppercase">
            <div className="bg-paper p-3">
              <dt className="text-ink-soft">Supply</dt>
              <dd className="mt-1 text-lg tracking-normal text-ink">1,000</dd>
            </div>
            <div className="bg-paper p-3">
              <dt className="text-ink-soft">Status</dt>
              <dd className="mt-1 text-lg tracking-normal text-ink">Closed</dd>
            </div>
          </dl>
        </DialogContent>
      </Dialog>
    </>
  );
}

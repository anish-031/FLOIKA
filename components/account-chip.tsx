"use client";

import { useSession } from "next-auth/react";

export function AccountChip({ className = "" }: { className?: string }) {
  const { data, status } = useSession();
  if (status === "loading") {
    return <span className={`inline-block h-11 w-24 border border-ink/15 ${className}`} />;
  }
  if (!data?.user?.id) {
    return (
      <a href="/signin" className={`inline-flex h-11 items-center border border-ink/25 px-4 font-mono text-[0.72rem] tracking-[0.16em] uppercase hover:bg-ink hover:text-yellow ${className}`}>
        Sign in
      </a>
    );
  }
  return (
    <a href="/profile" className={`inline-flex h-11 max-w-40 items-center gap-2 border border-ink/25 px-3 font-mono text-[0.72rem] tracking-[0.12em] uppercase hover:bg-ink hover:text-yellow ${className}`}>
      {data.user.image ? <img src={data.user.image} alt="" className="h-7 w-7 object-cover" /> : <span className="h-2.5 w-2.5 bg-teal" />}
      <span className="truncate">{data.user.name ?? "Account"}</span>
    </a>
  );
}

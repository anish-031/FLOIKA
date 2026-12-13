import Image from "next/image";
import type { CastMember, Pose, ShownRarity } from "@/lib/slots";

const stroke = "#16140f";

function limbs(pose: Pose): {
  torso: string;
  armL: string;
  armR: string;
  legL: string;
  legR: string;
  box?: boolean;
} {
  switch (pose) {
    case "lean":
      return { torso: "rotate(-8 100 250)", armL: "M78 210 L40 250", armR: "M122 206 L150 250 L168 232", legL: "M88 320 L70 410", legR: "M112 320 L130 410" };
    case "reach":
      return { torso: "", armL: "M78 210 L48 250", armR: "M122 190 L160 120", legL: "M88 320 L78 412", legR: "M112 320 L128 412" };
    case "stride":
      return { torso: "", armL: "M78 210 L48 180", armR: "M122 210 L156 250", legL: "M90 320 L58 400", legR: "M110 320 L150 408" };
    case "haul":
      return { torso: "", armL: "M78 214 L70 268", armR: "M122 214 L132 268", legL: "M88 320 L80 412", legR: "M112 320 L124 412", box: true };
    case "talk":
      return { torso: "", armL: "M78 210 L46 190", armR: "M122 210 L156 196", legL: "M88 320 L82 412", legR: "M112 320 L122 412" };
    case "look":
      return { torso: "", armL: "M78 210 L52 248", armR: "M122 196 L108 150", legL: "M88 320 L76 412", legR: "M112 320 L126 412" };
    case "sit":
      return { torso: "translate(0 36)", armL: "M78 246 L46 270", armR: "M122 246 L158 268", legL: "M88 340 L40 348 L36 390", legR: "M112 340 L168 346 L174 388" };
    default:
      return { torso: "", armL: "M78 210 L58 268", armR: "M122 210 L144 268", legL: "M88 320 L78 414", legR: "M112 320 L124 414" };
  }
}

export function Figure({
  member,
  className = "",
  priority = false,
}: {
  member: CastMember;
  className?: string;
  priority?: boolean;
}) {
  const label = member.label === "Coming soon" ? "Coming soon" : `${member.label}, ${member.activity.toLowerCase()}`;
  return (
    <div className={`relative ${className}`} role="img" aria-label={label}>
      {member.fringe ? (
        <span className="absolute bottom-[2%] left-1/2 h-4 w-[70%] -translate-x-1/2 rounded-full bg-[#fff6cc]/80 blur-md" aria-hidden />
      ) : null}
      {!member.src && member.label === "Coming soon" ? (
        <div className="flex h-full flex-col items-center justify-end pb-2">
          <span className="mb-3 h-[62%] w-[46%] rounded-full bg-[#e4e1d8]" aria-hidden />
          <span className="text-[0.65rem] font-semibold tracking-[0.14em] text-[#8a8a8a] uppercase">Soon</span>
        </div>
      ) : member.src ? (
        <Image
          src={member.src}
          alt={label}
          fill
          sizes="(max-width: 768px) 46vw, 220px"
          priority={priority}
          className={`object-contain object-bottom ${member.fringe ? "drop-shadow-[0_14px_12px_rgba(255,246,214,0.72)]" : "drop-shadow-[0_12px_10px_rgba(22,20,15,0.28)]"}`}
        />
      ) : (
        <StandIn pose={member.pose} rarity={member.rarity} />
      )}
    </div>
  );
}

function StandIn({ pose, rarity }: { pose: Pose; rarity: ShownRarity }) {
  const limb = limbs(pose);
  const accent = rarity === "Legendary" ? "#ff3b1f" : rarity === "Rare" ? "#16140f" : "#3a3428";
  return (
    <svg viewBox="0 0 200 460" className="h-full w-full overflow-visible" aria-hidden>
      <ellipse cx="100" cy="438" rx="62" ry="10" fill="rgba(22,20,15,0.16)" />
      <g transform={limb.torso || undefined} fill="#ffe500" stroke={stroke} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
        <path d={limb.legL} fill="none" />
        <path d={limb.legR} fill="none" />
        <rect x="72" y="168" width="56" height="156" rx="18" />
        <path d={limb.armL} fill="none" />
        <path d={limb.armR} fill="none" />
        <circle cx="100" cy="128" r="36" />
        {limb.box ? <rect x="62" y="250" width="76" height="36" rx="6" fill="#fff6cc" /> : null}
        <circle cx="100" cy="124" r="7" fill={accent} stroke="none" />
      </g>
    </svg>
  );
}

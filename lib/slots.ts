import fs from "fs";
import path from "path";

export type ShownRarity = "Legendary" | "Rare" | "Common";

export type Pose =
  | "stand"
  | "lean"
  | "reach"
  | "stride"
  | "haul"
  | "talk"
  | "look"
  | "sit";

export type CastMember = {
  id: string;
  rarity: ShownRarity;
  number: number;
  label: string;
  activity: string;
  pose: Pose;
  fringe: boolean;
  src: string | null;
};

export type Plate = {
  id: string;
  label: string;
  activity: string;
  pose: Pose;
  fringe: boolean;
  src: string | null;
};

export function toPlate(member: CastMember): Plate {
  return {
    id: member.id,
    label: member.label,
    activity: member.activity,
    pose: member.pose,
    fringe: member.fringe,
    src: member.src,
  };
}

export type SceneName =
  | "hero"
  | "lineup"
  | "crew"
  | "rooftop"
  | "market"
  | "showdown"
  | "crowd"
  | "posterMobile"
  | "sky";

export type SceneMap = Record<SceneName, string | null>;

const CAST: Array<Omit<CastMember, "src"> & { file: string }> = [
  { id: "gold-god", rarity: "Legendary", number: 1, label: "Gold God", activity: "Leader", pose: "stand", fringe: true, file: "cast/gold-god" },
  { id: "forest-warden", rarity: "Legendary", number: 2, label: "Forest Warden", activity: "Sigma", pose: "stand", fringe: true, file: "cast/forest-warden" },
  { id: "fox-ears", rarity: "Rare", number: 31, label: "Fox Ears", activity: "Sigma", pose: "stand", fringe: false, file: "cast/fox-ears" },
  { id: "cyber-visor", rarity: "Rare", number: 32, label: "Cyber Visor", activity: "Still", pose: "stand", fringe: false, file: "cast/cyber-visor" },
  { id: "elf-gem", rarity: "Rare", number: 33, label: "Elf Gem", activity: "Look back", pose: "look", fringe: false, file: "cast/elf-gem" },
  { id: "pompadour", rarity: "Rare", number: 34, label: "Pompadour", activity: "Crossed", pose: "stand", fringe: false, file: "cast/pompadour" },
  { id: "builder", rarity: "Rare", number: 39, label: "Builder", activity: "Sigma", pose: "stand", fringe: false, file: "cast/builder" },
  { id: "oni-mask", rarity: "Rare", number: 45, label: "Oni Mask", activity: "Still", pose: "stand", fringe: false, file: "cast/oni-mask" },
  { id: "beanie", rarity: "Common", number: 313, label: "Beanie", activity: "Sigma", pose: "stand", fringe: false, file: "cast/beanie" },
  { id: "backwards-cap", rarity: "Common", number: 315, label: "Backwards Cap", activity: "Crossed", pose: "stand", fringe: false, file: "cast/backwards-cap" },
  { id: "locs", rarity: "Common", number: 318, label: "Locs", activity: "Sigma", pose: "stand", fringe: false, file: "cast/locs" },
  { id: "shades", rarity: "Common", number: 319, label: "Wavy Shades", activity: "Still", pose: "stand", fringe: false, file: "cast/shades" },
  { id: "reader", rarity: "Common", number: 323, label: "Long Hair", activity: "Look back", pose: "look", fringe: false, file: "cast/reader" },
  { id: "curly", rarity: "Common", number: 326, label: "Curly Glasses", activity: "Sigma", pose: "stand", fringe: false, file: "cast/curly" },
];

export const PEEK_IDS = ["gold-god", "forest-warden", "fox-ears"] as const;

function findPublic(base: string): string | null {
  for (const ext of [".webp", ".png", ".jpg", ".jpeg", ".avif"]) {
    const rel = `${base}${ext}`;
    const abs = path.join(process.cwd(), "public", rel);
    if (fs.existsSync(abs)) return `/${rel}?v=${Math.floor(fs.statSync(abs).mtimeMs)}`;
  }
  return null;
}

export function loadCast(): CastMember[] {
  return CAST.map(({ file, ...member }) => ({
    ...member,
    src: (PEEK_IDS as readonly string[]).includes(member.id) ? findPublic(file) : null,
  }));
}

export function loadPublicCast(): CastMember[] {
  return PEEK_IDS.map((id) => findCast(loadCast(), id));
}

export function comingSoon(count = 6): CastMember[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `soon-${index + 1}`,
    rarity: "Common" as const,
    number: 0,
    label: "Coming soon",
    activity: "Vault",
    pose: "stand" as const,
    fringe: false,
    src: null,
  }));
}

export function castFile(id: string): string | null {
  if (!CAST.some((member) => member.id === id)) return null;
  const name = `${id}.webp`;
  const hidden = path.join(process.cwd(), "private", "cast", name);
  const shown = path.join(process.cwd(), "public", "cast", name);
  if (fs.existsSync(hidden)) return hidden;
  if ((PEEK_IDS as readonly string[]).includes(id) && fs.existsSync(shown)) return shown;
  return null;
}

export function loadScenes(): SceneMap {
  return {
    hero: findPublic("scenes/hero"),
    sky: findPublic("scenes/sky"),
    lineup: null,
    crew: null,
    rooftop: null,
    market: null,
    showdown: null,
    crowd: null,
    posterMobile: null,
  };
}

export function findCast(cast: CastMember[], id: string): CastMember {
  const member = cast.find((item) => item.id === id);
  if (!member) throw new Error(`Missing cast member ${id}`);
  return member;
}

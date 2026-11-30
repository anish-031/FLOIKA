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

export type SceneName =
  | "hero"
  | "lineup"
  | "crew"
  | "rooftop"
  | "market"
  | "showdown"
  | "crowd";

export type SceneMap = Record<SceneName, string | null>;

const CAST: Array<Omit<CastMember, "src"> & { file: string }> = [
  { id: "gold-god", rarity: "Legendary", number: 1, label: "Gold God", activity: "Celebrating", pose: "reach", fringe: true, file: "cast/gold-god" },
  { id: "forest-warden", rarity: "Legendary", number: 2, label: "Forest Warden", activity: "Tending", pose: "stand", fringe: true, file: "cast/forest-warden" },
  { id: "fox-ears", rarity: "Rare", number: 31, label: "Fox Ears", activity: "Skating", pose: "stride", fringe: false, file: "cast/fox-ears" },
  { id: "cyber-visor", rarity: "Rare", number: 32, label: "Cyber Visor", activity: "Gaming", pose: "look", fringe: false, file: "cast/cyber-visor" },
  { id: "elf-gem", rarity: "Rare", number: 33, label: "Elf Gem", activity: "Painting", pose: "reach", fringe: false, file: "cast/elf-gem" },
  { id: "pompadour", rarity: "Rare", number: 34, label: "Pompadour", activity: "On the decks", pose: "talk", fringe: false, file: "cast/pompadour" },
  { id: "builder", rarity: "Rare", number: 39, label: "Builder", activity: "Building", pose: "haul", fringe: false, file: "cast/builder" },
  { id: "oni-mask", rarity: "Rare", number: 45, label: "Oni Mask", activity: "Fighting", pose: "stride", fringe: false, file: "cast/oni-mask" },
  { id: "buzz-fade", rarity: "Common", number: 311, label: "Buzz Fade", activity: "Working", pose: "haul", fringe: false, file: "cast/buzz-fade" },
  { id: "carrier", rarity: "Common", number: 312, label: "Carrier", activity: "Carrying", pose: "haul", fringe: false, file: "cast/carrier" },
  { id: "beanie", rarity: "Common", number: 313, label: "Beanie", activity: "Coffee", pose: "stand", fringe: false, file: "cast/beanie" },
  { id: "backwards-cap", rarity: "Common", number: 315, label: "Backwards Cap", activity: "Basketball", pose: "reach", fringe: false, file: "cast/backwards-cap" },
  { id: "locs", rarity: "Common", number: 318, label: "Locs", activity: "Dancing", pose: "stride", fringe: false, file: "cast/locs" },
  { id: "shades", rarity: "Common", number: 319, label: "Wavy Shades", activity: "Photographing", pose: "look", fringe: false, file: "cast/shades" },
  { id: "cornrows", rarity: "Common", number: 320, label: "Cornrows", activity: "Walking", pose: "stride", fringe: false, file: "cast/cornrows" },
  { id: "reader", rarity: "Common", number: 323, label: "Long Hair", activity: "Reading", pose: "sit", fringe: false, file: "cast/reader" },
  { id: "curly", rarity: "Common", number: 326, label: "Curly Glasses", activity: "Celebrating", pose: "reach", fringe: false, file: "cast/curly" },
  { id: "cook", rarity: "Common", number: 331, label: "Man Bun", activity: "Cooking", pose: "haul", fringe: false, file: "cast/cook" },
];

const SCENES: SceneName[] = ["hero", "lineup", "crew", "rooftop", "market", "showdown", "crowd"];

function findPublic(base: string): string | null {
  for (const ext of [".webp", ".png", ".jpg", ".jpeg", ".avif"]) {
    const rel = `${base}${ext}`;
    if (fs.existsSync(path.join(process.cwd(), "public", rel))) return `/${rel}`;
  }
  return null;
}

export function loadCast(): CastMember[] {
  return CAST.map(({ file, ...member }) => ({
    ...member,
    src: findPublic(file),
  }));
}

export function loadScenes(): SceneMap {
  return SCENES.reduce((map, name) => {
    map[name] = findPublic(`scenes/${name}`);
    return map;
  }, {} as SceneMap);
}

export function findCast(cast: CastMember[], id: string): CastMember {
  const member = cast.find((item) => item.id === id);
  if (!member) throw new Error(`Missing cast member ${id}`);
  return member;
}

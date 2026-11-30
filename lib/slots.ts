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
  pose: Pose;
  src: string | null;
};

export type SceneName = "hero" | "lineup" | "lore" | "work" | "hangout" | "action";

export type SceneMap = Record<SceneName, string | null>;

const CAST: Array<Omit<CastMember, "src"> & { file: string }> = [
  { id: "legendary-01", rarity: "Legendary", number: 1, label: "Legendary 01", pose: "stand", file: "cast/legendary-01" },
  { id: "legendary-02", rarity: "Legendary", number: 2, label: "Legendary 02", pose: "lean", file: "cast/legendary-02" },
  { id: "rare-01", rarity: "Rare", number: 1, label: "Rare 01", pose: "haul", file: "cast/rare-01" },
  { id: "rare-02", rarity: "Rare", number: 2, label: "Rare 02", pose: "reach", file: "cast/rare-02" },
  { id: "rare-03", rarity: "Rare", number: 3, label: "Rare 03", pose: "look", file: "cast/rare-03" },
  { id: "rare-04", rarity: "Rare", number: 4, label: "Rare 04", pose: "stride", file: "cast/rare-04" },
  { id: "rare-05", rarity: "Rare", number: 5, label: "Rare 05", pose: "talk", file: "cast/rare-05" },
  { id: "rare-06", rarity: "Rare", number: 6, label: "Rare 06", pose: "stand", file: "cast/rare-06" },
  { id: "common-01", rarity: "Common", number: 1, label: "Common 01", pose: "stride", file: "cast/common-01" },
  { id: "common-02", rarity: "Common", number: 2, label: "Common 02", pose: "haul", file: "cast/common-02" },
  { id: "common-03", rarity: "Common", number: 3, label: "Common 03", pose: "talk", file: "cast/common-03" },
  { id: "common-04", rarity: "Common", number: 4, label: "Common 04", pose: "sit", file: "cast/common-04" },
  { id: "common-05", rarity: "Common", number: 5, label: "Common 05", pose: "look", file: "cast/common-05" },
  { id: "common-06", rarity: "Common", number: 6, label: "Common 06", pose: "lean", file: "cast/common-06" },
  { id: "common-07", rarity: "Common", number: 7, label: "Common 07", pose: "reach", file: "cast/common-07" },
  { id: "common-08", rarity: "Common", number: 8, label: "Common 08", pose: "stand", file: "cast/common-08" },
  { id: "common-09", rarity: "Common", number: 9, label: "Common 09", pose: "stride", file: "cast/common-09" },
  { id: "common-10", rarity: "Common", number: 10, label: "Common 10", pose: "talk", file: "cast/common-10" },
];

const SCENES: SceneName[] = ["hero", "lineup", "lore", "work", "hangout", "action"];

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

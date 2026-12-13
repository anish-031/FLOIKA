import { pieces } from "./pieces.generated";
import type { Piece, Tier } from "./types";

export const tiers: Tier[] = [
  {
    id: "one",
    name: "1/1",
    count: 10,
    note: "Ten portraits with no edition.",
  },
  {
    id: "legendary",
    name: "Legendary",
    count: 20,
    note: "The hot ring around the ten.",
  },
  {
    id: "rare",
    name: "Rare",
    count: 80,
    note: "Scarce enough to name, common enough to meet.",
  },
  {
    id: "uncommon",
    name: "Uncommon",
    count: 200,
    note: "A wide band between rare and common.",
  },
  {
    id: "common",
    name: "Common",
    count: 1356,
    note: "The largest share of the 1,666.",
  },
];

export const supply = tiers.reduce((sum, tier) => sum + tier.count, 0);
if (supply !== 1666) {
  throw new Error(`FLOIKA supply must be 1666, got ${supply}`);
}

export { pieces };

export const oneOfOnes: Piece[] = pieces.filter((piece) => piece.rarity === "1/1");
export const legendaries: Piece[] = pieces.filter((piece) => piece.rarity === "Legendary");

export const featured: Piece | null =
  pieces.find((piece) => piece.id === "obsidian-magma") ??
  oneOfOnes[0] ??
  null;

export const heroSources: string[] = (() => {
  if (!featured) return pieces.slice(0, 7).map((piece) => piece.src);
  const rest = pieces.filter((piece) => piece.id !== featured.id);
  return [featured.src, ...rest.map((piece) => piece.src)].slice(0, 7);
})();

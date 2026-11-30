export type Rarity = "1/1" | "Legendary";

export type Piece = {
  id: string;
  name: string;
  rarity: Rarity;
  number: number;
  src: string;
  width: number;
  height: number;
  alt: string;
  blurb: string;
};

export type Tier = {
  id: string;
  name: string;
  count: number;
  note: string;
};

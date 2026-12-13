export type Social = "google" | "discord" | "x";

export type RaidAction = "like" | "reply" | "repost" | "quote" | "follow";

export type PublicIdentity = {
  provider: Social;
  handle: string | null;
  name: string | null;
  image: string | null;
};

export type PublicWallet = {
  address: string;
  chainId: number;
};

export type Me = {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  points: number;
  identities: PublicIdentity[];
  wallet: PublicWallet | null;
  admin: boolean;
};

export type AdminRaid = {
  id: string;
  title: string;
  tweetId: string;
  action: RaidAction;
  points: number;
  targetHandle: string | null;
  targetUserId: string | null;
  active: boolean;
};

export type PublicRaid = {
  id: string;
  title: string;
  tweetId: string;
  action: RaidAction;
  points: number;
  targetHandle: string | null;
  targetUserId: string | null;
  active: boolean;
  done: boolean;
  source: "x" | "mock" | null;
};

export type LeaderRow = {
  rank: number;
  name: string;
  handle: string | null;
  image: string | null;
  points: number;
};

export type AuthModes = {
  google: "live" | "demo" | "off";
  discord: "live" | "demo" | "off";
  x: "live" | "demo" | "off";
  demo: boolean;
  demoAdmin: boolean;
  database: "postgres" | "file";
  walletConnect: boolean;
};

export const RAID_ACTIONS: RaidAction[] = ["like", "reply", "repost", "quote", "follow"];

export const ACTION_LABEL: Record<RaidAction, string> = {
  like: "Like",
  reply: "Reply",
  repost: "Repost",
  quote: "Quote",
  follow: "Follow",
};

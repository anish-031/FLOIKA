export const navLinks = [
  { href: "/#lore", label: "Lore" },
  { href: "/#count", label: "Count" },
  { href: "/#lineup", label: "Lineup" },
  { href: "/#crew", label: "Crew" },
  { href: "/#cast", label: "Cast" },
  { href: "/wl", label: "Whitelist" },
  { href: "/raids", label: "Raids" },
  { href: "/#roadmap", label: "Roadmap" },
  { href: "/#faq", label: "FAQ" },
] as const;

export const marqueeItems = [
  "1/1 × 10",
  "LEGENDARY × 20",
  "RARE × 80",
  "UNCOMMON × 200",
  "COMMON × 690",
  "ONE THOUSAND",
  "THE YELLOW ROOM",
];

export const roadmap = [
  {
    index: "01",
    title: "Signal",
    body: "This page, the proofs, and the count. The room is visible before it is for sale.",
  },
  {
    index: "02",
    title: "Window",
    body: "Mint opens on a date announced here, on X, and in Discord. You can open an account and link a Robinhood Chain wallet before that. The mint itself does not take payment on this page.",
  },
  {
    index: "03",
    title: "Index",
    body: "All one thousand portraits, searchable by rarity. The ten 1/1s are part of that index. They are not on this floor.",
  },
  {
    index: "04",
    title: "Gather",
    body: "A night with the yellow actually on the walls. Time and city land with the holders.",
  },
  {
    index: "05",
    title: "Afterheat",
    body: "What comes after the thousand is decided in the open. Nothing is promised past the window.",
  },
] as const;

export const seats = [
  { index: "01", role: "Direction", note: "The room, the order, the no." },
  { index: "02", role: "Image", note: "Portraits, sheets, the yellow itself." },
  { index: "03", role: "World", note: "Lore, names, what the heat means." },
  { index: "04", role: "Floor", note: "Discord, the window, the people in it." },
] as const;

export const faqs = [
  {
    q: "What is FLOIKA?",
    a: "A 1,000-piece portrait collection. Bold stylized characters on a vivid yellow field. Ten are unique. The rest are tiered: 20 legendary, 80 rare, 200 uncommon, 690 common.",
  },
  {
    q: "When is the mint?",
    a: "Not yet. The button says “Mint coming soon” because that is the status. The window is announced before it opens — on this page, on X, and in Discord.",
  },
  {
    q: "Do I connect a wallet here?",
    a: "You can connect a Robinhood Chain wallet and sign a message to link the address to your account. That signature is not a transaction and it does not approve a spend. The mint is still closed, and this page does not take payment.",
  },
  {
    q: "How do raids work?",
    a: "Sign in, link X, and verify a like, reply, repost, quote, or follow. The server checks the X API with your login. Points land on the leaderboard. Admins post the tasks.",
  },
  {
    q: "What is a 1/1?",
    a: "A portrait with no copies in the collection. There are ten. They are part of the thousand and they are not shown on this page.",
  },
  {
    q: "Who is on this page?",
    a: "A shift of the room: two legendaries, six rares, and ten commons, in full-body plates. Uncommons and the rest of each tier join the index when the window opens.",
  },
  {
    q: "Who is behind it?",
    a: "Four seats are on the page. Names are published with the mint window, not before.",
  },
] as const;

# FLOIKA

Marketing site for FLOIKA, a 1,000-piece portrait collection. Ten portraits are 1/1, twenty are legendary, and the rest of the supply (80 rare, 200 uncommon, 690 common) is counted here and joins the public index when the mint window opens.

Accounts sign in with X, Discord, or Google, and can link a Robinhood Chain wallet with a signature. Raids are checked on the server. Keys, callback URLs, and the X API access the checks need are in [SETUP.md](SETUP.md). Without those keys the site runs in demo mode. Copy `.env.example` to `.env.local` before `npm run dev`.

The theme is a yellow proofing room: signal yellow, ink, and a magma accent. Portraits are treated like printer’s proofs — crop marks, sheet numbers, and a light table — rather than a dark cinematic space.

## Run locally

```bash
npm install
npm run dev:preview
```

Open [http://127.0.0.1:43123](http://127.0.0.1:43123).

`npm run dev` starts the Next.js dev server on port 3000. `npm run build` makes a production build.

## Art slots

The page is built for full-body plates and finished scenes, not square PFP tiles. Drop a file in and reload. The first match wins: `.webp`, `.png`, `.jpg`, `.jpeg`, `.avif`.

Scenes (full compositions — when present they replace the stand-in figures in that frame):

- `public/scenes/hero.webp` — empty FLOIKA city
- `public/scenes/lineup.webp` — wide tier lineup
- `public/scenes/crew.webp` — rooftop group
- `public/scenes/rooftop.webp`, `market.webp`, `showdown.webp`
- `public/scenes/crowd.webp` — clan poster, same file as the lineup until a separate plate arrives
- `public/scenes/poster-mobile.webp` — vertical clan poster. Under 768px, lineup and community swap to it with a picture element.
- `public/scenes/sky.webp` — sunrise terrace behind the closing window.

Cast cutouts (transparent WebP). Fourteen sigma figures: Gold God, Forest Warden, six rares, six commons. 1/1 artwork is not shown.

- `public/cast/gold-god.webp`, `forest-warden.webp`
- `public/cast/fox-ears.webp`, `cyber-visor.webp`, `elf-gem.webp`, `pompadour.webp`, `builder.webp`, `oni-mask.webp`
- `public/cast/buzz-fade.webp`, `carrier.webp`, `beanie.webp`, `backwards-cap.webp`, `locs.webp`, `shades.webp`, `cornrows.webp`, `reader.webp`, `curly.webp`, `cook.webp`

Until those files exist, the page draws full-body stand-ins in the same frames.

## Motion

- Intro loader with a counter and a split-panel reveal
- Smooth scroll (Lenis) synced to GSAP ScrollTrigger
- Custom cursor on fine pointers
- Desktop hero: a three.js light table of portrait planes with pointer parallax
- Pinned horizontal rail for the ten 1/1s
- Scroll-scrubbed supply bars and roadmap rule
- `prefers-reduced-motion` skips the loader, smooth scroll, WebGL float, and pinned rail

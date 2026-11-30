# FLOIKA

Marketing site for FLOIKA, a 1,000-piece portrait collection. Ten portraits are 1/1, twenty are legendary, and the rest of the supply (80 rare, 200 uncommon, 690 common) is counted here and joins the public index when the mint window opens. The site does not connect a wallet.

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

- `public/scenes/hero`
- `public/scenes/lineup`
- `public/scenes/lore`
- `public/scenes/work`
- `public/scenes/hangout`
- `public/scenes/action`

Cast (individual posed figures, transparent backgrounds work best). Eighteen plates: two legendary, six rare, ten common. 1/1 artwork is not shown.

- `public/cast/legendary-01` and `legendary-02`
- `public/cast/rare-01` through `rare-06`
- `public/cast/common-01` through `common-10`

Until those files exist, the page draws full-body stand-ins in the same frames.

## Motion

- Intro loader with a counter and a split-panel reveal
- Smooth scroll (Lenis) synced to GSAP ScrollTrigger
- Custom cursor on fine pointers
- Desktop hero: a three.js light table of portrait planes with pointer parallax
- Pinned horizontal rail for the ten 1/1s
- Scroll-scrubbed supply bars and roadmap rule
- `prefers-reduced-motion` skips the loader, smooth scroll, WebGL float, and pinned rail

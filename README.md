# FLOIKA

Marketing site for FLOIKA, a 1,000-piece portrait collection. Ten portraits are 1/1, twenty are legendary, and the rest of the supply (80 rare, 200 uncommon, 690 common) is counted here and joins the public index when the mint window opens.

Accounts sign in with X, Discord, or Google, and can link a Robinhood Chain wallet with a signature. Raids are checked on the server. Keys, callback URLs, and the X API access the checks need are in [SETUP.md](SETUP.md). Without those keys the site runs in demo mode. Copy `.env.example` to `.env.local` before `npm run dev`.

The site is a white field with a lime accent. Character art sits on pastel cards. Admin access is the verified Google or Discord email in `ADMIN_EMAILS` (example: `anishgupta031@gmail.com`). In demo mode, sign in and choose Preview as admin.

## Run locally

```bash
cp .env.example .env.local
# set AUTH_SECRET (`openssl rand -base64 32`)
npm install
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). `npm run dev:preview` binds `0.0.0.0:43123`. Without OAuth keys, demo sign-in is on and accounts are stored in `data/floika-db.json`. That file is gitignored.

## Postgres

Production uses Prisma against Postgres, including Supabase. The schema covers users, linked accounts, wallets, nonces, raids, whitelist applications, quest completions, referrals, and member cards. Migrations live in `prisma/migrations`.

```bash
# Supabase: use the direct connection string (port 5432) for migrate.
# The pooled string (port 6543) is fine for the running app if you add
# `?pgbouncer=true&connection_limit=1`.
export DATABASE_URL="postgresql://..."
npm run db:migrate
npm run db:seed
```

`db:seed` writes the whitelist target from `WL_X_HANDLE`, `WL_TWEET_ID`, and `WL_TWEET_URL`, and two sample raids when the raid table is empty. It does not create users.

Every secret the app reads is listed in `.env.example` and [SETUP.md](SETUP.md): `AUTH_SECRET`, Google, Discord, and X OAuth keys, `X_BEARER_TOKEN`, `X_API_MODE`, `SORSA_API_KEY`, `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`, `DATABASE_URL`, `ROBINHOOD_RPC_URL`, whitelist targets, and `ADMIN_EMAILS` / `ADMIN_X_IDS`. Do not commit `.env.local`.

## Vercel

1. Import the GitHub repo and set the framework to Next.js.
2. Add the env vars from `.env.example` for Production. `DATABASE_URL` must be the Postgres URL. Set `AUTH_DEMO=0`.
3. Build command stays `npm run build`. `postinstall` runs `prisma generate`.
4. Apply migrations before the first request: `npx prisma migrate deploy` from a machine that can reach the database, or a Vercel prebuild `prisma migrate deploy && next build` if you prefer that.
5. Callback URLs are `{ORIGIN}/api/auth/callback/google`, `/discord`, and `/twitter`.

Whitelist checks that reach X are marked verified. Self-attest and the notifications checkbox stay pending review. Without `SORSA_API_KEY`, the member card says whether it used public X metrics or the stand-in scorer.

## Art

The public site shows three plates: Gold God, Forest Warden, and Fox Ears (`public/cast/`). The city and sky scenes in `public/scenes/` have no characters. Every other cutout and group plate lives in `private/` and is not served as a static file. A member card loads its own plate from `/api/card/{code}/art`.

## Motion

- Intro loader with a counter and a split-panel reveal
- Smooth scroll (Lenis) synced to GSAP ScrollTrigger
- Custom cursor on fine pointers
- Desktop hero: a three.js light table of portrait planes with pointer parallax
- Pinned horizontal rail for the ten 1/1s
- Scroll-scrubbed supply bars and roadmap rule
- `prefers-reduced-motion` skips the loader, smooth scroll, WebGL float, and pinned rail

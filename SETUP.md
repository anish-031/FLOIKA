# FLOIKA accounts, wallet, and raids

The site runs without any of these keys. Sign-in then uses a per-browser demo account, raid checks are simulated, and wallet connect is limited to an injected browser wallet. Add the keys below and the same buttons talk to the real providers.

Auth is [Auth.js](https://authjs.dev) (`next-auth` 5) with a JWT session. Accounts, linked logins, wallets, and raids live in Postgres when `DATABASE_URL` is set, and in `data/floika-db.json` otherwise. Supabase fits as the Postgres host: create a project, copy its connection string into `DATABASE_URL`, and leave Supabase Auth unused so there is only one login system.

## Callback URLs

Replace `{ORIGIN}` with the exact origin users visit, including the port locally. Register every origin you use (local, preview, production).

| Provider | Redirect / callback |
| --- | --- |
| Google | `{ORIGIN}/api/auth/callback/google` |
| Discord | `{ORIGIN}/api/auth/callback/discord` |
| X | `{ORIGIN}/api/auth/callback/twitter` |

Local preview origin for this repo: `http://127.0.0.1:43123`.

On Vercel, Auth.js trusts the host (`trustHost: true`). Set `AUTH_SECRET` in the project env. Set `NEXT_PUBLIC_SITE_URL` to the public https origin.

## Keys to create

1. **AUTH_SECRET** — `openssl rand -base64 32`. Required in production.
2. **Google** — Cloud console, OAuth client, type Web application. Put the client id and secret in `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`. Add the Google callback above. The Google account's email is what `ADMIN_EMAILS` matches.
3. **Discord** — [Discord developer portal](https://discord.com/developers/applications), OAuth2, the Discord callback above. `AUTH_DISCORD_ID` and `AUTH_DISCORD_SECRET`. The default scopes are `identify` and `email`.
4. **X app** — [developer.x.com](https://developer.x.com), a project and an app with User authentication settings turned on.
   - Type: Web App. OAuth 2.0 on.
   - Callback: the X row above. Website URL: `{ORIGIN}`.
   - Permissions: Read.
   - `AUTH_X_ID` and `AUTH_X_SECRET` are the **OAuth 2.0 client id and client secret**.
   - `X_BEARER_TOKEN` is the app-only bearer token.
   - `X_API_KEY` and `X_API_SECRET` are the OAuth 1.0a consumer key and secret. The portal issues them. This app does not read them. Sign-in and raid checks use OAuth 2.0 and the bearer token.
5. **WalletConnect / Reown project id** — [cloud.reown.com](https://cloud.reown.com). `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`. This is the only wallet value that is public, and it is not a secret key. Without it, RainbowKit's QR path stays off and the button connects an injected wallet (MetaMask, Rabby, or Robinhood Wallet if the browser exposes it).
6. **DATABASE_URL** — Postgres connection string (Supabase direct URL, port 5432, for migrations). Leave it empty locally to use the JSON file. Apply the schema with `npm run db:migrate`, then `npm run db:seed`. The pooled Supabase URL can run the app if it includes `?pgbouncer=true&connection_limit=1`.
7. **ADMIN_EMAILS** and **ADMIN_X_IDS** — comma-separated. Admin if the signed-in account's email (Google or Discord) is listed, or the linked X account's numeric user id is listed. Handles are not accepted, because handles change.

Set `AUTH_DEMO=0` in production so the demo buttons disappear even if a provider key is missing.

## Robinhood Chain

The wallet is added as a custom chain. No contract calls are made. Linking is an [EIP-4361](https://eips.ethereum.org/EIPS/eip-4361) message, checked on the server with viem. The nonce is single-use and tied to the signed-in account.

| | |
| --- | --- |
| Chain id | `4663` |
| RPC | `https://rpc.mainnet.chain.robinhood.com` |
| Explorer | `https://robinhoodchain.blockscout.com` |
| Currency | ETH |

Source: [Robinhood Chain docs](https://docs.robinhood.com/chain/connecting/). Robinhood Wallet already knows this network. Other wallets are asked to switch to chain id 4663 before the signature. The signature is `personal_sign`. It does not send a transaction and it does not approve spending.

RainbowKit lists Robinhood Wallet first, then MetaMask, an injected wallet, and WalletConnect (the path a phone wallet, including Robinhood Wallet, uses when a project id is set).

## One account, several logins

The first provider you use creates the FLOIKA account. On the profile page, Link starts that provider again while you are signed in and attaches it to the same account. After that, signing in with any linked provider returns that account.

Logins are matched by provider plus the provider's account id, not by email. Two people with no shared login stay two accounts even if a later email would have matched. Unlink is refused when it would remove the last way to sign in. The wallet is not a way to sign in, so it can always be removed.

Demo mode gives each browser its own salt, so linking demo X and demo Discord on one browser joins one account. Another browser is a different account.

## X API access for raids

Checks run only on the server. Tokens stay in the database and in env vars.

X changed developer access on **6 February 2026**: new apps default to **pay-per-use** reads, and the old Free tier is gone for new developers. Legacy **Basic** and **Pro** subscriptions still work for apps that already have them. Confirm the current plan in the X developer portal before expecting a check to pass. A refused check returns X's HTTP status and a short reason. It does not award points.

| Task | How it is checked | Token | What the plan must allow |
| --- | --- | --- | --- |
| Like | `GET /2/users/:id/liked_tweets` (your likes), then `GET /2/tweets/:id/liking_users` | User token with `like.read`, then bearer or user token | Reading likes. New pay-per-use projects can do this when the token has `like.read`. A 403 means the plan or the scope does not. |
| Repost | Your recent posts (`referenced_tweets` type `retweeted`), then `GET /2/tweets/:id/retweeted_by` | User token, then bearer | Post reads. Recent search is **not** used: since May 2026, search does not return reposts. `retweeted_by` accepts an app bearer. |
| Quote | Your recent posts (`quoted`), then `GET /2/tweets/:id/quote_tweets` | User token, then bearer | Post reads. |
| Reply | Your recent posts (`replied_to`), then `GET /2/tweets/search/recent` with `conversation_id` and `from:user` | User token, then bearer | Recent search covers about 7 days and is a metered read. A reply older than that, and no longer in your latest posts, will not be found. |
| Follow | `GET /2/users/:id/following` (up to 5,000) | **User token** with `follows.read` | A bearer token cannot prove who you follow. Set a numeric target user id on the raid if the handle lookup is not available. |

The user token is the OAuth 2.0 access token from when they linked X, refreshed with `offline.access`. Successful X responses are cached for about 45 seconds so a double click does not spend another read. A 429 is returned with the reset time and is not treated as success.

`X_API_MODE=mock` always simulates a pass and labels the points as simulated. `X_API_MODE=live` never simulates: a missing token is an error. Leave it unset to simulate only when there is no user token and no bearer token.

## Admin

`/admin/raids` creates a task: title, action, post id, points, and for follows a handle or numeric user id. Closing a task hides it from the board and keeps points already awarded.

Sample tasks are created only in a new JSON database, so a local demo has something to click. Postgres starts empty.

## Whitelist, member cards, referrals

`/wl` is the application. X, Discord, and the Robinhood Chain signature are required. Quests are follow, like, repost, reply link, and a notifications checkbox.

- **Verified on X** means the server called the X API with the linked account or the app bearer and the check succeeded. That needs `AUTH_X_ID` / `AUTH_X_SECRET` (so the user token can be refreshed) and, for app-only reads, `X_BEARER_TOKEN`. The same tier notes as raids apply. Set `X_API_MODE=live` to refuse a check that cannot reach X.
- **Pending review / self-attested** means the person clicked “I did this” or pasted a reply link, and X was not able to confirm it. Demo mode always lands here. Notifications are always self-confirmed. The card and the admin list show that label.
- Reply links must match `https://x.com/<handle>/status/<id>` or the twitter.com form, and the handle must be the connected X account.
- Admin targets default to `WL_X_HANDLE`, `WL_TWEET_ID`, and `WL_TWEET_URL`, then whatever was saved at `/admin/wl`.

Member cards live at `/card/<code>` and the PNG is `/card/<code>/opengraph-image`. The score is chain (RPC balance, transaction count, and a nonce-based age estimate, max 40) plus social (max 60). Social uses Sorsa `GET /v3/score` with header `ApiKey: $SORSA_API_KEY` when that key is set. Otherwise it uses X public metrics if `X_BEARER_TOKEN` is set, and says so. With neither, a stable stand-in is computed from the handle and labeled stand-in, not Sorsa. Tiers are 0–24 common, 25–49 uncommon, 50–74 rare, 75–100 legendary. Uncommon is drawn from three common-floor cutouts because the repo has no uncommon plates. Assignment is deterministic and unique inside the tier until that tier’s plates run out.

Referrals use `?ref=code`. The count increases once, when the referred account submits the application. Self-referral is ignored.

Env vars for this slice, in addition to the auth list above: `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_DISCORD_ID`, `AUTH_DISCORD_SECRET`, `AUTH_X_ID`, `AUTH_X_SECRET`, `X_BEARER_TOKEN`, `X_API_MODE`, `SORSA_API_KEY`, `SORSA_BASE_URL`, `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`, `DATABASE_URL`, `ROBINHOOD_RPC_URL`, `WL_X_HANDLE`, `WL_TWEET_ID`, `WL_TWEET_URL`, `ADMIN_EMAILS`, `ADMIN_X_IDS`.

## Local run

```bash
cp .env.example .env.local
# fill AUTH_SECRET at minimum
npm install
npm run dev:preview
```

Open `http://127.0.0.1:43123`. Sign in, open Profile, link a second demo provider, connect a wallet and sign, then open Raids and simulate a verify. The leaderboard should move. `/admin/raids` stays closed until the signed-in email or X id is listed.

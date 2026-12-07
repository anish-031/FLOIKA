-- FLOIKA account, whitelist, referral, and member-card schema.
-- Postgres, including Supabase. Apply with `npx prisma migrate deploy`.

CREATE TABLE IF NOT EXISTS "users" (
  "id" TEXT NOT NULL,
  "name" TEXT,
  "email" TEXT,
  "image" TEXT,
  "points" INTEGER NOT NULL DEFAULT 0,
  "referral_code" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "users_referral_code_key" ON "users"("referral_code");

CREATE TABLE IF NOT EXISTS "identities" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "provider_account_id" TEXT NOT NULL,
  "handle" TEXT,
  "name" TEXT,
  "email" TEXT,
  "image" TEXT,
  "access_token" TEXT,
  "refresh_token" TEXT,
  "expires_at" BIGINT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "identities_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "identities_provider_provider_account_id_key" ON "identities"("provider", "provider_account_id");
CREATE UNIQUE INDEX IF NOT EXISTS "identities_user_id_provider_key" ON "identities"("user_id", "provider");

CREATE TABLE IF NOT EXISTS "wallets" (
  "address" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "chain_id" INTEGER NOT NULL,
  "linked_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "wallets_pkey" PRIMARY KEY ("address")
);

CREATE UNIQUE INDEX IF NOT EXISTS "wallets_user_id_key" ON "wallets"("user_id");

CREATE TABLE IF NOT EXISTS "nonces" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "address" TEXT NOT NULL,
  "nonce" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "expires_at" TIMESTAMP(3) NOT NULL,
  "used" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "nonces_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "raids" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "tweet_id" TEXT NOT NULL DEFAULT '',
  "action" TEXT NOT NULL,
  "points" INTEGER NOT NULL,
  "target_user_id" TEXT,
  "target_handle" TEXT,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "raids_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "completions" (
  "user_id" TEXT NOT NULL,
  "raid_id" TEXT NOT NULL,
  "points" INTEGER NOT NULL,
  "source" TEXT NOT NULL,
  "verified_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "completions_pkey" PRIMARY KEY ("user_id", "raid_id")
);

CREATE TABLE IF NOT EXISTS "pending_links" (
  "salt" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "expires_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "pending_links_pkey" PRIMARY KEY ("salt")
);

CREATE TABLE IF NOT EXISTS "api_cache" (
  "cache_key" TEXT NOT NULL,
  "payload" TEXT NOT NULL,
  "expires_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "api_cache_pkey" PRIMARY KEY ("cache_key")
);

CREATE TABLE IF NOT EXISTS "wl_settings" (
  "id" TEXT NOT NULL,
  "target_handle" TEXT NOT NULL,
  "tweet_id" TEXT NOT NULL DEFAULT '',
  "tweet_url" TEXT NOT NULL DEFAULT '',
  CONSTRAINT "wl_settings_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "wl_applications" (
  "user_id" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'draft',
  "support_text" TEXT NOT NULL DEFAULT '',
  "why_text" TEXT NOT NULL DEFAULT '',
  "boost_url" TEXT NOT NULL DEFAULT '',
  "notifications" BOOLEAN NOT NULL DEFAULT false,
  "submitted_at" TIMESTAMP(3),
  "reviewed_at" TIMESTAMP(3),
  CONSTRAINT "wl_applications_pkey" PRIMARY KEY ("user_id")
);

CREATE TABLE IF NOT EXISTS "quest_completions" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "quest" TEXT NOT NULL,
  "state" TEXT NOT NULL,
  "source" TEXT,
  "evidence_url" TEXT NOT NULL DEFAULT '',
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "quest_completions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "quest_completions_user_id_quest_key" ON "quest_completions"("user_id", "quest");

CREATE TABLE IF NOT EXISTS "referrals" (
  "referred_id" TEXT NOT NULL,
  "referrer_id" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "counted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "referrals_pkey" PRIMARY KEY ("referred_id")
);

CREATE TABLE IF NOT EXISTS "member_cards" (
  "user_id" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "character_id" TEXT NOT NULL,
  "tier" TEXT NOT NULL,
  "total" INTEGER NOT NULL,
  "chain_score" INTEGER NOT NULL,
  "social_score" INTEGER NOT NULL,
  "chain_note" TEXT NOT NULL,
  "social_note" TEXT NOT NULL,
  "social_source" TEXT NOT NULL,
  "raw_sorsa" DOUBLE PRECISION,
  "status" TEXT NOT NULL DEFAULT 'draft',
  "computed_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "member_cards_pkey" PRIMARY KEY ("user_id")
);

ALTER TABLE "identities" DROP CONSTRAINT IF EXISTS "identities_user_id_fkey";
ALTER TABLE "identities" ADD CONSTRAINT "identities_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "wallets" DROP CONSTRAINT IF EXISTS "wallets_user_id_fkey";
ALTER TABLE "wallets" ADD CONSTRAINT "wallets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "nonces" DROP CONSTRAINT IF EXISTS "nonces_user_id_fkey";
ALTER TABLE "nonces" ADD CONSTRAINT "nonces_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "completions" DROP CONSTRAINT IF EXISTS "completions_user_id_fkey";
ALTER TABLE "completions" ADD CONSTRAINT "completions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "completions" DROP CONSTRAINT IF EXISTS "completions_raid_id_fkey";
ALTER TABLE "completions" ADD CONSTRAINT "completions_raid_id_fkey" FOREIGN KEY ("raid_id") REFERENCES "raids"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "wl_applications" DROP CONSTRAINT IF EXISTS "wl_applications_user_id_fkey";
ALTER TABLE "wl_applications" ADD CONSTRAINT "wl_applications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "quest_completions" DROP CONSTRAINT IF EXISTS "quest_completions_user_id_fkey";
ALTER TABLE "quest_completions" ADD CONSTRAINT "quest_completions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "referrals" DROP CONSTRAINT IF EXISTS "referrals_referred_id_fkey";
ALTER TABLE "referrals" ADD CONSTRAINT "referrals_referred_id_fkey" FOREIGN KEY ("referred_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "referrals" DROP CONSTRAINT IF EXISTS "referrals_referrer_id_fkey";
ALTER TABLE "referrals" ADD CONSTRAINT "referrals_referrer_id_fkey" FOREIGN KEY ("referrer_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "member_cards" DROP CONSTRAINT IF EXISTS "member_cards_user_id_fkey";
ALTER TABLE "member_cards" ADD CONSTRAINT "member_cards_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Discord from "next-auth/providers/discord";
import Google from "next-auth/providers/google";
import Twitter from "next-auth/providers/twitter";
import type { Provider } from "next-auth/providers";
import { DEMO_ADMIN_SALT, demoAdminEmail, demoAllowed, oauthConfigured } from "@/lib/providers";
import { resolveSignIn } from "@/lib/resolve-sign-in";
import { authSecret } from "@/lib/secret";

function providers() {
  const list: Provider[] = [];
  if (oauthConfigured("google")) {
    list.push(Google({ clientId: process.env.AUTH_GOOGLE_ID, clientSecret: process.env.AUTH_GOOGLE_SECRET }));
  }
  if (oauthConfigured("discord")) {
    list.push(Discord({ clientId: process.env.AUTH_DISCORD_ID, clientSecret: process.env.AUTH_DISCORD_SECRET }));
  }
  if (oauthConfigured("x")) {
    list.push(
      Twitter({
        clientId: process.env.AUTH_X_ID,
        clientSecret: process.env.AUTH_X_SECRET,
        authorization: {
          url: "https://x.com/i/oauth2/authorize",
          params: { scope: "users.read tweet.read like.read follows.read offline.access" },
        },
        userinfo: "https://api.x.com/2/users/me?user.fields=profile_image_url,username,name",
      }),
    );
  }
  if (demoAllowed()) {
    list.push(
      Credentials({
        id: "demo",
        name: "Demo",
        credentials: {
          social: { label: "Social", type: "text" },
          salt: { label: "Salt", type: "text" },
          role: { label: "Role", type: "text" },
        },
        authorize: async (credentials) => {
          const social = String(credentials?.social ?? "");
          const salt = String(credentials?.salt ?? "");
          if (!demoAllowed()) return null;
          if (!/^[a-f0-9]{16,64}$/.test(salt)) return null;
          if (String(credentials?.role ?? "") === "admin") {
            const email = demoAdminEmail();
            if (!email || salt !== DEMO_ADMIN_SALT) return null;
            return { id: `google:${DEMO_ADMIN_SALT}`, name: "Demo admin", email, image: null };
          }
          if (!["google", "discord", "x"].includes(social)) return null;
          const names = { google: "Demo on Google", discord: "Demo on Discord", x: "Demo on X" } as const;
          return {
            id: `${social}:${salt}`,
            name: names[social as "google" | "discord" | "x"],
            email: social === "google" ? `demo+${salt.slice(0, 8)}@floika.local` : null,
            image: null,
          };
        },
      }),
    );
  }
  return list;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  secret: authSecret(),
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/signin", error: "/signin" },
  providers: providers(),
  callbacks: {
    async signIn({ user, account, profile }) {
      if (!account) return false;
      const resolved = await resolveSignIn({
        user,
        account: {
          provider: account.provider,
          providerAccountId: account.providerAccountId,
          access_token: account.access_token,
          refresh_token: account.refresh_token,
          expires_at: account.expires_at,
        },
        profile,
      });
      if (!resolved.ok) {
        const where = "where" in resolved ? resolved.where : undefined;
        const page = where === "profile" ? "/profile" : "/signin";
        return `${page}?error=${encodeURIComponent(resolved.error)}`;
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user && "floikaId" in user && typeof user.floikaId === "string") {
        token.uid = user.floikaId;
        token.sub = user.floikaId;
        token.name = user.name;
        token.email = user.email;
        token.picture = user.image;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.uid === "string" ? token.uid : "";
        session.user.name = token.name ?? session.user.name;
        session.user.email = token.email ?? session.user.email;
        session.user.image = (token.picture as string | null | undefined) ?? session.user.image;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith("/") && !url.startsWith("//")) return `${baseUrl}${url}`;
      try {
        if (new URL(url).origin === baseUrl) return url;
      } catch {
        return baseUrl;
      }
      return baseUrl;
    },
  },
});

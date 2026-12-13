import type { Metadata } from "next";
import { DM_Sans, IBM_Plex_Mono } from "next/font/google";
import { AppProviders } from "@/components/app-providers";
import "./globals.css";

const dm = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm",
  display: "swap",
});

const plex = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex",
  display: "swap",
});

const description =
  "FLOIKA is a 1,000-piece portrait collection on a yellow field. Ten 1/1s, twenty legendaries, and a mint window that is not open yet.";

function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://127.0.0.1:43123";
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "FLOIKA — One thousand portraits",
    template: "%s · FLOIKA",
  },
  description,
  openGraph: {
    title: "FLOIKA — One thousand portraits",
    description,
    type: "website",
    siteName: "FLOIKA",
  },
  twitter: {
    card: "summary_large_image",
    title: "FLOIKA — One thousand portraits",
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${dm.variable} ${plex.variable}`}>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}

import type { NextConfig } from "next";
import path from "path";

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID?.trim() ?? "";
const rainbow = projectId.length >= 16;

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  serverExternalPackages: ["pg"],
  webpack: (config) => {
    config.watchOptions = {
      ...config.watchOptions,
      ignored: ["**/.git/**", "**/node_modules/**", "**/data/**"],
    };
    if (!rainbow) return config;
    config.resolve.alias = {
      ...config.resolve.alias,
      "@/components/wallet-shell": path.join(__dirname, "components/rainbow-shell.tsx"),
      "@/components/wallet-button": path.join(__dirname, "components/rainbow-wallet.tsx"),
    };
    return config;
  },
};

export default nextConfig;

import { ImageResponse } from "next/og";
import { readFile } from "fs/promises";
import path from "path";
import sharp from "sharp";
import { cardByCode } from "@/lib/wl";

export const runtime = "nodejs";
export const size = { width: 1200, height: 1500 };
export const contentType = "image/png";

export default async function CardImage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const data = await cardByCode(code);
  const label = data?.character?.label || "FLOIKA";
  let portrait: string | null = null;
  const src = data?.character?.src?.split("?")[0];
  if (src) {
    try {
      const file = await readFile(path.join(process.cwd(), "public", src.replace(/^\//, "")));
      const png = await sharp(file).png().resize({ height: 900, fit: "inside" }).toBuffer();
      portrait = `data:image/png;base64,${png.toString("base64")}`;
    } catch {
      portrait = null;
    }
  }
  const socialLine = data?.card.socialSource === "sorsa" ? "Sorsa score" : data?.card.socialSource === "x-public" ? "Public X metrics, not Sorsa" : "Stand-in scorer, not Sorsa";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#ffe566", color: "#0f2c33" }}>
        <div style={{ width: 520, height: "100%", display: "flex", alignItems: "flex-end", justifyContent: "center", background: "#fff9ec" }}>
          {portrait ? <img src={portrait} alt="" width={480} height={900} /> : <div style={{ display: "flex", fontSize: 48 }}>{label}</div>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 680, height: "100%", padding: 56 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 22, letterSpacing: 4 }}>FLOIKA MEMBER</div>
            <div style={{ display: "flex", fontSize: 64, fontWeight: 800, lineHeight: 1, marginTop: 16 }}>{data?.x?.handle || data?.x?.name || data?.user.name || label}</div>
            <div style={{ display: "flex", fontSize: 28, marginTop: 12 }}>{`${label} · ${data?.card.tier || "common"}`}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 26 }}>
            <div style={{ display: "flex" }}>{`Discord ${data?.discord?.handle || data?.discord?.name || "none"}`}</div>
            <div style={{ display: "flex", marginTop: 8 }}>{`Wallet ${data?.wallet || "none"}`}</div>
            <div style={{ display: "flex", marginTop: 8 }}>{`Score ${data?.card.total ?? 0}/100 · referrals ${data?.referralCount ?? 0}`}</div>
            <div style={{ display: "flex", marginTop: 8 }}>{`Status ${data?.card.status || "none"}`}</div>
            <div style={{ display: "flex", marginTop: 16, fontSize: 18 }}>{socialLine}</div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}

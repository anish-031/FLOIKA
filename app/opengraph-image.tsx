import { ImageResponse } from "next/og";

export const alt = "FLOIKA — one thousand portraits on a yellow field";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#FFE500",
          color: "#16140F",
          padding: "56px 64px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, letterSpacing: 4 }}>
          <span>FLK / 001</span>
          <span>1,000 PORTRAITS</span>
        </div>
        <div style={{ display: "flex", fontSize: 148, fontWeight: 800, letterSpacing: -6, lineHeight: 0.86 }}>
          FLOIKA
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28 }}>
          <span>The yellow room.</span>
          <span>Mint coming soon</span>
        </div>
      </div>
    ),
    { ...size },
  );
}

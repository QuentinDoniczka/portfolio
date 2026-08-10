import { ImageResponse } from "next/og";
import { OG_IMAGE, SITE_NAME, SITE_TAGLINE } from "@/content/site";

export const alt = OG_IMAGE.alt;
export const size = { width: OG_IMAGE.width, height: OG_IMAGE.height };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-start",
          gap: 24,
          padding: 96,
          background: "#0a0a0a",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 72,
            height: 72,
            borderRadius: 16,
            background: "#4f46e5",
            color: "#ffffff",
            fontSize: 40,
            fontWeight: 700,
          }}
        >
          O
        </div>
        <div style={{ display: "flex", fontSize: 72, fontWeight: 700, color: "#ededed" }}>
          {SITE_NAME}
        </div>
        <div style={{ display: "flex", fontSize: 32, color: "#a1a1aa" }}>{SITE_TAGLINE}</div>
      </div>
    ),
    { ...size },
  );
}

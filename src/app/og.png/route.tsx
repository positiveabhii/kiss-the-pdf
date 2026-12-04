import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";
import { PDF_TOOL_COUNT, TOOL_COUNT } from "@/lib/site-facts";
import { ogFonts } from "@/lib/og-fonts";

const INK = "#15112E";
const CREAM = "#FFFBF2";
const VIOLET = "#5B3DF5";
const BUTTER = "#FFD45C";

/** Site-wide 1200×630 share card (the home page's), in the same chunky style as the app and blog covers. Counts come from site-facts. */
const CHIPS: { label: string; bg: string }[] = [
  { label: "Merge", bg: "#A9C8FF" },
  { label: "Compress", bg: "#7DD9D0" },
  { label: "Edit", bg: BUTTER },
  { label: "Sign", bg: "#FF9ECF" },
  { label: "Redact", bg: "#C9B8FF" },
  { label: "Convert", bg: "#FF9B85" },
];

export async function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: CREAM, color: INK, fontFamily: "Body", padding: 40, position: "relative" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            backgroundImage: "radial-gradient(rgba(21,17,46,0.14) 2px, transparent 2px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            position: "relative",
            background: "#FFFFFF",
            border: `5px solid ${INK}`,
            borderRadius: 32,
            boxShadow: `12px 12px 0 0 ${INK}`,
            padding: "44px 56px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: "Display", fontSize: 34, fontWeight: 800 }}>
            <div
              style={{
                display: "flex",
                width: 58,
                height: 58,
                borderRadius: 14,
                background: BUTTER,
                border: `4px solid ${INK}`,
                boxShadow: `4px 4px 0 0 ${INK}`,
                alignItems: "center",
                justifyContent: "center",
                fontSize: 22,
              }}
            >
              KP
            </div>
            {siteConfig.name}
            <div
              style={{
                display: "flex",
                marginLeft: "auto",
                padding: "8px 18px",
                borderRadius: 999,
                border: `3px solid ${INK}`,
                background: "#9BE8C8",
                fontSize: 20,
                letterSpacing: 2,
              }}
            >
              {TOOL_COUNT} FREE TOOLS
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", fontFamily: "Display", fontWeight: 800, lineHeight: 0.95, letterSpacing: -2 }}>
            <div style={{ display: "flex", fontSize: 84 }}>{`${PDF_TOOL_COUNT} PDF TOOLS.`}</div>
            <div style={{ display: "flex", alignItems: "center", fontSize: 84, marginTop: 10 }}>
              NOTHING
              <div
                style={{
                  display: "flex",
                  flexShrink: 0,
                  marginLeft: 22,
                  padding: "0 16px",
                  background: BUTTER,
                  border: `5px solid ${INK}`,
                  boxShadow: `6px 6px 0 0 ${INK}`,
                  transform: "rotate(-2deg)",
                }}
              >
                UPLOADED
              </div>
              <div style={{ display: "flex", flexShrink: 0, marginLeft: 2 }}>.</div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {CHIPS.map((c) => (
              <div
                key={c.label}
                style={{
                  display: "flex",
                  padding: "8px 16px",
                  borderRadius: 12,
                  border: `3px solid ${INK}`,
                  background: c.bg,
                  fontFamily: "Display",
                  fontSize: 22,
                  fontWeight: 800,
                }}
              >
                {c.label}
              </div>
            ))}
            <div style={{ display: "flex", marginLeft: "auto", fontSize: 22, fontWeight: 600, color: VIOLET }}>No upload · No sign-up</div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: await ogFonts() }
  );
}

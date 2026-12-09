import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";
import { tools } from "@/config/tools";
import { toolVariants } from "@/config/tool-variants";
import { categoryStyle } from "@/config/category-style";
import { categoryHeading } from "@/config/category-copy";
import { ogFonts } from "@/lib/og-fonts";

const INK = "#15112E";
const CREAM = "#FFFBF2";
const VIOLET = "#5B3DF5";

/** Every tool and preset page gets its own 1200×630 share card at /og/<slug>.png (see toolOgImage in lib/seo), made at build time. */
type Card = { name: string; description: string; category: string };

function cards(): Map<string, Card> {
  const map = new Map<string, Card>();
  for (const t of tools) map.set(t.id, { name: t.name, description: t.description, category: t.category });
  for (const v of toolVariants) {
    const base = tools.find((t) => t.id === v.baseToolId);
    if (base) map.set(v.slug, { name: v.definition.name, description: v.definition.description, category: base.category });
  }
  return map;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return [...cards().keys()].map((slug) => ({ slug: `${slug}.png` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const card = cards().get(slug.replace(/\.png$/, ""));
  if (!card) return new Response("Not found", { status: 404 });

  const style = categoryStyle(card.category);
  const nameSize = card.name.length > 30 ? 64 : card.name.length > 20 ? 80 : 96;
  const description = card.description.length > 140 ? `${card.description.slice(0, 137).trimEnd()}…` : card.description;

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
            overflow: "hidden",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "28px 48px", background: style.hex, borderBottom: `5px solid ${INK}` }}>
            <div
              style={{
                display: "flex",
                padding: "6px 16px",
                borderRadius: 999,
                border: `3px solid ${INK}`,
                background: "#FFFFFF",
                fontFamily: "Display",
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: 2,
                textTransform: "uppercase",
              }}
            >
              {categoryHeading(card.category)}
            </div>
            <div style={{ display: "flex", marginLeft: "auto", fontFamily: "Display", fontSize: 30, fontWeight: 800 }}>{siteConfig.name}</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", padding: "0 48px", gap: 20 }}>
            <div style={{ display: "flex", fontFamily: "Display", fontWeight: 800, fontSize: nameSize, lineHeight: 1, letterSpacing: -2 }}>{card.name}</div>
            <div style={{ display: "flex", fontSize: 30, lineHeight: 1.3, color: "#3B3656" }}>{description}</div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "0 48px 36px" }}>
            {["Free", "No upload", "No sign-up"].map((label) => (
              <div
                key={label}
                style={{ display: "flex", padding: "8px 16px", borderRadius: 12, border: `3px solid ${INK}`, background: CREAM, fontFamily: "Display", fontSize: 22, fontWeight: 800 }}
              >
                {label}
              </div>
            ))}
            <div style={{ display: "flex", marginLeft: "auto", fontSize: 22, fontWeight: 600, color: VIOLET }}>Runs in your browser</div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: await ogFonts() }
  );
}

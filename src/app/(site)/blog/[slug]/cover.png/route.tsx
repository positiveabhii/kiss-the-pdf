import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";

import { siteConfig } from "@/config/site";
import { ogFonts } from "@/lib/og-fonts";
import { CATEGORY_STYLE, getPost, posts } from "@/content/blog";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

const INK = "#15112E";
const CREAM = "#FFFBF2";
const VIOLET = "#5B3DF5";
const BUTTER = "#FFD45C";

/** 1200×630 cover for a blog post: used as the hero image and the OG/Twitter card. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const style = CATEGORY_STYLE[post.category];
  const titleSize = post.title.length > 70 ? 52 : post.title.length > 48 ? 60 : 70;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: CREAM,
          color: INK,
          fontFamily: "Body",
          padding: 40,
          position: "relative",
        }}
      >
        {/* Dot grid */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            backgroundImage: "radial-gradient(rgba(21,17,46,0.14) 2px, transparent 2px)",
            backgroundSize: "28px 28px",
          }}
        />

        {/* Main panel in the category colour */}
        <div
          style={{
            display: "flex",
            width: "100%",
            height: "100%",
            position: "relative",
            background: style.hex,
            border: `5px solid ${INK}`,
            borderRadius: 32,
            boxShadow: `12px 12px 0 0 ${INK}`,
            padding: "48px 56px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 700 }}>
            <div style={{ display: "flex" }}>
              <div
                style={{
                  display: "flex",
                  padding: "8px 18px",
                  borderRadius: 999,
                  border: `3px solid ${INK}`,
                  background: "#FFFFFF",
                  boxShadow: `4px 4px 0 0 ${INK}`,
                  fontFamily: "Display",
                  fontSize: 22,
                  fontWeight: 800,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                }}
              >
                {post.category}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ display: "flex", fontFamily: "Display", fontSize: titleSize, fontWeight: 800, lineHeight: 1.04, letterSpacing: -2 }}>
                {post.title}
              </div>
              <div style={{ display: "flex", fontSize: 28, fontWeight: 600, letterSpacing: -0.3, lineHeight: 1.3, color: "#3B3660" }}>{post.coverLine}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: "Display", fontSize: 26, fontWeight: 800 }}>
              <div
                style={{
                  display: "flex",
                  width: 46,
                  height: 46,
                  borderRadius: 12,
                  background: BUTTER,
                  border: `3px solid ${INK}`,
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 18,
                }}
              >
                KP
              </div>
              {siteConfig.name}
              <div style={{ display: "flex", fontFamily: "Body", fontSize: 20, fontWeight: 600, color: "#3B3660", marginLeft: 6 }}>
                Free · No upload · No sign-up
              </div>
            </div>
          </div>
        </div>

        {/* Chunky document illustration */}
        <div style={{ display: "flex", position: "absolute", right: 96, top: 130 }}>
          <div
            style={{
              display: "flex",
              width: 240,
              height: 310,
              background: style.softHex,
              border: `4px solid ${INK}`,
              borderRadius: 18,
              transform: "rotate(-8deg)",
              position: "absolute",
              left: -34,
              top: 14,
            }}
          />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: 240,
              height: 310,
              background: "#FFFFFF",
              border: `4px solid ${INK}`,
              borderRadius: 18,
              boxShadow: `10px 10px 0 0 ${INK}`,
              padding: 26,
              gap: 13,
            }}
          >
            <div style={{ display: "flex", fontFamily: "Display", fontSize: 38, fontWeight: 800, color: VIOLET }}>{style.glyph}</div>
            {[92, 100, 74, 100, 62, 86].map((w, i) => (
              <div
                key={i}
                style={{ display: "flex", height: 11, width: `${w}%`, borderRadius: 6, background: i === 2 ? BUTTER : "#E6E1D3" }}
              />
            ))}
            <div
              style={{
                display: "flex",
                marginTop: "auto",
                alignSelf: "flex-end",
                padding: "6px 14px",
                borderRadius: 10,
                background: INK,
                color: "#FFFFFF",
                fontFamily: "Display",
                fontSize: 18,
                fontWeight: 800,
              }}
            >
              PDF
            </div>
          </div>
          {/* Sticker */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              position: "absolute",
              right: -40,
              top: -44,
              width: 108,
              height: 108,
              borderRadius: 999,
              background: BUTTER,
              border: `4px solid ${INK}`,
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "Display",
              fontWeight: 800,
              lineHeight: 1,
              transform: "rotate(10deg)",
            }}
          >
            <div style={{ display: "flex", fontSize: 30, letterSpacing: -1 }}>0 B</div>
            <div style={{ display: "flex", fontSize: 12, letterSpacing: 1, marginTop: 4 }}>UPLOADED</div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: await ogFonts() }
  );
}

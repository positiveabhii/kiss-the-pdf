"use client";

import { useMemo, useState } from "react";
import { Field, Select, TextArea, TextInput } from "@/features/tools/core/ui";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

function escAttr(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export default function MetaTagGenerator({ focus = "all" }: { focus?: "all" | "og" | "twitter" }) {
  const t = useT();
  const [title, setTitle] = useState("Free Browser PDF Compressor & Converter");
  const [description, setDescription] = useState(
    "Compress, merge, split and convert PDFs fast in your browser with complete privacy and zero file uploads."
  );
  const [url, setUrl] = useState("https://kissthepdf.space/");
  const [image, setImage] = useState("https://kissthepdf.space/og.png");
  const [siteName, setSiteName] = useState("KissThePDF");
  const [robots, setRobots] = useState("index, follow");
  const [twitterCard, setTwitterCard] = useState("summary_large_image");
  const [twitterSite, setTwitterSite] = useState("@kissthepdf");

  const code = useMemo(() => {
    const lines: string[] = [];
    if (focus === "all") {
      lines.push(`<title>${escAttr(title)}</title>`);
      lines.push(`<meta name="description" content="${escAttr(description)}" />`);
      lines.push(`<meta name="robots" content="${escAttr(robots)}" />`);
      if (url.trim()) lines.push(`<link rel="canonical" href="${escAttr(url.trim())}" />`);
    }
    if (focus === "all" || focus === "og") {
      lines.push(`<meta property="og:type" content="website" />`);
      lines.push(`<meta property="og:site_name" content="${escAttr(siteName)}" />`);
      lines.push(`<meta property="og:title" content="${escAttr(title)}" />`);
      lines.push(`<meta property="og:description" content="${escAttr(description)}" />`);
      if (url.trim()) lines.push(`<meta property="og:url" content="${escAttr(url.trim())}" />`);
      if (image.trim()) lines.push(`<meta property="og:image" content="${escAttr(image.trim())}" />`);
    }
    if (focus === "all" || focus === "twitter") {
      lines.push(`<meta name="twitter:card" content="${escAttr(twitterCard)}" />`);
      if (twitterSite.trim()) lines.push(`<meta name="twitter:site" content="${escAttr(twitterSite.trim())}" />`);
      lines.push(`<meta name="twitter:title" content="${escAttr(title)}" />`);
      lines.push(`<meta name="twitter:description" content="${escAttr(description)}" />`);
      if (image.trim()) lines.push(`<meta name="twitter:image" content="${escAttr(image.trim())}" />`);
    }
    return lines.join("\n");
  }, [focus, title, description, url, image, siteName, robots, twitterCard, twitterSite]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title={msg("Page & social metadata")}>
        <div className="space-y-3">
          <Field label={t("Title ({count} chars · ideal 50–60)", { count: title.length })} htmlFor="mt-title">
            <TextInput id="mt-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field label={t("Description ({count} chars · ideal 120–155)", { count: description.length })} htmlFor="mt-desc">
            <TextArea id="mt-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Canonical / og:url" htmlFor="mt-url">
              <TextInput id="mt-url" value={url} onChange={(e) => setUrl(e.target.value)} />
            </Field>
            <Field label={msg("Social image URL")} htmlFor="mt-img">
              <TextInput id="mt-img" value={image} onChange={(e) => setImage(e.target.value)} />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label={msg("Site name")} htmlFor="mt-site">
              <TextInput id="mt-site" value={siteName} onChange={(e) => setSiteName(e.target.value)} />
            </Field>
            <Field label={msg("Robots directive")} htmlFor="mt-robots">
              <Select
                id="mt-robots"
                value={robots}
                onChange={setRobots}
                options={[
                  { value: "index, follow", label: "index, follow" },
                  { value: "noindex, follow", label: "noindex, follow" },
                  { value: "noindex, nofollow", label: "noindex, nofollow" },
                ]}
              />
            </Field>
            <Field label={msg("Twitter card")} htmlFor="mt-tw">
              <Select
                id="mt-tw"
                value={twitterCard}
                onChange={setTwitterCard}
                options={[
                  { value: "summary_large_image", label: "summary_large_image" },
                  { value: "summary", label: "summary" },
                ]}
              />
            </Field>
          </div>
          <Field label={msg("Twitter @handle")} htmlFor="mt-twh">
            <TextInput id="mt-twh" value={twitterSite} onChange={(e) => setTwitterSite(e.target.value)} />
          </Field>
        </div>
      </Panel>

      <div className="space-y-3">
        <Panel title={msg("Google & social snippet preview")}>
          <div className="rounded-lg border border-ink/15 bg-white p-3">
            <div className="truncate font-mono text-xs text-ink-muted">{url || "https://example.com/"}</div>
            <div className="mt-0.5 truncate font-display text-base font-bold text-violet">{title || t("Untitled Page")}</div>
            <div className="mt-1 line-clamp-2 text-xs text-ink-soft">{description}</div>
          </div>
        </Panel>

        <Panel title={msg("HTML meta tags")} actions={<CopyButton text={code} label={msg("Copy HTML")} />}>
          <pre className="kp-scroll max-h-[300px] overflow-auto rounded-lg border-2 border-ink bg-cream p-3 font-mono text-xs text-ink">{code}</pre>
        </Panel>
      </div>
    </div>
  );
}

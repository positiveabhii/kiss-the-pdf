import { describe, expect, it } from "vitest";
import * as lucide from "lucide-react";
import { securityKitTools } from "@/config/toolsets/security";
import { tools } from "@/config/tools";
import { CONTENT_SECURITY_POLICY } from "@/lib/security-headers";
import { secureTools } from "../registry";

/** The page-copy rules from src/features/tools/kit/README.md, for the P2P File Transfer page. */
const words = (s = "") => s.trim().split(/\s+/).length;

describe("P2P File Transfer definition", () => {
  const d = securityKitTools.find((t) => t.id === "p2p-file-transfer")!;

  it("is registered once, in the Privacy category", () => {
    expect(d).toBeTruthy();
    expect(tools.filter((t) => t.id === d.id)).toHaveLength(1);
    expect(secureTools[d.id]).toBeTypeOf("function");
    expect(d.href).toBe(`/${d.id}`);
    expect(d.category).toBe("Privacy");
  });

  it("follows the SEO rules", () => {
    expect(d.seoTitle.length).toBeLessThanOrEqual(48);
    expect(d.seoDescription.length).toBeGreaterThanOrEqual(110);
    expect(d.seoDescription.length).toBeLessThanOrEqual(140);
    expect(d.keywords!.length).toBeGreaterThanOrEqual(6);
    expect(d.keywords!.length).toBeLessThanOrEqual(10);
    expect(words(d.introParagraph)).toBeGreaterThanOrEqual(130);
    expect(words(d.introParagraph)).toBeLessThanOrEqual(200);
    expect(d.howTo!.steps.length).toBeGreaterThanOrEqual(3);
    expect(d.howTo!.steps.length).toBeLessThanOrEqual(4);
    expect(d.faqs!.length).toBeGreaterThanOrEqual(4);
    expect(d.faqs!.length).toBeLessThanOrEqual(6);
    expect((lucide as Record<string, unknown>)[d.icon]).toBeTruthy();
    const ids = new Set(tools.map((t) => t.id));
    for (const r of d.relatedTools ?? []) expect(ids.has(r), r).toBe(true);
    for (const f of d.faqs!) for (const m of f.answer.matchAll(/\]\(\/([a-z0-9-]+)\)/g)) expect(ids.has(m[1]), m[1]).toBe(true);
  });

  it("can reach the signaling relays under the site's CSP", () => {
    const connect = CONTENT_SECURITY_POLICY.split("; ").find((x) => x.startsWith("connect-src"))!;
    expect(connect.split(" ")).toContain("wss:");
  });
});

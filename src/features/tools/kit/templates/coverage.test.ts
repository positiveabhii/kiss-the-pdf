import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { tools } from "@/config/tools";
import type { TemplateCoverage } from "./coverage-types";
import { coverage as business } from "./coverage/business";
import { coverage as designFonts } from "./coverage/design-fonts";
import { coverage as socialTextEveryday } from "./coverage/social-text-everyday";
import { coverage as dataDevPdf } from "./coverage/data-dev-pdf";
import { coverage as resume } from "./coverage/resume";
import { coverage as prompts } from "./coverage/prompts";
import { coverage as images } from "./coverage/images";
import { coverage as audio } from "./coverage/audio";
import { coverage as video } from "./coverage/video";
import { coverage as focus } from "./coverage/focus";

const ROOT = resolve(__dirname, "../../../../..");
const AREAS: Record<string, Record<string, TemplateCoverage>> = { business, designFonts, socialTextEveryday, dataDevPdf, resume, prompts, images, audio, video, focus };
const MIN_TEMPLATES = 20;

describe("template coverage", () => {
  const seen = new Map<string, string>();
  for (const [area, map] of Object.entries(AREAS)) for (const id of Object.keys(map)) {
    it(`${id} is covered once (${area})`, () => {
      expect(seen.get(id), `${id} is listed in both ${seen.get(id)} and ${area}`).toBeUndefined();
      seen.set(id, area);
    });
  }

  it("every tool on the site has a template decision", () => {
    const all = Object.assign({}, ...Object.values(AREAS)) as Record<string, TemplateCoverage>;
    const missing = tools.map((t) => t.id).filter((id) => !(id in all));
    expect(missing, `tools without a template decision: ${missing.join(", ")}`).toEqual([]);
  });

  it("coverage lists no unknown tool ids", () => {
    const ids = new Set(tools.map((t) => t.id));
    const unknown = Object.values(AREAS).flatMap((m) => Object.keys(m)).filter((id) => !ids.has(id));
    expect(unknown).toEqual([]);
  });

  for (const map of Object.values(AREAS)) for (const [id, c] of Object.entries(map)) {
    if (!("templates" in c)) continue;
    it(`${id} ships at least ${MIN_TEMPLATES} templates defined in ${c.source}`, () => {
      expect(c.templates).toBeGreaterThanOrEqual(MIN_TEMPLATES);
      const file = resolve(ROOT, c.source);
      expect(existsSync(file), `${c.source} does not exist`).toBe(true);
      const ids = readFileSync(file, "utf8").match(/\bid:\s*["'`]/g) ?? [];
      expect(ids.length, `${c.source} defines fewer template ids than claimed`).toBeGreaterThanOrEqual(c.templates);
    });
  }
});

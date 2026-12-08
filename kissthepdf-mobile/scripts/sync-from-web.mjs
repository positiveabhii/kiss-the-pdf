#!/usr/bin/env node
/**
 * Copies the website's pure TypeScript logic (and its Vitest tests) into
 * src/web/, mirroring the path under kissthepdf-web/src/, and regenerates the
 * tool index snapshot (src/registry/web-tools.json).
 *
 * The mobile app never imports from ../kissthepdf-web at build time: the web
 * and mobile packages stay independent. Run this script by hand when the web
 * logic changes, then run `npm test` and `npm run typecheck`.
 *
 *   node scripts/sync-from-web.mjs            # copy files + regenerate index
 *   node scripts/sync-from-web.mjs --check    # report files that differ, change nothing
 *
 * Every copied file starts with a provenance header. A file with a line that
 * starts with "// @mobile-adapted" was changed by hand for React Native and is never
 * overwritten; the script only warns when its web original has changed.
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const MOBILE = resolve(here, "..");
const WEB = resolve(MOBILE, "../kissthepdf-web");
const WEB_SRC = join(WEB, "src");
const OUT = join(MOBILE, "src/web");
const CHECK = process.argv.includes("--check");

/** Files copied verbatim (plus the import rewrites below), relative to kissthepdf-web/src. */
const FILES = [
  // shared PDF helpers
  "features/pdf/utils/sanitize-filename.ts",
  "features/pdf/utils/page-range-parser.ts",
  "features/pdf/utils/format-file-size.ts",
  "features/tools/core/pdf-io.ts",
  // organize / pages / enhance / forms (pdf-lib only)
  ...dir("features/tools/organization/ops"),
  ...dir("features/tools/pages/ops"),
  "features/tools/enhancement/ops/page-draw.ts",
  "features/tools/enhancement/ops/stamp-text.ts",
  "features/tools/enhancement/ops/stamp-text.test.ts",
  "features/tools/enhancement/ops/watermark.ts",
  "features/tools/enhancement/ops/content-parser.ts",
  ...dir("features/tools/forms/ops"),
  "features/tools/convert/ops/layout.ts",
  "features/tools/convert/ops/images-pdf.ts",
  // business documents + calculators
  "features/tools/business/words/words.ts",
  "features/tools/business/words/words.test.ts",
  "features/tools/business/doc/model.ts",
  "features/tools/business/doc/model.test.ts",
  "features/tools/business/doc/templates.ts",
  "features/tools/business/doc/samples.ts",
  "features/tools/business/doc/pdf.ts",
  "features/tools/business/commerce/formulas.ts",
  "features/tools/business/commerce/formulas.test.ts",
  "features/tools/business/commerce/gst-rates.ts",
  "features/tools/business/commerce/gst-rates.test.ts",
  "features/tools/business/commerce/defaults.ts",
  "features/tools/business/finance/formulas.ts",
  "features/tools/business/finance/formulas.test.ts",
  "features/tools/business/finance/shared.ts",
  // resume
  "features/tools/resume/model.ts",
  "features/tools/resume/model.test.ts",
  "features/tools/resume/layout.ts",
  "features/tools/resume/fonts.ts",
  "features/tools/resume/pdf.ts",
  "features/tools/resume/examples.ts",
  "features/tools/resume/checks.ts",
  "features/tools/resume/templates.ts",
  // utilities / everyday
  ...["age", "body", "expr", "grades", "health", "math", "practical", "resistor", "roman", "units"].map((n) => `features/tools/utilities/${n}.ts`),
  "features/tools/utilities/expr.test.ts",
  "features/tools/utilities/math.test.ts",
  "features/tools/utilities/units.test.ts",
  "features/tools/utilities/other.test.ts",
  ...["date-core", "tz-core", "qr-core", "random-core", "text-core"].flatMap((n) => [`features/tools/everyday/${n}.ts`, `features/tools/everyday/${n}.test.ts`]),
  "features/tools/everyday/timer-core.ts",
  "features/tools/everyday/time-core.ts",
  // text
  ...["clean-core", "extract-core", "flip-core", "lines-core", "plain-core", "readability-core", "repeat-core", "replace-core", "sort-core"].map((n) => `features/tools/text/${n}.ts`),
  "features/tools/text/lines.test.ts",
  "features/tools/text/html-parse.ts",
  "features/tools/fonts/fancy-text.ts",
  "features/tools/fonts/fancy-text.test.ts",
  // developer
  ...["base-core", "base32-core", "case-core", "cipher-core", "codepoint-core", "escape-core", "json-core", "morse-core", "slug-core", "time-core", "whitespace-core", "jwt-core", "diff-core", "id-core", "encoding-core", "inspect-core", "regex-core"].map((n) => `features/tools/developer/${n}.ts`),
  ...["base32-core", "case-core", "cipher-core", "codepoint-core", "escape-core", "morse-core", "slug-core", "whitespace-core", "jwt-core", "diff-core", "encoding-core", "inspect-core", "regex-core"].map((n) => `features/tools/developer/${n}.test.ts`),
  // security generators
  "features/tools/secure/random.ts",
  "features/tools/secure/bytes.ts",
  "features/tools/secure/generators.ts",
  "features/tools/secure/generators.test.ts",
  "features/tools/secure/eff-wordlist.ts",
  "features/tools/secure/strength.ts",
  "features/tools/secure/strength-dict.ts",
  "features/tools/secure/strength.test.ts",
  // data
  "features/tools/data/stats/stats-core.ts",
  "features/tools/data/stats/stats-core.test.ts",
  // design
  "features/tools/design/calc-core.ts",
  "features/tools/design/calc-core.test.ts",
  "features/tools/design/color.ts",
  "features/tools/design/color.test.ts",
  "features/tools/design/type-core.ts",
  // prompts
  "features/tools/prompts/prompt-core.ts",
  "features/tools/prompts/prompt-library-data.ts",
  // exam / ID use cases (official sources and dates kept verbatim)
  "content/use-cases/use-cases.json",
  // calculator screens (web CalculatorTool schema; the mobile kit implements the same props)
  ...[
    "utilities/EmiCalculator", "utilities/AgeCalculator", "utilities/QuadraticSolver", "utilities/ModuloCalculator", "utilities/GcdLcmCalculator",
    "utilities/PrimeChecker", "utilities/FuelCostCalculator", "utilities/PercentageCalculator", "utilities/ExponentCalculator", "utilities/IdealWeightCalculator",
    "utilities/PaceCalculator", "utilities/RomanNumeralConverter", "utilities/RatioCalculator", "utilities/GradeCalculator", "utilities/FractionCalculator",
    "utilities/CgpaCalculator", "utilities/LogarithmCalculator", "utilities/CalorieCalculator", "utilities/WaterIntakeCalculator", "utilities/BodyFatCalculator",
    "utilities/ProportionCalculator", "utilities/BmiCalculator",
    "everyday/AddSubtractDays", "everyday/DateDifferenceCalculator", "everyday/DurationCalculator", "everyday/DayOfWeekCalculator", "everyday/WeekNumberCalculator",
    "business/commerce/BreakEvenCalculator", "business/commerce/CpmCalculator", "business/commerce/RevenueProjectionCalculator", "business/commerce/RoiCalculator",
    "business/commerce/FreelanceRateCalculator", "business/commerce/MarkupCalculator", "business/commerce/CpcCalculator", "business/commerce/ProfitMarginCalculator",
    "business/commerce/CommissionCalculator", "business/commerce/RoasCalculator", "business/commerce/ConversionRateCalculator", "business/commerce/CtrCalculator",
    "business/commerce/SalaryCalculator",
    "business/finance/SimpleInterestCalculator", "business/finance/CompoundInterestCalculator", "business/finance/PpfCalculator", "business/finance/TipCalculator",
    "business/finance/FdCalculator", "business/finance/MortgageCalculator", "business/finance/InflationCalculator", "business/finance/RdCalculator",
    "business/finance/SipCalculator", "business/finance/SavingsGoalCalculator", "business/finance/CagrCalculator", "business/finance/LumpsumCalculator",
    "design/GoldenRatioCalculator", "design/ImageResolutionCalculator", "design/AspectRatioCalculator",
  ].map((n) => `features/tools/${n}.tsx`),
];

/** Import specifiers rewritten in copied files (first match wins). */
const REWRITES = [
  [/from "pdf-lib"/g, 'from "@cantoo/pdf-lib"'],
  [/import\("pdf-lib"\)/g, 'import("@cantoo/pdf-lib")'],
  [/"@\/features\/tools\/kit\/CalculatorTool"/g, '"@/kit/CalculatorTool"'],
  [/"@\/features\/tools\/kit\/format"/g, '"@/kit/format"'],
  [/"@\/features\/tools\/kit\/templates\/TemplateGallery"/g, '"@/kit/template-types"'],
  [/"@\/features\/pdf\/components\/shared\/SegmentedControl"/g, '"@/ui/SegmentedControl"'],
  [/"\.\/MultiCalc"/g, '"@/kit/MultiCalc"'],
  [/"\.\/ModeCalculator"/g, '"@/kit/ModeCalculator"'],
  [/"@\/features\//g, '"@web/features/'],
  [/"@\/content\//g, '"@web/content/'],
];

function dir(rel) {
  const abs = join(WEB_SRC, rel);
  return execFileSync("ls", [abs]).toString().trim().split("\n").filter((f) => /\.(ts|tsx)$/.test(f)).map((f) => `${rel}/${f}`);
}

const sha = (s) => createHash("sha256").update(s).digest("hex").slice(0, 12);

function header(rel, source) {
  return `// Copied from kissthepdf-web/src/${rel} by scripts/sync-from-web.mjs (source sha256 ${sha(source)}).\n// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.\n`;
}

let copied = 0, unchanged = 0, adaptedStale = 0, missing = 0;
for (const rel of FILES) {
  const src = join(WEB_SRC, rel);
  if (!existsSync(src)) {
    console.warn(`missing in web: ${rel}`);
    missing++;
    continue;
  }
  const source = readFileSync(src, "utf8");
  const dest = join(OUT, rel);
  const existing = existsSync(dest) ? readFileSync(dest, "utf8") : null;
  if (existing && /^\/\/ @mobile-adapted/m.test(existing)) {
    if (!existing.includes(sha(source))) {
      console.warn(`adapted copy may be stale (web changed): src/web/${rel}`);
      adaptedStale++;
    }
    continue;
  }
  let body = source;
  if (rel.endsWith(".json")) {
    // JSON can't hold a comment; provenance lives in src/web/README.md.
  } else {
    for (const [re, to] of REWRITES) body = body.replace(re, to);
    body = header(rel, source) + body;
  }
  if (existing === body) {
    unchanged++;
    continue;
  }
  if (CHECK) {
    console.log(`differs: src/web/${rel}`);
    copied++;
    continue;
  }
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, body);
  copied++;
}
console.log(`${CHECK ? "would copy" : "copied"} ${copied}, unchanged ${unchanged}, adapted+stale ${adaptedStale}, missing ${missing}`);

// Tool index snapshot: id, name, description, category, keywords for all web tools + prompt titles.
if (!CHECK) {
  const dump = join(MOBILE, "scripts/dump-web-tool-index.mts");
  const out = join(MOBILE, "src/registry/web-tools.json");
  execFileSync("npx", ["-y", "tsx", "--tsconfig", "./tsconfig.json", dump, out], { cwd: WEB, stdio: "inherit" });
  console.log(`wrote ${relative(MOBILE, out)}`);
}

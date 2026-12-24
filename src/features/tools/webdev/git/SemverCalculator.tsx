"use client";

import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import { Checkbox, Field, Notice, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { errorText } from "../ui-error";
import {
  compare,
  describeRange,
  diff,
  explainCompare,
  explainInvalid,
  explainRange,
  format,
  inc,
  maxSatisfying,
  parse,
  parseRange,
  RELEASE_TYPES,
  satisfies,
  type SemVer,
} from "./semver-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Tab = "range" | "compare" | "bump" | "parse";

const SAMPLE_VERSIONS = ["1.2.2", "1.2.3", "1.2.10", "1.3.0-beta.1", "1.9.0", "2.0.0-rc.1", "2.0.0", "2.1.4"].join("\n");

const RANGE_EXAMPLES = ["^1.2.3", "~1.2.3", "1.x", ">=1.2.7 <2.0.0", "1.2.3 - 2.0.0", "^0.2.3", "^1.2.3-beta.1 || >=2.1.0"];

function VersionError({ input }: { input: string }) {
  const t = useT();
  return <Notice tone="error">{explainInvalid(input, t)}</Notice>;
}

function RangeTab() {
  const t = useT();
  const [range, setRange] = useState("^1.2.3");
  const [versions, setVersions] = useState(SAMPLE_VERSIONS);
  const [includePre, setIncludePre] = useState(false);

  const parsed = useMemo(() => {
    try {
      return { range: parseRange(range, includePre), error: null };
    } catch (e) {
      return { range: null, error: errorText(t, e) };
    }
  }, [range, includePre, t]);

  const rows = useMemo(() => {
    return versions
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((raw) => {
        const v = parse(raw);
        return { raw, v, ok: v && parsed.range ? satisfies(v, parsed.range) : false };
      });
  }, [versions, parsed.range]);

  const valid = rows.filter((r) => r.v).map((r) => r.v as SemVer);
  const best = parsed.range ? maxSatisfying(valid, parsed.range) : null;
  const matches = rows.filter((r) => r.ok).length;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <Field label={msg("Range")} htmlFor="semver-range" hint={msg("npm syntax: ^ ~ x * < <= > >= = hyphen ranges, || for OR")}>
          <TextInput id="semver-range" value={range} onChange={(e) => setRange(e.target.value)} className="font-mono" spellCheck={false} />
        </Field>
        <div className="flex flex-wrap gap-1.5">
          {RANGE_EXAMPLES.map((r) => (
            <button key={r} type="button" onClick={() => setRange(r)} className="rounded-md border-2 border-ink bg-cream px-2 py-0.5 font-mono text-[11.5px] font-bold text-ink hover:bg-butter-soft">
              {r}
            </button>
          ))}
        </div>
        <Checkbox id="semver-pre" label={msg("Include prereleases (npm --include-prerelease)")} checked={includePre} onChange={setIncludePre} />
        <Field label={msg("Versions to test (one per line)")} htmlFor="semver-list">
          <textarea
            id="semver-list"
            value={versions}
            onChange={(e) => setVersions(e.target.value)}
            spellCheck={false}
            rows={8}
            className="kp-scroll w-full resize-y rounded-lg border-2 border-ink bg-white p-2 font-mono text-[13px] text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
          />
        </Field>
      </div>

      <div className="min-w-0 space-y-3">
        {parsed.error ? (
          <Notice tone="error">{parsed.error}</Notice>
        ) : (
          <>
            <ResultHero
              label={t("Highest matching version")}
              value={best ? format(best) : t("None")}
              sub={rows.length === 1 ? t("{matches} of 1 version satisfy {range}", { matches, range: range.trim() || "*" }) : t("{matches} of {total} versions satisfy {range}", { matches, total: rows.length, range: range.trim() || "*" })}
              tone={best ? "bg-mint" : "bg-coral-soft"}
            />
            <Panel title={msg("Means")} actions={<CopyButton text={describeRange(parsed.range!)} label={msg("Copy comparators")} />}>
              <p className="break-all font-mono text-[13px] font-bold text-ink">{describeRange(parsed.range!)}</p>
              <ul className="mt-2 space-y-0.5 text-[13px] text-ink-soft">
                {explainRange(parsed.range!, t).map((line, i) => (
                  <li key={i}>
                    {i > 0 && <span className="font-bold text-ink">{t("or")} </span>}
                    {line}
                  </li>
                ))}
              </ul>
              {!includePre && <p className="mt-2 text-[11.5px] text-ink-muted">{t("Prereleases such as 2.0.0-beta only match when the range itself names a prerelease of the same major.minor.patch.")}</p>}
            </Panel>
            <Panel title={msg("Results")} bodyClassName="p-0">
              <ul className="kp-scroll max-h-[min(36vh,320px)] divide-y divide-ink/10 overflow-auto">
                {rows.map((r, i) => (
                  <li key={i} className="flex items-center gap-2 px-3 py-1.5 text-[13px]">
                    <span className={cn("inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 border-ink", !r.v ? "bg-butter-soft" : r.ok ? "bg-mint" : "bg-coral-soft")} aria-hidden="true">
                      {r.ok ? <Check size={12} /> : <X size={12} />}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-mono text-ink">{r.raw}</span>
                    <span className="shrink-0 text-[11.5px] font-bold text-ink-soft">{!r.v ? t("Not a valid version") : r.ok ? t("Satisfies") : t("Does not satisfy")}</span>
                  </li>
                ))}
                {!rows.length && <li className="px-3 py-3 text-sm text-ink-muted">{t("Add versions on the left to test them.")}</li>}
              </ul>
            </Panel>
          </>
        )}
      </div>
    </div>
  );
}

function CompareTab() {
  const t = useT();
  const [a, setA] = useState("1.0.0-beta.11");
  const [b, setB] = useState("1.0.0-rc.1");
  const [list, setList] = useState("1.10.0\n1.2.0\n1.0.0-alpha\n1.0.0\n1.0.0-alpha.1\n1.0.0-beta.2\n2.0.0-0");
  const va = parse(a);
  const vb = parse(b);
  const c = va && vb ? compare(va, vb) : 0;
  const sorted = useMemo(() => {
    const items = list.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
    const good = items.map((s) => ({ s, v: parse(s) })).filter((x) => x.v) as { s: string; v: SemVer }[];
    return { sorted: good.sort((x, y) => compare(x.v, y.v)).map((x) => x.s), bad: items.filter((s) => !parse(s)) };
  }, [list]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="space-y-3">
        <div className="grid gap-3 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm sm:grid-cols-2">
          <Field label={msg("Version A")} htmlFor="semver-a">
            <TextInput id="semver-a" value={a} onChange={(e) => setA(e.target.value)} className="font-mono" spellCheck={false} />
          </Field>
          <Field label={msg("Version B")} htmlFor="semver-b">
            <TextInput id="semver-b" value={b} onChange={(e) => setB(e.target.value)} className="font-mono" spellCheck={false} />
          </Field>
        </div>
        {!va && <VersionError input={a} />}
        {va && !vb && <VersionError input={b} />}
        {va && vb && (
          <>
            <ResultHero
              label={t("Result")}
              value={
                <span className="break-all font-mono text-[clamp(1.1rem,2.2vw,1.6rem)]">
                  {format(va)} {c < 0 ? "<" : c > 0 ? ">" : "="} {format(vb)}
                </span>
              }
              sub={c === 0 ? t("Equal precedence") : diff(va, vb) ? t("{which} is newer ({level} difference)", { which: c > 0 ? "A" : "B", level: diff(va, vb) as string }) : t("{which} is newer", { which: c > 0 ? "A" : "B" })}
            />
            <Notice>{explainCompare(va, vb, t)}</Notice>
          </>
        )}
      </div>
      <div className="grid min-w-0 gap-3 sm:grid-cols-2">
        <Panel title={msg("To sort")} bodyClassName="p-0">
          <textarea
            aria-label={t("Versions to sort")}
            value={list}
            onChange={(e) => setList(e.target.value)}
            spellCheck={false}
            className="kp-scroll h-[min(40vh,300px)] w-full resize-none bg-white p-3 font-mono text-[13px] text-ink focus:outline-none"
          />
        </Panel>
        <Panel title={msg("Sorted, oldest first")} bodyClassName="p-0" actions={<CopyButton text={sorted.sorted.join("\n")} />}>
          <pre className="kp-scroll h-[min(40vh,300px)] overflow-auto p-3 font-mono text-[13px] text-ink">{sorted.sorted.join("\n")}</pre>
        </Panel>
        {sorted.bad.length > 0 && (
          <div className="sm:col-span-2">
            <Notice tone="warning">{t("Skipped invalid: {list}", { list: sorted.bad.join(", ") })}</Notice>
          </div>
        )}
      </div>
    </div>
  );
}

function BumpTab() {
  const t = useT();
  const [version, setVersion] = useState("1.4.2");
  const [preid, setPreid] = useState("beta");
  const v = parse(version);
  const idOk = !preid || /^[0-9A-Za-z-]+$/.test(preid);
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <Field label={msg("Current version")} htmlFor="semver-bump">
          <TextInput id="semver-bump" value={version} onChange={(e) => setVersion(e.target.value)} className="font-mono" spellCheck={false} />
        </Field>
        <Field label={msg("Prerelease identifier")} htmlFor="semver-preid" hint={msg("Used by the pre* bumps, e.g. alpha, beta, rc. Leave empty for 1.2.3-0.")}>
          <TextInput id="semver-preid" value={preid} onChange={(e) => setPreid(e.target.value.trim())} className="font-mono" spellCheck={false} />
        </Field>
        {!v && <VersionError input={version} />}
        {!idOk && <Notice tone="error">{t("The identifier may only contain letters, digits and hyphens.")}</Notice>}
      </div>
      <Panel title={msg("Next versions")} bodyClassName="p-0">
        <div className="kp-scroll max-h-[min(55vh,460px)] overflow-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead className="sticky top-0 bg-butter-soft">
              <tr>
                {[msg("Bump"), msg("Result"), msg("npm command"), ""].map((h) => (
                  <th key={h} scope="col" className="border-b-2 border-ink px-3 py-2 font-display text-[11px] font-bold uppercase tracking-wide text-ink">
                    {h && t(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {v &&
                idOk &&
                RELEASE_TYPES.map((type) => {
                  const pre = type.startsWith("pre");
                  const out = format(inc(v, type, pre ? preid : ""));
                  const cmd = `npm version ${type}${pre && preid ? ` --preid=${preid}` : ""}`;
                  return (
                    <tr key={type} className="border-b border-ink/10 odd:bg-white even:bg-cream/60">
                      <td className="px-3 py-1.5 font-bold text-ink">{type}</td>
                      <td className="px-3 py-1.5 font-mono font-bold text-ink">{out}</td>
                      <td className="px-3 py-1.5 font-mono text-[12px] text-ink-soft">{cmd}</td>
                      <td className="px-2 py-1 text-right">
                        <CopyButton text={out} size="icon" label={t("Copy {type} version", { type })} />
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

function ParseTab() {
  const t = useT();
  const [version, setVersion] = useState("v2.0.0-rc.1+build.20261202");
  const v = parse(version);
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <Field label={msg("Version")} htmlFor="semver-parse" hint={msg("A leading v or = is accepted and dropped, as npm does.")}>
          <TextInput id="semver-parse" value={version} onChange={(e) => setVersion(e.target.value)} className="font-mono" spellCheck={false} />
        </Field>
        {v ? <Notice>{t("Valid Semantic Versioning 2.0.0.")}</Notice> : <VersionError input={version} />}
        {v && (
          <div className="space-y-1 text-[13px] text-ink-soft">
            <p>
              <span className="font-bold text-ink">{t("Stable release:")}</span> {v.prerelease.length ? t("No, this is a prerelease") : v.major === 0 ? t("No, 0.y.z is initial development") : t("Yes")}
            </p>
            <p>
              <span className="font-bold text-ink">{t("Next patch / minor / major:")}</span> <span className="font-mono">{format(inc(v, "patch"))} / {format(inc(v, "minor"))} / {format(inc(v, "major"))}</span>
              {v.prerelease.length > 0 && <span className="block text-[11.5px] text-ink-muted">{t("A prerelease bumps to its own release first, as npm version does.")}</span>}
            </p>
          </div>
        )}
      </div>
      <div className="min-w-0 space-y-3">
        {v && (
          <>
            <ResultHero label={t("Normalized")} value={<span className="break-all font-mono text-[clamp(1.2rem,2.6vw,1.9rem)]">{format(v, true)}</span>} sub={v.build.length ? t("Precedence version: {version} (build metadata ignored)", { version: format(v) }) : undefined} />
            <StatGrid
              columns={3}
              items={[
                { label: msg("Major"), value: String(v.major) },
                { label: msg("Minor"), value: String(v.minor) },
                { label: msg("Patch"), value: String(v.patch) },
                { label: msg("Prerelease"), value: v.prerelease.length ? v.prerelease.join(".") : t("none"), copy: v.prerelease.length > 0 },
                { label: msg("Build metadata"), value: v.build.length ? v.build.join(".") : t("none"), copy: v.build.length > 0 },
                { label: msg("Caret range"), value: `^${format(v)}` },
              ]}
            />
          </>
        )}
      </div>
    </div>
  );
}

/** Semantic version calculator: npm range checks, comparison, bumping and parsing. */
export default function SemverCalculator({ mode = "range" }: { mode?: string }) {
  const t = useT();
  const [tab, setTab] = useState<Tab>((["range", "compare", "bump", "parse"].includes(mode) ? mode : "range") as Tab);
  return (
    <div className="w-full space-y-4 text-left">
      <SegmentedControl
        label={msg("Tool")}
        size="sm"
        value={tab}
        onChange={setTab}
        options={[
          { value: "range", label: msg("Range check") },
          { value: "compare", label: msg("Compare & sort") },
          { value: "bump", label: msg("Bump") },
          { value: "parse", label: msg("Parse") },
        ]}
      />
      {tab === "range" && <RangeTab />}
      {tab === "compare" && <CompareTab />}
      {tab === "bump" && <BumpTab />}
      {tab === "parse" && <ParseTab />}
    </div>
  );
}

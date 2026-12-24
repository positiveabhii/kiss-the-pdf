"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Field, Notice, SecondaryButton } from "@/features/tools/core/ui";
import { num } from "@/features/tools/kit/format";
import { Panel, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { cumulative, gpa, UGC_GRADES, US_GRADES } from "./grades";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";
import { errorText } from "./user-error";

type Scale = "us4" | "ugc10" | "points";
type Row = { id: number; name: string; credits: string; grade: string };

const SCALES: Record<Scale, { label: string; max: number; grades?: typeof US_GRADES }> = {
  us4: { label: msg("4.0 letter grades"), max: 4, grades: US_GRADES },
  ugc10: { label: msg("10-point (UGC)"), max: 10, grades: UGC_GRADES },
  points: { label: msg("Grade points"), max: 10 },
};

const DEFAULTS: Record<Scale, string[]> = { us4: ["A", "B+", "A-", "B"], ugc10: ["A+", "O", "A", "B+"], points: ["9", "8", "8.5", "7"] };

const cell = "w-full min-w-0 rounded-lg border-2 border-ink bg-white px-2 py-1.5 text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-violet";

const makeRows = (scale: Scale, t: Translate): Row[] => [1, 2, 3, 4].map((number, i) => ({ id: i + 1, name: t("Course {number}", { number: String(number) }), credits: String([4, 3, 3, 2][i]), grade: DEFAULTS[scale][i] }));

export default function GpaCalculator() {
  const t = useT();
  const [scale, setScale] = useState<Scale>("us4");
  const [rows, setRows] = useState<Row[]>(() => makeRows("us4", t));
  const [nextId, setNextId] = useState(10);
  const [prevGpa, setPrevGpa] = useState("");
  const [prevCredits, setPrevCredits] = useState("");
  const s = SCALES[scale];
  const upd = (id: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const result = useMemo(() => {
    const courses = rows.map((r) => ({
      name: r.name,
      credits: Number(r.credits),
      points: s.grades ? (s.grades.find((g) => g.value === r.grade)?.points ?? NaN) : Number(r.grade),
    }));
    const bad = courses.find((c) => !(c.credits > 0) || !Number.isFinite(c.points) || c.points < 0 || c.points > s.max);
    if (bad) return { error: t('Check "{course}": credits must be a number above 0 and the grade must be on the {max}-point scale.', { course: bad.name || t("a course"), max: String(s.max) }) };
    try {
      const g = gpa(courses);
      const pg = Number(prevGpa);
      const pc = Number(prevCredits);
      const hasPrev = prevGpa.trim() !== "" && prevCredits.trim() !== "" && pg >= 0 && pg <= s.max && pc > 0;
      return { ...g, cum: hasPrev ? cumulative(pg, pc, g) : null, totalCredits: hasPrev ? pc + g.credits : g.credits };
    } catch (e) {
      return { error: errorText(e, t) };
    }
  }, [rows, s, prevGpa, prevCredits, t]);

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <div className="min-w-0 space-y-3">
        <SegmentedControl
          label={msg("Grading scale")}
          value={scale}
          onChange={(v) => {
            setScale(v);
            setRows(makeRows(v, t));
          }}
          size="sm"
          options={(Object.keys(SCALES) as Scale[]).map((k) => ({ value: k, label: SCALES[k].label }))}
        />
        <Panel
          title={msg("This term's courses")}
          actions={
            <SecondaryButton
              onClick={() => {
                setRows((rs) => [...rs, { id: nextId, name: t("Course {number}", { number: String(rs.length + 1) }), credits: "3", grade: s.grades ? s.grades[0].value : "" }]);
                setNextId((x) => x + 1);
              }}
            >
              <Plus size={13} /> {t("Course")}
            </SecondaryButton>
          }
        >
          <div className="kp-scroll max-h-[40vh] space-y-2 overflow-auto pr-1">
            <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,0.8fr)_minmax(0,1.3fr)_28px] gap-1.5 font-display text-[10.5px] font-bold uppercase tracking-[0.08em] text-ink-soft">
              <span>{t("Course")}</span>
              <span>{t("Credits")}</span>
              <span>{s.grades ? t("Grade") : t("Points (0–{max})", { max: String(s.max) })}</span>
              <span className="sr-only">{t("Remove")}</span>
            </div>
            {rows.map((r, i) => (
              <div key={r.id} className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,0.8fr)_minmax(0,1.3fr)_28px] items-center gap-1.5">
                <input aria-label={t("Course {number} name", { number: String(i + 1) })} className={cell} value={r.name} onChange={(e) => upd(r.id, { name: e.target.value })} />
                <input aria-label={t("Course {number} credits", { number: String(i + 1) })} inputMode="decimal" className={`${cell} font-mono`} value={r.credits} onChange={(e) => upd(r.id, { credits: e.target.value })} />
                {s.grades ? (
                  <select aria-label={t("Course {number} grade", { number: String(i + 1) })} className={cell} value={r.grade} onChange={(e) => upd(r.id, { grade: e.target.value })}>
                    {s.grades.map((g) => (
                      <option key={g.value} value={g.value}>
                        {t(g.label)}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input aria-label={t("Course {number} grade points", { number: String(i + 1) })} inputMode="decimal" className={`${cell} font-mono`} value={r.grade} onChange={(e) => upd(r.id, { grade: e.target.value })} />
                )}
                <button type="button" aria-label={t("Remove course {number}", { number: String(i + 1) })} onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))} className="rounded-md p-1 text-ink hover:bg-coral-soft">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title={msg("Previous terms (optional, for cumulative GPA)")}>
          <div className="grid grid-cols-2 gap-2">
            <Field label={t("Current CGPA (out of {max})", { max: String(s.max) })} htmlFor="gpa-prev">
              <input id="gpa-prev" inputMode="decimal" className={`${cell} font-mono`} value={prevGpa} onChange={(e) => setPrevGpa(e.target.value)} />
            </Field>
            <Field label={msg("Credits completed")} htmlFor="gpa-prevc">
              <input id="gpa-prevc" inputMode="decimal" className={`${cell} font-mono`} value={prevCredits} onChange={(e) => setPrevCredits(e.target.value)} />
            </Field>
          </div>
        </Panel>
      </div>
      <div className="min-w-0 space-y-3">
        {"error" in result ? (
          <Notice tone="warning">{result.error}</Notice>
        ) : (
          <>
            <ResultHero label={result.cum !== null ? msg("Cumulative GPA") : msg("Term GPA")} value={num(result.cum ?? result.gpa, 2)} sub={t("Out of {max} · {credits} credits", { max: String(s.max), credits: num(result.totalCredits, 1) })} />
            <StatGrid
              items={[
                { label: msg("Term GPA"), value: num(result.gpa, 3) },
                { label: msg("Term credits"), value: num(result.credits, 1) },
                { label: msg("Quality points"), value: num(result.qualityPoints, 2), hint: msg("Σ credits × grade points") },
                ...(scale !== "us4" ? [{ label: msg("× 9.5 percentage (indicative)"), value: `${num((result.cum ?? result.gpa) * 9.5, 2)}%` }] : []),
              ]}
            />
            <Notice>{t("GPA = Σ(credits × grade points) ÷ Σ credits. Courses with more credits count for more. Grade-point tables differ between schools (some give A+ 4.3 or use 5-point scales); choose Grade points to enter your own values.")}</Notice>
          </>
        )}
      </div>
    </div>
  );
}

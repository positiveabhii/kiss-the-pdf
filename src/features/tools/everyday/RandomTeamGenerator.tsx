"use client";

import { useState } from "react";
import { Shuffle } from "lucide-react";
import { Field, Notice, NumberInput, TextArea, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { makeTeams, parseList } from "./random-core";
import { ActionButton } from "./shared";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = "Aarav\nMaya\nNoah\nPriya\nLiam\nSofia\nArjun\nEmma\nKabir\nZara\nLeo\nAnaya";
const TONES = ["bg-violet-soft", "bg-butter-soft", "bg-mint-soft", "bg-coral-soft", "bg-sky-soft", "bg-pink-soft", "bg-teal-soft", "bg-peach-soft"];

/** Split a list of names into fair random teams by number of teams or team size, with optional captains. */
export default function RandomTeamGenerator() {
  const t = useT();
  const [text, setText] = useState(SAMPLE);
  const [by, setBy] = useState<"teams" | "size">("teams");
  const [n, setN] = useState(3);
  const [captains, setCaptains] = useState("");
  const [names, setNames] = useState("");
  const [teams, setTeams] = useState<string[][] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const people = parseList(text);
  const caps = parseList(captains);
  const teamNames = parseList(names);
  const label = (i: number) => teamNames[i] || t("Team {number}", { number: i + 1 });

  const make = () => {
    try {
      const unique = [...new Set(people)];
      setTeams(makeTeams(unique, by, n, undefined, caps.filter((c) => c)));
      setError(unique.length < people.length ? t("Removed {count} duplicate name(s).", { count: people.length - unique.length }) : null);
    } catch (e) {
      setTeams(null);
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const asText = () => (teams ?? []).map((team, i) => `${label(i)} (${team.length}): ${team.join(", ")}`).join("\n");
  const asCsv = () => ["Team,Name", ...(teams ?? []).flatMap((team, i) => team.map((p) => `"${label(i).replace(/"/g, '""')}","${p.replace(/"/g, '""')}"`))].join("\n");

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="kp-scroll min-w-0 space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm lg:max-h-[calc(100dvh-170px)] lg:overflow-auto">
        <Field label={t("People · {count}", { count: people.length })} htmlFor="tg-people" hint={msg("One per line, or comma-separated.")}>
          <TextArea id="tg-people" rows={8} value={text} onChange={(e) => setText(e.target.value)} className="kp-scroll font-mono text-[13px]" />
        </Field>
        <SegmentedControl
          size="sm"
          label={msg("Split by")}
          value={by}
          onChange={setBy}
          options={[
            { value: "teams", label: msg("Number of teams") },
            { value: "size", label: msg("People per team") },
          ]}
        />
        <Field label={by === "teams" ? msg("Teams") : msg("People per team")} htmlFor="tg-n">
          <NumberInput id="tg-n" value={n} min={1} max={100} onChange={(v) => setN(Math.max(1, Math.round(v)))} />
        </Field>
        <Field label={msg("Captains (optional)")} htmlFor="tg-caps" hint={msg("One per team, placed first. They can be in the list above or not.")}>
          <TextInput id="tg-caps" value={captains} onChange={(e) => setCaptains(e.target.value)} placeholder={t("e.g. Maya, Leo")} />
        </Field>
        <Field label={msg("Team names (optional)")} htmlFor="tg-names">
          <TextInput id="tg-names" value={names} onChange={(e) => setNames(e.target.value)} placeholder={t("e.g. Red, Blue, Green")} />
        </Field>
        <ActionButton onClick={make} className="w-full">
          <Shuffle size={16} /> {teams ? t("Reshuffle") : t("Make teams")}
        </ActionButton>
      </div>

      <div className="min-w-0 space-y-3">
        {error && <Notice tone={teams ? "info" : "warning"}>{t(error)}</Notice>}
        {teams ? (
          <Panel
            title={t("{count} teams", { count: teams.length })}
            actions={
              <>
                <DownloadButton data={asCsv} fileName="teams.csv" mime="text/csv;charset=utf-8" label="CSV" />
                <CopyButton text={asText} />
              </>
            }
          >
            <div className="kp-scroll grid max-h-[calc(100dvh-250px)] gap-3 overflow-auto sm:grid-cols-2 xl:grid-cols-3" aria-live="polite">
              {teams.map((team, i) => (
                <div key={i} className={`rounded-lg border-2 border-ink p-3 ${TONES[i % TONES.length]}`}>
                  <p className="mb-1.5 flex items-baseline justify-between font-display text-sm font-extrabold text-ink">
                    {label(i)} <span className="font-mono text-[11px] text-ink-muted">{team.length}</span>
                  </p>
                  <ul className="space-y-0.5 text-sm text-ink">
                    {team.map((p, j) => (
                      <li key={`${p}-${j}`} className={j === 0 && caps.includes(p) ? "font-bold" : ""}>
                        {p}
                        {j === 0 && caps.includes(p) ? t(" (captain)") : ""}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Panel>
        ) : (
          !error && (
            <div className="flex h-48 items-center justify-center rounded-xl border-2 border-dashed border-ink/40 text-sm text-ink-muted">
              {t("Add names and press Make teams.")}
            </div>
          )
        )}
        <Notice>{t("Teams are shuffled with a secure random generator and filled evenly, so sizes never differ by more than one.")}</Notice>
      </div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { Field, Notice, SecondaryButton, TextArea } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel, ResultHero } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { matrixAdd, matrixEliminate, matrixMultiply, matrixTranspose, parseMatrix, type Matrix } from "./math-extra";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { UserError, errorText } from "./user-error";

type MatrixOp = "mul" | "add" | "sub" | "det" | "transpose" | "inverse";

const SAMPLE_A = "2 1 0\n1 3 1\n0 1 2";
const SAMPLE_B = "1 0 2\n0 2 1\n3 1 0";

function formatMatrix(m: Matrix): string {
  return m.map((row) => row.map((v) => num(v, 4)).join("\t")).join("\n");
}

function MatrixGrid({ m }: { m: Matrix }) {
  return (
    <div className="overflow-x-auto rounded-lg border-2 border-ink bg-cream p-3">
      <table className="mx-auto border-separate border-spacing-2 font-mono text-sm font-bold text-ink">
        <tbody>
          {m.map((row, r) => (
            <tr key={r}>
              {row.map((val, c) => (
                <td key={c} className="min-w-[3.5rem] rounded border border-ink/20 bg-white px-2.5 py-1.5 text-center tabular-nums">
                  {num(val, 4)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function MatrixCalculator({ mode: initialMode = "mul" }: { mode?: MatrixOp }) {
  const t = useT();
  const [op, setOp] = useState<MatrixOp>(initialMode);
  const [aText, setAText] = useState(SAMPLE_A);
  const [bText, setBText] = useState(SAMPLE_B);

  const needsB = op === "mul" || op === "add" || op === "sub";

  const outcome = useMemo(() => {
    try {
      const a = parseMatrix(aText);
      if (op === "transpose") {
        const res = matrixTranspose(a);
        return { label: t("Transpose Aᵀ ({size})", { size: `${res.length} × ${res[0].length}` }), matrix: res, scalar: null as string | null };
      }
      if (op === "det") {
        if (a.length !== a[0].length) throw new Error(msg("Determinant requires a square matrix (e.g. 2×2, 3×3, 4×4)."));
        const { determinant } = matrixEliminate(a);
        return { label: t("Determinant det(A) ({size})", { size: `${a.length} × ${a.length}` }), matrix: null as Matrix | null, scalar: num(determinant, 6) };
      }
      if (op === "inverse") {
        if (a.length !== a[0].length) throw new Error(msg("Matrix inverse requires a square matrix."));
        const { determinant, inverse } = matrixEliminate(a);
        if (!inverse) throw new UserError(msg("Matrix A is singular (determinant = {determinant}), so it has no inverse."), { determinant: num(determinant, 6) });
        return {
          label: t("Inverse A⁻¹ (det(A) = {determinant})", { determinant: num(determinant, 6) }),
          matrix: inverse,
          scalar: null as string | null,
        };
      }
      const b = parseMatrix(bText);
      if (op === "add") {
        return { label: msg("Sum A + B"), matrix: matrixAdd(a, b, 1), scalar: null as string | null };
      }
      if (op === "sub") {
        return { label: msg("Difference A − B"), matrix: matrixAdd(a, b, -1), scalar: null as string | null };
      }
      const res = matrixMultiply(a, b);
      return { label: t("Product A × B ({size})", { size: `${res.length} × ${res[0].length}` }), matrix: res, scalar: null as string | null };
    } catch (e) {
      return { error: errorText(e, t) };
    }
  }, [op, aText, bText, t]);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
        <SegmentedControl
          size="sm"
          label={msg("Operation")}
          value={op}
          onChange={setOp}
          options={[
            { value: "mul", label: "A × B" },
            { value: "add", label: "A + B" },
            { value: "sub", label: "A − B" },
            { value: "det", label: msg("Determinant") },
            { value: "inverse", label: msg("Inverse A⁻¹") },
            { value: "transpose", label: msg("Transpose Aᵀ") },
          ]}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title={msg("Matrix inputs")} actions={<SecondaryButton onClick={() => { setAText(SAMPLE_A); setBText(SAMPLE_B); }}>{t("Sample")}</SecondaryButton>}>
          <div className="space-y-3">
            <Field label={msg("Matrix A")} htmlFor="mat-a" hint={msg("One row per line, values separated by spaces or commas (up to 10×10).")}>
              <TextArea id="mat-a" rows={5} value={aText} onChange={(e) => setAText(e.target.value)} className="font-mono" spellCheck={false} />
            </Field>
            {needsB && (
              <Field label={msg("Matrix B")} htmlFor="mat-b" hint={msg("One row per line, values separated by spaces or commas.")}>
                <TextArea id="mat-b" rows={5} value={bText} onChange={(e) => setBText(e.target.value)} className="font-mono" spellCheck={false} />
              </Field>
            )}
          </div>
        </Panel>

        <Panel
          title={msg("Result")}
          actions={"matrix" in outcome && outcome.matrix ? <CopyButton text={formatMatrix(outcome.matrix)} label={msg("Copy result")} /> : undefined}
        >
          {"error" in outcome ? (
            <Notice tone="warning">{outcome.error}</Notice>
          ) : outcome.scalar !== null ? (
            <ResultHero label={outcome.label} value={outcome.scalar} />
          ) : (
            <div className="space-y-3">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-ink-muted">{t(outcome.label)}</p>
              {outcome.matrix && <MatrixGrid m={outcome.matrix} />}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}

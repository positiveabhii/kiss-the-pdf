"use client";

import { useRef, useState } from "react";
import { SecondaryButton } from "@/features/tools/core/ui";
import { Panel, ResultHero, StatGrid } from "@/features/tools/kit/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const CX = 240;
const CY = 220;
const R = 185;

export default function OnlineProtractor() {
  const t = useT();
  const svgRef = useRef<SVGSVGElement>(null);
  const [angle1, setAngle1] = useState(0);
  const [angle2, setAngle2] = useState(45);
  const [dragging, setDragging] = useState<1 | 2 | null>(null);
  const [snap, setSnap] = useState(true);

  const rawDiff = Math.abs(angle2 - angle1);
  const acuteOrObtuse = rawDiff > 180 ? 360 - rawDiff : rawDiff;

  const pointAt = (deg: number, radius: number) => {
    const rad = (-deg * Math.PI) / 180;
    return { x: CX + radius * Math.cos(rad), y: CY + radius * Math.sin(rad) };
  };

  const updateAngleFromPointer = (clientX: number, clientY: number, arm: 1 | 2) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 480 - CX;
    const y = ((clientY - rect.top) / rect.height) * 260 - CY;
    let deg = (-Math.atan2(y, x) * 180) / Math.PI;
    if (deg < 0) deg += 360;
    deg = Math.max(0, Math.min(180, deg));
    const finalDeg = snap ? Math.round(deg) : Number(deg.toFixed(1));
    if (arm === 1) setAngle1(finalDeg);
    else setAngle2(finalDeg);
  };

  const p1 = pointAt(angle1, R);
  const p2 = pointAt(angle2, R);

  const ticks = Array.from({ length: 181 }, (_, d) => d);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
      <Panel
        title={msg("Interactive 180° protractor (drag either handle)")}
        actions={
          <div className="flex gap-2">
            <SecondaryButton onClick={() => setSnap((s) => !s)}>{snap ? t("Snap: 1°") : t("Snap: 0.1°")}</SecondaryButton>
            <SecondaryButton onClick={() => { setAngle1(0); setAngle2(45); }}>{t("Reset 45°")}</SecondaryButton>
          </div>
        }
      >
        <svg
          ref={svgRef}
          viewBox="0 0 480 260"
          className="w-full touch-none select-none rounded-lg border-2 border-ink bg-cream"
          onPointerMove={(e) => dragging && updateAngleFromPointer(e.clientX, e.clientY, dragging)}
          onPointerUp={() => setDragging(null)}
          onPointerLeave={() => setDragging(null)}
        >
          <path
            d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY} Z`}
            fill="#ffffff"
            stroke="#1e1e1e"
            strokeWidth={2.5}
          />
          {ticks.map((d) => {
            if (d % 5 !== 0) return null;
            const inner = d % 30 === 0 ? R - 20 : d % 10 === 0 ? R - 13 : R - 7;
            const a = pointAt(d, inner);
            const b = pointAt(d, R);
            const lbl = pointAt(d, R - 32);
            return (
              <g key={d}>
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#1e1e1e" strokeWidth={d % 30 === 0 ? 1.8 : 1} />
                {d % 30 === 0 && (
                  <text x={lbl.x} y={lbl.y + 3} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1e1e1e">
                    {d}°
                  </text>
                )}
              </g>
            );
          })}

          <line x1={CX} y1={CY} x2={p1.x} y2={p1.y} stroke="#16a34a" strokeWidth={3} />
          <line x1={CX} y1={CY} x2={p2.x} y2={p2.y} stroke="#6d28d9" strokeWidth={3} />
          <circle cx={CX} cy={CY} r={5} fill="#1e1e1e" />

          <circle
            cx={p1.x}
            cy={p1.y}
            r={11}
            fill="#86efac"
            stroke="#1e1e1e"
            strokeWidth={2}
            className="cursor-grab active:cursor-grabbing"
            onPointerDown={() => setDragging(1)}
          />
          <circle
            cx={p2.x}
            cy={p2.y}
            r={11}
            fill="#c4b5fd"
            stroke="#1e1e1e"
            strokeWidth={2}
            className="cursor-grab active:cursor-grabbing"
            onPointerDown={() => setDragging(2)}
          />
        </svg>
      </Panel>

      <div className="space-y-3">
        <ResultHero
          label={msg("Measured angle")}
          value={`${acuteOrObtuse.toFixed(snap ? 0 : 1)}°`}
          sub={t("{value} radians", { value: ((acuteOrObtuse * Math.PI) / 180).toFixed(4) })}
        />
        <StatGrid
          columns={2}
          items={[
            { label: msg("Arm A (green)"), value: `${angle1}°` },
            { label: msg("Arm B (violet)"), value: `${angle2}°` },
            { label: msg("Supplementary (180° − θ)"), value: `${Math.max(0, 180 - acuteOrObtuse).toFixed(snap ? 0 : 1)}°` },
            { label: msg("Complementary (90° − θ)"), value: acuteOrObtuse <= 90 ? `${(90 - acuteOrObtuse).toFixed(snap ? 0 : 1)}°` : t("N/A (> 90°)") },
          ]}
        />
      </div>
    </div>
  );
}

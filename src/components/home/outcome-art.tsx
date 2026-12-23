import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Translate } from "@/i18n/format";

const same: Translate = (s) => s;

/**
 * Small "show the result" scenes for the non-PDF outcomes on the home page
 * (an invoice PDF, a font match, formatted JSON). Built from the same parts
 * as ValueArt (src/components/brand/value-art.tsx): ink outlines, chunky
 * shadows, pastel fills, no images to load.
 */
export type OutcomeKind = "invoice" | "font" | "code";

function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("relative rounded-md border-2 border-ink bg-white shadow-chunky-sm", className)}>{children}</div>;
}

function Arrow() {
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-butter shadow-chunky-sm">
      <ArrowRight size={14} strokeWidth={2.5} />
    </span>
  );
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("absolute -bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border-2 border-ink bg-white px-1.5 font-display text-[10px] font-extrabold text-ink", className)}>
      {children}
    </span>
  );
}

function Scene({ kind, t }: { kind: OutcomeKind; t: Translate }) {
  switch (kind) {
    case "invoice":
      return (
        <Card className="flex h-28 w-24 flex-col gap-1 p-2">
          <span className="font-display text-[9px] font-extrabold uppercase tracking-wide text-ink">{t("Tax invoice")}</span>
          {[90, 70, 80].map((w) => (
            <span key={w} className="flex items-center justify-between gap-1">
              <span className="h-1.5 rounded-full bg-ink/15" style={{ width: `${w - 30}%` }} />
              <span className="h-1.5 w-3 rounded-full bg-ink/25" />
            </span>
          ))}
          <span className="mt-auto flex items-center justify-between border-t-2 border-ink pt-1 font-display text-[9px] font-extrabold text-ink">
            <span>GST 18%</span>
            <span>₹11,800</span>
          </span>
          <Label className="bg-cobalt">PDF</Label>
        </Card>
      );
    case "font":
      return (
        <div className="flex items-center gap-3">
          <Card className="flex h-20 w-20 flex-col items-center justify-center bg-plum-soft">
            <span className="font-display text-3xl font-extrabold leading-none text-ink/40">Aa</span>
            <Label>{t("Gotham · paid")}</Label>
          </Card>
          <Arrow />
          <Card className="flex h-20 w-20 flex-col items-center justify-center">
            <span className="text-3xl font-bold leading-none text-ink" style={{ fontFamily: "Montserrat, var(--font-display), sans-serif" }}>
              Aa
            </span>
            <Label className="bg-mint">{t("Free · OFL")}</Label>
          </Card>
        </div>
      );
    case "code":
      return (
        <div className="flex items-center gap-3">
          <Card className="h-24 w-16 p-1.5">
            <span className="block break-all font-mono text-[8px] leading-tight text-ink/60">{'{"id":7,"tags":["a","b"],"ok":true}'}</span>
          </Card>
          <Arrow />
          <Card className="h-24 w-24 p-1.5 font-mono text-[8px] leading-snug text-ink">
            <span className="block">{"{"}</span>
            <span className="block pl-2">
              <span className="text-violet">&quot;id&quot;</span>: 7,
            </span>
            <span className="block pl-2">
              <span className="text-violet">&quot;tags&quot;</span>: [ … ],
            </span>
            <span className="block pl-2">
              <span className="text-violet">&quot;ok&quot;</span>: true
            </span>
            <span className="block">{"}"}</span>
            <Label className="flex items-center gap-0.5 bg-mint">
              <Check size={9} strokeWidth={3} /> Valid
            </Label>
          </Card>
        </div>
      );
  }
}

export function OutcomeArt({ kind, tone = "bg-butter-soft", className, t = same }: { kind: OutcomeKind; tone?: string; className?: string; t?: Translate }) {
  return (
    <figure className={cn("relative flex items-center justify-center overflow-hidden rounded-2xl border-2 border-ink p-6", tone, className)} aria-hidden="true">
      <div className="kp-stripes pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative scale-[0.8]">
        <Scene kind={kind} t={t} />
      </div>
    </figure>
  );
}

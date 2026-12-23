import { Lightbulb } from "lucide-react";
import { GuideText } from "@/components/guides/guide-text";
import { getT } from "@/i18n/server";

/** Prose styles and small blocks shared by guides and use-case pages. */
export const proseP = "text-[17px] leading-[1.75] text-ink-soft";
export const proseList = "list-disc space-y-2 pl-5 text-[17px] leading-[1.7] text-ink-soft marker:text-violet";

export async function Tip({ children }: { children: React.ReactNode }) {
  const t = await getT();
  return (
    <aside className="relative rounded-2xl border-2 border-ink bg-butter-soft px-5 pb-4 pt-5 text-[15px] leading-relaxed text-ink shadow-chunky-sm">
      <span className="absolute -top-3 left-4 inline-flex items-center gap-1 rounded-full border-2 border-ink bg-butter px-2 py-0.5 font-display text-[11px] font-extrabold uppercase tracking-wide text-ink">
        <Lightbulb size={12} strokeWidth={2.5} aria-hidden="true" /> {t("Tip")}
      </span>
      {children}
    </aside>
  );
}

export function Steps({ items }: { items: { title: string; text: string }[] }) {
  return (
    <ol className="space-y-4">
      {items.map((step, i) => (
        <li key={i} className="kp-card flex gap-4 p-4">
          <span className="kp-tile h-9 w-9 shrink-0 bg-violet font-display text-base font-extrabold text-white">{i + 1}</span>
          <div className="space-y-1 pt-0.5">
            <h3 className="font-display text-lg font-extrabold tracking-tight text-ink">{step.title}</h3>
            <p className="text-[16px] leading-relaxed text-ink-soft">
              <GuideText text={step.text} />
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

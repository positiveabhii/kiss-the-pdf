import { Check, Lightbulb, Minus } from "lucide-react";

import type { BlogBlock as Block } from "@/content/blog";
import { GuideText } from "@/components/guides/guide-text";

/** Article body styles shared by blog posts and guides. */
export const proseP = "text-[17px] leading-[1.75] text-ink-soft";
export const proseList = "list-disc space-y-2 pl-5 text-[17px] leading-[1.7] text-ink-soft marker:text-violet";

export function Tip({ children }: { children: React.ReactNode }) {
  return (
    <aside className="relative rounded-2xl border-2 border-ink bg-butter-soft px-5 pb-4 pt-5 text-[15px] leading-relaxed text-ink shadow-chunky-sm">
      <span className="absolute -top-3 left-4 inline-flex items-center gap-1 rounded-full border-2 border-ink bg-butter px-2 py-0.5 font-display text-[11px] font-extrabold uppercase tracking-wide text-ink">
        <Lightbulb size={12} strokeWidth={2.5} aria-hidden="true" /> Tip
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

export function BlogBlock({ block }: { block: Block }) {
  switch (block.type) {
    case "p":
      return (
        <p className={proseP}>
          <GuideText text={block.text} />
        </p>
      );
    case "h3":
      return <h3 className="pt-2 font-display text-xl font-extrabold tracking-tight text-ink">{block.text}</h3>;
    case "list":
      return (
        <ul className={proseList}>
          {block.items.map((item, i) => (
            <li key={i}>
              <GuideText text={item} />
            </li>
          ))}
        </ul>
      );
    case "tip":
      return (
        <Tip>
          <GuideText text={block.text} />
        </Tip>
      );
    case "steps":
      return <Steps items={block.items} />;
    case "table":
      return (
        <figure className="min-w-0 max-w-full space-y-2">
          <div className="kp-card max-w-full overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-left text-sm">
              <thead className="bg-butter">
                <tr>
                  {block.headers.map((h) => (
                    <th key={h} scope="col" className="border-b-2 border-ink px-4 py-3 font-display font-extrabold text-ink">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, r) => (
                  <tr key={r} className="even:bg-cream">
                    {row.map((cell, c) =>
                      c === 0 ? (
                        <th key={c} scope="row" className="border-b border-ink/15 px-4 py-3 font-bold text-ink">
                          <GuideText text={cell} />
                        </th>
                      ) : (
                        <td key={c} className="border-b border-ink/15 px-4 py-3 text-ink-soft">
                          <GuideText text={cell} />
                        </td>
                      )
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {block.caption && <figcaption className="text-xs text-ink-muted">{block.caption}</figcaption>}
        </figure>
      );
    case "proscons":
      return (
        <div className="kp-card p-5">
          <p className="mb-4 font-display text-lg font-extrabold text-ink">{block.title}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <ul className="space-y-2.5 rounded-xl border-2 border-ink bg-mint-soft p-4 text-sm text-ink">
              {block.pros.map((x, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="kp-tile mt-0.5 h-5 w-5 shrink-0 bg-mint">
                    <Check size={12} strokeWidth={3} aria-label="Pro" />
                  </span>
                  <span>
                    <GuideText text={x} />
                  </span>
                </li>
              ))}
            </ul>
            <ul className="space-y-2.5 rounded-xl border-2 border-ink bg-coral-soft p-4 text-sm text-ink">
              {block.cons.map((x, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="kp-tile mt-0.5 h-5 w-5 shrink-0 bg-coral">
                    <Minus size={12} strokeWidth={3} aria-label="Con" />
                  </span>
                  <span>
                    <GuideText text={x} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      );
  }
}

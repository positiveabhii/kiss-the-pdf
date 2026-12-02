"use client";

import Link from "next/link";
import { Check, Eye, Gift, ShieldCheck, X } from "lucide-react";
import { Reveal, StaggerGrid } from "./reveal";
import { cn } from "@/lib/utils";

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    tile: "bg-mint",
    title: "Your files stay yours",
    description: "Tools run inside your browser with WebAssembly. There is no upload step, so there is nothing to store, leak or retain.",
  },
  {
    icon: Gift,
    tile: "bg-butter",
    title: "Free, and actually free",
    description: "No trial, no daily task limit, no watermark, no “upgrade to download”. Every tool, every time.",
  },
  {
    icon: Eye,
    tile: "bg-sky",
    title: "Check it yourself",
    description: "Open your browser's Network tab while a tool runs and watch: your file is never sent anywhere.",
  },
];

type Cell = boolean | string;
const COMPARISON: { feature: string; kiss: Cell; typical: Cell }[] = [
  { feature: "Files uploaded to the site's servers", kiss: "Never", typical: "Every task" },
  { feature: "Account or email required", kiss: false, typical: "Often, for larger files" },
  { feature: "Daily task or file-size caps", kiss: "Device memory only", typical: "Common on free plans" },
  { feature: "Watermarks on output", kiss: false, typical: "Sometimes" },
  { feature: "Files processed on your own device", kiss: true, typical: false },
  { feature: "OCR and Office (Word, Excel) conversion", kiss: "Not yet", typical: true },
];

function CellView({ value }: { value: Cell }) {
  if (value === true)
    return (
      <span className="kp-tile h-6 w-6 bg-mint !shadow-none" aria-label="Yes">
        <Check size={13} strokeWidth={3.5} />
      </span>
    );
  if (value === false)
    return (
      <span className="kp-tile h-6 w-6 bg-coral-soft !shadow-none" aria-label="No">
        <X size={13} strokeWidth={3.5} />
      </span>
    );
  return <span>{value}</span>;
}

export function WhyKissPdf() {
  return (
    <section className="relative border-b-2 border-ink bg-cream py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="mb-12 max-w-2xl">
            <span className="kp-eyebrow">Why KissThePDF</span>
            <h2 className="kp-heading mt-5 text-ink">
              PDF tools without the <span className="kp-highlight">baggage.</span>
            </h2>
          </div>
        </Reveal>

        <StaggerGrid staggerMs={90} className="grid gap-5 md:grid-cols-3">
          {PRINCIPLES.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="kp-card kp-card-hover p-7">
                <span className={cn("kp-tile h-12 w-12", item.tile)}>
                  <Icon size={22} strokeWidth={2.2} aria-hidden="true" />
                </span>
                <h3 className="mt-6 font-display text-xl font-extrabold tracking-tight text-ink">{item.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{item.description}</p>
              </div>
            );
          })}
        </StaggerGrid>

        <Reveal delay={120}>
          <div className="mt-16 grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <div>
              <h3 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-ink">An honest comparison.</h3>
              <p className="mt-3 max-w-sm leading-relaxed text-ink-soft">
                How a browser-only toolkit differs from typical upload-based PDF websites, including what we don&apos;t do yet.
              </p>
              <Link href="/blog/smallpdf-vs-ilovepdf-vs-kissthepdf" className="kp-btn-secondary mt-5 !px-5 !py-2.5 text-sm">
                Read the full comparison →
              </Link>
            </div>
            <div className="kp-card overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-ink bg-butter">
                    <th scope="col" className="px-5 py-4">&nbsp;</th>
                    <th scope="col" className="px-5 py-4 font-display font-extrabold text-ink">KissThePDF</th>
                    <th scope="col" className="px-5 py-4 font-display font-bold text-ink-soft">Typical online PDF site</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON.map((row) => (
                    <tr key={row.feature} className="border-b-2 border-ink/10 last:border-0">
                      <th scope="row" className="px-5 py-3.5 font-semibold text-ink">{row.feature}</th>
                      <td className="px-5 py-3.5 font-semibold text-ink">
                        <CellView value={row.kiss} />
                      </td>
                      <td className="px-5 py-3.5 text-ink-soft">
                        <CellView value={row.typical} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

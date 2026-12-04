"use client";

import Link from "next/link";
import { ArrowRight, Cpu, Download, FileText, ServerOff } from "lucide-react";
import { Reveal, StaggerGrid } from "./reveal";
import { useI18n } from "@/i18n/client";
import type { MessageKey } from "@/i18n/messages/en";

const STEPS: { icon: typeof FileText; title: MessageKey; text: MessageKey }[] = [
  { icon: FileText, title: "Choose a tool, drop your file", text: "Pick from the toolbox or search. Your PDF, photo, CSV or text is opened by the browser, the same way it opens a web page." },
  { icon: Cpu, title: "Your device does the work", text: "pdf.js, pdf-lib, qpdf in WebAssembly and the browser's own Web Crypto run on your processor. No server ever sees the file." },
  { icon: Download, title: "Download the result", text: "The PDF, image, font or code is created in memory and saved straight to your downloads. Close the tab and it is gone." },
];

/** "How it works" and the privacy model, told as one story. */
export function PrivacySection() {
  const { t, href } = useI18n();
  return (
    <section id="how-it-works" className="relative scroll-mt-24 overflow-hidden border-b-2 border-ink bg-ink py-24 text-white">
      <div
        className="kp-dot-grid-light pointer-events-none absolute inset-0"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr] lg:items-end">
            <div>
              <span className="kp-eyebrow mb-5">{"How it works"}</span>
              <h2 className="kp-heading">
                {"Your files. Your device."} <span className="text-butter">{"Nowhere else."}</span>
              </h2>
            </div>
            <p className="max-w-md leading-relaxed text-white/80 lg:justify-self-end">
              {"Most online tools upload your file or text, process it on their servers and promise to delete it later. KissThePDF skips the upload entirely, so there is nothing to delete."}
            </p>
          </div>
        </Reveal>

        <StaggerGrid staggerMs={110} className="mt-14 grid gap-5 md:grid-cols-3">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="rounded-2xl border-2 border-white bg-violet-night p-7 shadow-[5px_5px_0_0_#FFD45C] sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="kp-tile h-11 w-11 bg-butter">
                    <Icon size={20} strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <span className="font-display text-4xl font-extrabold text-white/25">0{i + 1}</span>
                </div>
                <h3 className="mt-8 font-display text-xl font-extrabold tracking-tight">{step.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/75">{step.text}</p>
              </div>
            );
          })}
        </StaggerGrid>

        <Reveal delay={150}>
          <div className="mt-8 flex flex-col gap-4 rounded-2xl border-2 border-ink bg-butter px-6 py-5 text-ink shadow-chunky sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-3 text-sm font-semibold text-ink">
              <ServerOff size={18} className="shrink-0" aria-hidden="true" />
              {"Don't take our word for it: open your browser's Network tab while a tool runs. Your file never appears."}
            </p>
            <Link
              href={href("/ai-tools")}
              className="kp-btn-ink shrink-0 !px-4 !py-2 text-sm"
            >
              {"How it works under the hood"} <ArrowRight size={15} />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

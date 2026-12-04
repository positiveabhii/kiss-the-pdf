"use client";

import Link from "next/link";
import { ArrowRight, Cpu, Download, FileText, Plane, ServerOff } from "lucide-react";
import { Reveal, StaggerGrid } from "./reveal";

const STEPS: { icon: typeof FileText; title: string; text: string }[] = [
  { icon: FileText, title: "Choose a tool, drop your file", text: "Pick from the toolbox or search. Your PDF, photo, CSV or text is opened by the browser, the same way it opens a web page." },
  { icon: Cpu, title: "Your device does the work", text: "pdf.js, pdf-lib, qpdf in WebAssembly and the browser's own Web Crypto run on your processor. No server ever sees the file." },
  { icon: Download, title: "Download the result", text: "The PDF, image, font or code is created in memory and saved straight to your downloads. Close the tab and it is gone." },
];

/** Two ways to check the no-upload claim: one for people with developer tools open, one for everyone. */
const VERIFY: { icon: typeof FileText; title: string; steps: string[] }[] = [
  {
    icon: ServerOff,
    title: "With the Network tab",
    steps: [
      "Open a tool, then your browser's developer tools (F12, or Cmd+Option+I on a Mac) and the Network tab.",
      "Add a file and run the tool.",
      "Look through the requests: none of them carries your file. You only see the page's own scripts and analytics.",
    ],
  },
  {
    icon: Plane,
    title: "With airplane mode",
    steps: [
      "Open the tool you need and let the page finish loading.",
      "Turn on airplane mode or switch off Wi-Fi.",
      "Add your file and run it. It still works, because nothing needs a server.",
    ],
  },
];

/** "How it works" and the privacy model, told as one story, ending with how to verify it. */
export function PrivacySection() {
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
                {"How"} <span className="text-butter">{"no-upload"}</span> {"PDF tools work"}
              </h2>
              <p className="mt-3 font-display text-xl font-extrabold tracking-tight text-white/80">{"Your files. Your device. Nowhere else."}</p>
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
          <div id="verify" className="mt-8 scroll-mt-24 rounded-2xl border-2 border-ink bg-butter p-6 text-ink shadow-chunky sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{"Verify it yourself"}</h3>
                <p className="mt-1 max-w-2xl text-[15px] font-medium text-ink">{"Don't take our word for it. Either check takes under a minute and works on any tool."}</p>
              </div>
              <Link href={"/privacy"} className="kp-btn-ink shrink-0 !px-4 !py-2 text-sm">
                {"Read the privacy model"} <ArrowRight size={15} />
              </Link>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {VERIFY.map(({ icon: Icon, title, steps }) => (
                <div key={title} className="rounded-xl border-2 border-ink bg-white p-5">
                  <p className="flex items-center gap-2 font-display text-lg font-extrabold">
                    <Icon size={18} aria-hidden="true" /> {title}
                  </p>
                  <ol className="mt-3 space-y-2">
                    {steps.map((step, i) => (
                      <li key={step} className="flex gap-2.5 text-[14.5px] leading-relaxed text-ink-soft">
                        <span className="kp-tile h-6 w-6 shrink-0 rounded-full bg-butter font-display text-[12px] font-extrabold text-ink">{i + 1}</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[13.5px] font-medium text-ink">
              {"The exception is optional AI: when you click an AI action, the content it needs goes from your browser straight to the AI provider you chose, with your own key."}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

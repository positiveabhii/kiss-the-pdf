"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "./reveal";

export function FinalCta() {
  return (
    <section className="border-b-2 border-ink bg-cream px-4 py-24 sm:px-6">
      <Reveal>
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border-2 border-ink bg-butter px-6 py-20 text-center shadow-chunky-lg sm:px-12">
          <div className="kp-dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="kp-sticker absolute right-6 top-6 hidden h-20 w-20 rotate-12 animate-wobble bg-white text-[11px] sm:flex">
            Free
            <br />
            forever
          </div>
          <div className="relative">
            <h2 className="kp-display mx-auto max-w-3xl text-ink">
              Ready to fix that <span className="text-violet">PDF</span>?
            </h2>
            <p className="mx-auto mt-5 max-w-md text-lg text-ink-soft">Free and private. No account, no upload, no catch.</p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <a href="#tools" className="kp-btn-primary group !px-7 !py-3.5">
                Open the toolbox
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
              <Link href="/blog" className="kp-btn-secondary !px-7 !py-3.5">
                Read the blog
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

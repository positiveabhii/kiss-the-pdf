import Link from "next/link";
import { ArrowRight, Mail, ShieldCheck } from "lucide-react";

export function PageCta() {
  return (
    <div className="kp-dot-grid-light relative my-12 overflow-hidden rounded-2xl border-2 border-ink bg-violet p-6 text-white shadow-chunky sm:p-8">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div className="max-w-xl space-y-2">
          <span className="kp-eyebrow">
            <ShieldCheck size={12} /> Free · No upload · No sign-up
          </span>
          <h3 className="font-display text-2xl font-extrabold tracking-tight">Ready to work on your PDF?</h3>
          <p className="text-[15px] leading-relaxed text-white/85">
            Every tool runs right in your browser, so your files never leave your device. Found a bug or want a new tool? Tell us.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <Link href="/tools" className="kp-btn-butter">
            Browse all tools <ArrowRight size={15} />
          </Link>
          <Link href="/contact" className="kp-btn-secondary">
            <Mail size={15} /> Contact
          </Link>
        </div>
      </div>
    </div>
  );
}

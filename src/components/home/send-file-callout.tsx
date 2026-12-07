import Link from "next/link";
import { ArrowRight, KeyRound, Laptop, Send, ServerOff, Smartphone } from "lucide-react";

const POINTS = [
  { icon: ServerOff, text: "Never uploaded: the file goes straight from your browser to theirs" },
  { icon: KeyRound, text: "End-to-end encrypted, with a code you both check" },
  { icon: Laptop, text: "Up to 10 GB on Chrome and Edge, 2 GB on any desktop browser" },
];

/** Home page feature banner for the peer-to-peer file sender (/p2p-file-transfer). */
export function SendFileCallout() {
  return (
    <section aria-labelledby="send-file-heading" className="px-4 pt-6 sm:px-8">
      <div className="relative overflow-hidden rounded-2xl border-2 border-ink bg-lilac p-5 shadow-chunky sm:p-7">
        <div className="kp-dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative grid items-center gap-6 lg:grid-cols-[1fr_auto]">
          <div>
            <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-ink">
              <span className="rounded-full border-2 border-ink bg-butter px-2">New</span> Peer-to-peer
            </p>
            <h2 id="send-file-heading" className="mt-2 font-display text-3xl font-extrabold uppercase leading-[0.95] tracking-[-0.04em] text-ink sm:text-4xl">
              Send any file to another device.{" "}
              <span className="inline-block -rotate-1 border-[3px] border-ink bg-white px-2 shadow-chunky-sm">No upload.</span>
            </h2>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink">
              Pick a file, share the link or QR code, and it streams directly to your friend&apos;s phone or laptop. No account, no cloud copy, nothing for us
              to see.
            </p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-3">
              {POINTS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-2 text-[13px] font-semibold leading-snug text-ink">
                  <span className="kp-tile mt-0.5 h-6 w-6 shrink-0 !rounded-md !shadow-none bg-white">
                    <Icon size={13} strokeWidth={2.4} aria-hidden="true" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col items-start gap-2 lg:items-end">
            <Link href="/p2p-file-transfer" className="kp-btn-ink !px-5 !py-3 text-base">
              <Send size={17} aria-hidden="true" /> Send a file <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
              <Smartphone size={13} aria-hidden="true" /> Works phone ↔ laptop
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

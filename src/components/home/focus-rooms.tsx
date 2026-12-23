import Link from "@/i18n/link";
import { ArrowRight, BookOpen, Check, Headphones, Lock, Music2, Play } from "lucide-react";
import { getT } from "@/i18n/server";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

/**
 * Two "quiet room" tools sold on the home page: the Book Reader (PDF and EPUB
 * as a two-page book) and the Video Player (your own files, no feed). The art
 * is drawn with CSS so it costs no image requests; animations stop under
 * prefers-reduced-motion (see .kp-page-turn / .kp-orbit in globals.css).
 */

const BOOK_POINTS = [
  msg("PDF and EPUB open as a two-page book, with a page that turns"),
  msg("Full-screen focus mode: the controls fade away until you move"),
  msg("Optional calm music or rain, made for this site, off by default"),
  msg("Arrow keys or Space to turn; it remembers your page"),
];

const VIDEO_POINTS = [
  msg("Double-tap the sides to skip 10 or 30 seconds, hold for 2×"),
  msg("Speed from 0.1× up to 16×, volume boost and 8D headphone sound"),
  msg("Load or generate captions, translate them, read two languages at once"),
  msg("Lock the screen, sleep timer, and no feed of other videos"),
  msg("Paste a YouTube link to watch it the same quiet way, with notes"),
];

function Points({ items, dark }: { items: string[]; dark?: boolean }) {
  return (
    <ul className="mt-4 space-y-2">
      {items.map((p) => (
        <li key={p} className={`flex gap-2 text-[14.5px] leading-snug ${dark ? "text-white/85" : "text-ink-soft"}`}>
          <Check size={16} className={`mt-0.5 shrink-0 ${dark ? "text-mint" : "text-emerald-700"}`} aria-hidden="true" />
          {p}
        </li>
      ))}
    </ul>
  );
}

/** An open book whose right page keeps turning. */
async function BookArt() {
  const t = await getT();
  const lines = (n: number, offset = 0) =>
    Array.from({ length: n }, (_, i) => (
      <span key={i} className="block h-[5px] rounded-full bg-ink/15" style={{ width: `${70 + ((i * 37 + offset) % 30)}%` }} />
    ));
  return (
    <div className="relative mx-auto aspect-[16/10] w-full max-w-[440px] [perspective:1400px]" aria-hidden="true">
      <div className="absolute inset-x-2 bottom-0 top-3 rounded-[14px] border-2 border-ink bg-violet-night" />
      <div className="absolute inset-x-0 bottom-2 top-0 flex rounded-[12px] border-2 border-ink bg-paper shadow-chunky">
        <div className="flex-1 space-y-2.5 border-r-2 border-ink/20 p-5">
          <span className="block font-display text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink-muted">{t("Chapter 3")}</span>
          {lines(7)}
        </div>
        <div className="flex-1 space-y-2.5 p-5">{lines(8, 11)}</div>
      </div>
      {/* The turning leaf, hinged on the spine. */}
      <div className="kp-page-turn absolute bottom-2 left-1/2 top-0 w-1/2 drop-shadow-[-6px_4px_10px_rgba(21,17,46,0.25)]">
        <div className="absolute inset-0 space-y-2.5 rounded-r-[12px] border-2 border-l-0 border-ink bg-cream p-5 [backface-visibility:hidden]">
          {lines(8, 23)}
          <span className="absolute bottom-3 right-4 font-mono text-[10px] font-bold text-ink-muted">42</span>
        </div>
        <div className="absolute inset-0 space-y-2.5 rounded-l-[12px] border-2 border-r-0 border-ink bg-butter-soft p-5 [backface-visibility:hidden] [transform:rotateY(180deg)]">
          {lines(7, 5)}
        </div>
      </div>
      <span className="absolute -right-1 -top-3 flex items-center gap-1.5 rounded-full border-2 border-ink bg-butter px-2.5 py-1 font-mono text-[11px] font-bold text-ink shadow-[2px_2px_0_0_var(--color-ink)]">
        <Music2 size={12} /> {t("Rain · on")}
      </span>
      <span className="absolute -bottom-3 left-3 flex gap-1">
        {["←", "→"].map((k) => (
          <span key={k} className="kp-kbd">
            {k}
          </span>
        ))}
      </span>
    </div>
  );
}

/** A player frame: resolution badge, side skip ripples, 8D orbit and two-language captions. */
async function PlayerArt() {
  const t = await getT();
  return (
    <div className="relative mx-auto aspect-video w-full max-w-[460px]" aria-hidden="true">
      <div className="absolute inset-0 overflow-hidden rounded-[14px] border-2 border-white/80 bg-[linear-gradient(160deg,#2b2160_0%,#4b2f86_45%,#f08a5d_100%)] shadow-[0_0_60px_-10px_rgba(240,138,93,0.55)]">
        <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-[linear-gradient(180deg,transparent,rgba(10,8,30,0.85))]" />
        <span className="absolute left-3 top-3 rounded-md bg-black/55 px-2 py-0.5 font-mono text-[11px] font-bold text-white">4K · 3840×2160</span>
        <span className="absolute right-3 top-3 flex items-center gap-1 rounded-md bg-black/55 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
          <Lock size={11} /> {t("Locked")}
        </span>
        {/* Double-tap ripples on both sides. */}
        <span className="absolute left-[9%] top-[38%] -translate-y-1/2">
          <span className="kp-ripple absolute -inset-5 rounded-full bg-white/25" />
          <span className="relative font-mono text-[12px] font-bold text-white">« 10s</span>
        </span>
        <span className="absolute right-[9%] top-[38%] -translate-y-1/2">
          <span className="kp-ripple absolute -inset-5 rounded-full bg-white/25 [animation-delay:0.9s]" />
          <span className="relative font-mono text-[12px] font-bold text-white">30s »</span>
        </span>
        {/* 8D: a sound source circling the listener. */}
        <span className="absolute left-1/2 top-[38%] hidden h-14 w-14 sm:grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-dashed border-white/50 [--kp-orbit-r:28px]">
          <Headphones size={18} className="text-white" />
          <span className="kp-orbit absolute left-1/2 top-1/2 -ml-1 -mt-1 h-2 w-2 rounded-full bg-butter" />
        </span>
        <div className="absolute inset-x-0 bottom-8 text-center leading-tight sm:bottom-9">
          <span className="rounded bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white sm:text-[12.5px]">Where does the river begin?</span>
          <br />
          <span className="mt-1 inline-block rounded bg-black/60 px-2 py-0.5 text-[10.5px] font-medium text-butter sm:text-[12px]">¿Dónde empieza el río?</span>
        </div>
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2">
          <Play size={13} className="fill-white text-white" />
          <span className="relative h-1 flex-1 rounded-full bg-white/30">
            <span className="absolute inset-y-0 left-0 w-[38%] rounded-full bg-butter" />
            <span className="absolute left-[22%] top-1/2 h-2 w-0.5 -translate-y-1/2 bg-white/80" />
            <span className="absolute left-[61%] top-1/2 h-2 w-0.5 -translate-y-1/2 bg-white/80" />
          </span>
          <span className="rounded bg-white/15 px-1.5 font-mono text-[10.5px] font-bold text-white">16×</span>
        </div>
      </div>
    </div>
  );
}

export async function FocusRooms() {
  const t = await getT();
  return (
    <section id="focus" aria-labelledby="focus-heading" className="scroll-mt-20 px-4 py-14 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-ink-muted">{t("Focus modes")}</p>
          <h2 id="focus-heading" className="mt-2 font-display text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1] tracking-[-0.04em] text-ink">
            {rich(t("Read and watch <m>without the noise.</m>"), {
              m: (c) => <span className="inline-block -rotate-1 border-[3px] border-ink bg-mint px-2 shadow-chunky">{c}</span>,
            })}
          </h2>
          <p className="mt-4 text-[16px] leading-relaxed text-ink-soft">
            {t(
              "Two quiet rooms for your own files: a book reader that turns pages like paper, and a video player with no feed, no autoplaying suggestions and nothing uploaded.",
            )}
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <article className="kp-card flex flex-col overflow-hidden">
            <div className="border-b-2 border-ink bg-[radial-gradient(circle_at_30%_20%,var(--color-butter-soft),transparent_60%)] px-6 pb-9 pt-8">
              <BookArt />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <h3 className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight text-ink">
                <BookOpen size={22} aria-hidden="true" /> {t("Book Reader")}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
                {t(
                  "Turn any PDF or e-book into a calm, full-screen book. Two pages side by side, a page that turns when you press a key, and nothing else on the screen.",
                )}
              </p>
              <Points items={BOOK_POINTS.map((p) => t(p))} />
              <Link href="/book-reader" className="kp-btn-primary mt-6 self-start">
                {t("Open a book")} <ArrowRight size={15} />
              </Link>
            </div>
          </article>

          <article className="flex flex-col overflow-hidden rounded-2xl border-2 border-ink bg-violet-night shadow-chunky">
            <div className="border-b-2 border-white/20 bg-[radial-gradient(circle_at_70%_10%,rgba(240,138,93,0.35),transparent_60%)] px-6 pb-8 pt-8">
              <PlayerArt />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <h3 className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight text-white">
                <Play size={22} aria-hidden="true" /> {t("Video Player")}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-white/80">
                {t(
                  "Play the videos on your device in a player built for focus: the gestures and shortcuts you already know, plus sound, speed and caption controls most players don't have.",
                )}
              </p>
              <Points items={VIDEO_POINTS.map((p) => t(p))} dark />
              <Link href="/video-player" className="kp-btn-butter mt-6 self-start">
                {t("Play a video")} <ArrowRight size={15} />
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

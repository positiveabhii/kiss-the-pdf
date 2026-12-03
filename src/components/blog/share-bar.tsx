"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Check, Copy, Download, Link2, Mail, Share2 } from "lucide-react";
import { FaFacebook, FaLinkedin, FaReddit, FaTelegram, FaWhatsapp, FaXTwitter } from "react-icons/fa6";
import type { IconType } from "react-icons";

const focusRing = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-lilac";
const chip = `inline-flex h-9 items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 font-display text-[13px] font-bold text-ink shadow-chunky-sm transition-transform hover:-translate-y-0.5 hover:bg-butter ${focusRing}`;
const iconChip = `inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-white text-ink shadow-chunky-sm transition-transform hover:-translate-y-0.5 hover:bg-butter ${focusRing}`;

/** Clipboard API where available, with a textarea fallback for older or non-secure contexts. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

const noopSubscribe = () => () => {};

function useFlag(ms = 2000): [boolean, () => void] {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const t = setTimeout(() => setOn(false), ms);
    return () => clearTimeout(t);
  }, [on, ms]);
  return [on, () => setOn(true)];
}

/**
 * Share links for a blog post, plus (when `markdown` is given) "Copy as
 * Markdown" and "Download .md" for cross-posting the article elsewhere.
 */
export function ShareBar({
  url,
  title,
  hashtags = [],
  markdown,
  slug,
  label = "Share",
}: {
  url: string;
  title: string;
  hashtags?: string[];
  markdown?: string;
  slug: string;
  label?: string;
}) {
  const [copiedMd, flagMd] = useFlag();
  const [copiedLink, flagLink] = useFlag();
  // The OS share sheet (mostly phones). False during server render and hydration.
  const canNativeShare = useSyncExternalStore(
    noopSubscribe,
    () => typeof navigator.share === "function",
    () => false
  );

  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links: { name: string; href: string; Icon: IconType }[] = [
    { name: "X", href: `https://x.com/intent/post?text=${t}&url=${u}${hashtags.length ? `&hashtags=${hashtags.join(",")}` : ""}`, Icon: FaXTwitter },
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, Icon: FaLinkedin },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, Icon: FaFacebook },
    { name: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`, Icon: FaWhatsapp },
    { name: "Telegram", href: `https://t.me/share/url?url=${u}&text=${t}`, Icon: FaTelegram },
    { name: "Reddit", href: `https://www.reddit.com/submit?url=${u}&title=${t}`, Icon: FaReddit },
  ];

  const download = () => {
    if (!markdown) return;
    const href = URL.createObjectURL(new Blob([markdown], { type: "text/markdown;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = href;
    a.download = `${slug}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  };

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={label}>
      {markdown && (
        <>
          <button type="button" className={`${chip} !bg-butter`} onClick={async () => (await copyText(markdown)) && flagMd()}>
            {copiedMd ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            {copiedMd ? "Copied!" : "Copy as Markdown"}
          </button>
          <button type="button" className={chip} onClick={download}>
            <Download size={15} aria-hidden="true" /> .md
          </button>
          <span className="mx-1 h-6 w-0.5 bg-ink/20" aria-hidden="true" />
        </>
      )}
      <span className="font-display text-sm font-bold text-ink-muted">{label}:</span>
      {links.map(({ name, href, Icon }) => (
        <a key={name} href={href} target="_blank" rel="noopener noreferrer" className={iconChip} aria-label={`Share on ${name}`} title={`Share on ${name}`}>
          <Icon size={15} aria-hidden="true" />
        </a>
      ))}
      <a href={`mailto:?subject=${t}&body=${encodeURIComponent(`${title}\n\n${url}`)}`} className={iconChip} aria-label="Share by email" title="Share by email">
        <Mail size={15} aria-hidden="true" />
      </a>
      <button type="button" className={iconChip} onClick={async () => (await copyText(url)) && flagLink()} aria-label="Copy link" title="Copy link">
        {copiedLink ? <Check size={15} aria-hidden="true" /> : <Link2 size={15} aria-hidden="true" />}
      </button>
      {canNativeShare && (
        <button
          type="button"
          className={iconChip}
          onClick={() => navigator.share({ title, url }).catch(() => {})}
          aria-label="More sharing options"
          title="More sharing options"
        >
          <Share2 size={15} aria-hidden="true" />
        </button>
      )}
      <span className="sr-only" aria-live="polite">
        {copiedMd ? "Article copied as Markdown" : copiedLink ? "Link copied" : ""}
      </span>
    </div>
  );
}

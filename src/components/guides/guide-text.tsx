import Link from "@/i18n/link";
import { Fragment, type ReactNode } from "react";
import { getGuide } from "@/content/guides";

/** The guide pages were removed: a link to one now points at the tool it taught. */
function liveHref(href: string): string {
  const m = href.match(/^\/guides\/([a-z0-9-]+)/);
  if (!m) return href;
  const guide = getGuide(m[1]);
  return guide ? `/${guide.toolId}` : "/tools";
}

/** Renders guide text with `[label](href)` links and `**bold**`. */
export function GuideText({ text }: { text: string }) {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(<Fragment key={k++}>{text.slice(last, m.index)}</Fragment>);
    if (m[1] !== undefined) {
      const href = liveHref(m[2]);
      out.push(
        /^https?:\/\//.test(href) ? (
          <a key={k++} href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-violet-deep underline decoration-2 decoration-violet/40 underline-offset-[3px] transition-colors hover:bg-butter-soft hover:decoration-violet">
            {m[1]}
          </a>
        ) : (
          <Link key={k++} href={href} className="font-semibold text-violet-deep underline decoration-2 decoration-violet/40 underline-offset-[3px] transition-colors hover:bg-butter-soft hover:decoration-violet">
            {m[1]}
          </Link>
        )
      );
    } else {
      out.push(
        <strong key={k++} className="font-bold text-ink">
          {m[3]}
        </strong>
      );
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(<Fragment key={k++}>{text.slice(last)}</Fragment>);
  return <>{out}</>;
}

/** Plain-text version for JSON-LD and meta tags. */
export function guidePlainText(text: string): string {
  return text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1");
}

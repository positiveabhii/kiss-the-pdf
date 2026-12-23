import { Fragment, type ReactNode } from "react";

/**
 * Renders a translated string that contains tags, so a sentence with a link
 * stays one translatable string: rich(t("Read the <a>privacy policy</a>."), { a: (c) => <Link href="/privacy">{c}</Link> }).
 * Tags are <name>…</name>, not nested.
 */
export function rich(text: string, tags: Record<string, (children: ReactNode) => ReactNode>): ReactNode {
  const parts: ReactNode[] = [];
  const re = /<(\w+)>(.*?)<\/\1>/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const render = tags[m[1]];
    parts.push(<Fragment key={i++}>{render ? render(m[2]) : m[2]}</Fragment>);
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

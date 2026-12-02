"use client";

import { CodeBeautifier } from "./CodeBeautifier";

/** Html beautifier and minifier (see CodeBeautifier). */
export default function HtmlFormatter({ mode = "format" }: { mode?: string }) {
  return <CodeBeautifier lang="html" mode={mode} />;
}

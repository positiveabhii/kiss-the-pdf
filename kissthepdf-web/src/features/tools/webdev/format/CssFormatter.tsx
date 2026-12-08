"use client";

import { CodeBeautifier } from "./CodeBeautifier";

/** Css beautifier and minifier (see CodeBeautifier). */
export default function CssFormatter({ mode = "format" }: { mode?: string }) {
  return <CodeBeautifier lang="css" mode={mode} />;
}

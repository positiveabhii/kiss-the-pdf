"use client";

import { CodeBeautifier } from "./CodeBeautifier";

/** JavaScript beautifier and minifier (see CodeBeautifier). */
export default function JavascriptFormatter({ mode = "format" }: { mode?: string }) {
  return <CodeBeautifier lang="js" mode={mode} />;
}

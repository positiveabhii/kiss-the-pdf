"use client";

import { useCallback, useState } from "react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { CodeOutput } from "@/features/tools/kit/ui";
import { escapeRegex, jsString, pyString, unescapeRegex, type EscapeStyle } from "./regex-core";

const SAMPLE = "Price: $9.99 (incl. tax) [promo*] 50% off? a/b\\c";

const STYLE_NOTE: Record<EscapeStyle, string> = {
  js: "Escapes . * + ? ^ $ { } ( ) | [ ] \\ and /, so the text is safe in new RegExp() and in a /…/ literal, with or without the u flag.",
  python: "Same rules as Python 3.7+ re.escape(): regex operators, spaces, # & ~ and - get a backslash; letters, digits and _ do not.",
  posix: "POSIX extended regex (grep -E, sed -E, awk): escapes . [ ] ( ) * + ? { } | ^ $ and \\.",
  class: "For use inside [ … ]: only \\ ] [ ^ and - need escaping there.",
};

function snippets(out: string, style: EscapeStyle): string {
  switch (style) {
    case "js":
      return `// As a regex literal\nconst re = /${out}/g;\n\n// From a string\nconst re2 = new RegExp(${jsString(out)}, "g");`;
    case "python":
      return `import re\n\npattern = re.compile(${pyString(out)})`;
    case "posix":
      return `grep -E '${out.replace(/'/g, "'\\''")}' file.txt`;
    case "class":
      return `const re = /[${out}]/g;`;
  }
}

/** Escape literal text for a regex (JS, Python, POSIX, character class) or unescape it. */
export default function RegexEscape({ mode = "escape" }: { mode?: string }) {
  const [direction, setDirection] = useState<"escape" | "unescape">(mode === "unescape" ? "unescape" : "escape");
  const [style, setStyle] = useState<EscapeStyle>("js");

  const transform = useCallback(
    (input: string) => {
      if (direction === "unescape") return { output: unescapeRegex(input), note: "Backslash escapes removed; \\n, \\t, \\xHH and \\uHHHH became the characters they stand for." };
      const output = escapeRegex(input, style);
      const added = output.length - input.length;
      return { output, note: `${added} character${added === 1 ? "" : "s"} escaped. ${STYLE_NOTE[style]}` };
    },
    [direction, style]
  );

  return (
    <TextTransformTool
      transform={transform}
      sample={SAMPLE}
      swappable
      inputLabel={direction === "escape" ? "Literal text" : "Escaped pattern"}
      outputLabel={direction === "escape" ? "Escaped for regex" : "Literal text"}
      inputPlaceholder={direction === "escape" ? "Type the exact text you want to match, e.g. $9.99 (USD)" : "Paste an escaped pattern, e.g. \\$9\\.99 \\(USD\\)"}
      outputFileName="regex.txt"
      options={
        <>
          <SegmentedControl
            label="Direction"
            size="sm"
            value={direction}
            onChange={setDirection}
            options={[
              { value: "escape", label: "Escape" },
              { value: "unescape", label: "Unescape" },
            ]}
          />
          {direction === "escape" && (
            <SegmentedControl
              label="Syntax"
              size="sm"
              value={style}
              onChange={setStyle}
              options={[
                { value: "js", label: "JavaScript" },
                { value: "python", label: "Python re.escape" },
                { value: "posix", label: "POSIX ERE" },
                { value: "class", label: "Inside [ ]" },
              ]}
            />
          )}
        </>
      }
      belowOutput={(out) => (direction === "escape" ? <CodeOutput title="Ready to paste" code={snippets(out, style)} /> : null)}
    />
  );
}

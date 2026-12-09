import { Fragment } from "react";
import { cn } from "@/lib/utils";

/** A prompt with its unfilled [BLANKS] highlighted (same rule as promptBlanks in prompt-core.ts). */
export function PromptText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const parts = text.split(/(\[[A-Z][^\][a-z\n]*\])/g);
  return (
    <pre
      className={cn(
        "kp-scroll overflow-auto whitespace-pre-wrap break-words rounded-lg border-2 border-ink bg-cream p-3 font-mono text-[12.5px] leading-[1.6] text-ink",
        className,
      )}
    >
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded bg-butter px-0.5 text-ink">
            {part}
          </mark>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </pre>
  );
}

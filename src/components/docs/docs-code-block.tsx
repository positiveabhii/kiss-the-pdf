"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface DocsCodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
}

export function DocsCodeBlock({ code, language = "bash", filename }: DocsCodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-5 overflow-hidden rounded-xl border-2 border-ink bg-ink font-mono text-xs text-white shadow-chunky">
      <div className="flex items-center justify-between border-b-2 border-ink bg-violet-night px-4 py-2">
        <span className="flex items-center gap-2 font-sans text-[12px] font-semibold text-white/85">
          <span className="flex gap-1" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-coral" />
            <span className="h-2 w-2 rounded-full bg-butter" />
            <span className="h-2 w-2 rounded-full bg-mint" />
          </span>
          {filename || language.toUpperCase()}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 rounded-md border border-white/20 px-2 py-0.5 font-sans text-[11px] font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Copy code snippet"
        >
          {copied ? (
            <>
              <Check size={13} className="text-mint" />
              <span className="text-mint">Copied!</span>
            </>
          ) : (
            <>
              <Copy size={13} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto whitespace-pre p-4 font-mono text-[12.5px] leading-relaxed text-white/90">
        <code>{code.trim()}</code>
      </div>
    </div>
  );
}

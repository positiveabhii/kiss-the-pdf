"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Checkbox } from "@/features/tools/core/ui";
import { DEFAULT_PLAIN, toPlainText, type PlainOptions } from "./plain-core";
import { InputPanel, Notice, OptionsBar, OutputPanel, StatusLine, useUndoableText } from "./shell";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `𝐊𝐢𝐬𝐬𝐓𝐡𝐞𝐏𝐃𝐅 ✨ 𝓯𝓻𝓮𝓮 𝓽𝓸𝓸𝓵𝓼
ⓝⓞ ⓤⓟⓛⓞⓐⓓ · ꜱᴍᴀʟʟ ᴄᴀᴘꜱ · ｗｉｄｅ ｔｅｘｔ
𝔊𝔬𝔱𝔥𝔦𝔠 and 𝕕𝕠𝕦𝕓𝕝𝕖 and s̶t̶r̶i̶k̶e̶ and u̲n̲d̲e̲r̲l̲i̲n̲e̲`;

/** Turn Unicode "fancy fonts" (bold, script, bubble, small caps, wide, strikethrough) back into normal letters. */
export default function FancyToPlain() {
  const t = useT();
  const input = useUndoableText();
  const [o, setO] = useState<PlainOptions>(DEFAULT_PLAIN);
  const set = <K extends keyof PlainOptions>(k: K, v: PlainOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const deferred = useDeferredValue(input.text);
  const result = useMemo(() => toPlainText(deferred, o), [deferred, o]);

  return (
    <div className="w-full space-y-3 text-left">
      <OptionsBar className="items-center">
        <Checkbox id="fp-nfkc" label={msg("Also normalise ligatures, fractions and full-width")} checked={o.nfkc} onChange={(v) => set("nfkc", v)} />
        <Checkbox id="fp-lines" label={msg("Remove strikethrough and underline")} checked={o.lines} onChange={(v) => set("lines", v)} />
        <Checkbox id="fp-flip" label={msg("Text is upside down")} checked={o.upsideDown} onChange={(v) => set("upsideDown", v)} />
        <Checkbox id="fp-deco" label={msg("Remove decorations (★ ♡ ✿)")} checked={o.decorations} onChange={(v) => set("decorations", v)} />
      </OptionsBar>
      <div className="grid gap-3 lg:grid-cols-2">
        <InputPanel title={msg("Fancy text")} value={input.text} onChange={input.set} sample={SAMPLE} canUndo={input.canUndo} onUndo={input.undo} placeholder={msg("Paste a styled bio, name or caption…")} id="fp-input" />
        <OutputPanel title={msg("Plain text")} value={result.output} fileName="plain.txt" />
      </div>
      {deferred && <Notice>{result.changed ? result.changed === 1 ? t("1 styled character converted to normal letters.") : t("{count} styled characters converted to normal letters.", { count: result.changed.toLocaleString() }) : t("No styled letters found: this text is already plain.")}</Notice>}
      <StatusLine>{t("Plain text is searchable, read correctly by screen readers and accepted by forms that reject symbols")}</StatusLine>
    </div>
  );
}

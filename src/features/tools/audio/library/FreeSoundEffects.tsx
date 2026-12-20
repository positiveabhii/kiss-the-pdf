"use client";

import { BadgeCheck } from "lucide-react";
import { Workbench } from "@/features/tools/kit/ui";
import { LIBRARY_SOUNDS } from "./manifest";
import { SoundLibrary } from "./SoundLibrary";

const SFX = LIBRARY_SOUNDS.filter((s) => s.kind === "sfx").length;
const MUSIC = LIBRARY_SOUNDS.length - SFX;

/** Standalone page: browse, preview and download the library. */
export default function FreeSoundEffects() {
  return (
    <Workbench>
      <div className="flex items-start gap-2.5 rounded-xl border-2 border-ink bg-mint-soft px-3 py-2.5 text-xs text-ink">
        <BadgeCheck size={16} className="mt-px shrink-0" aria-hidden="true" />
        <p className="min-w-0">
          <strong>
            {SFX} sound effects and {MUSIC} music loops, all original and CC0.
          </strong>{" "}
          Every sound was synthesised by KissThePDF&apos;s own code, so you can use it in videos, podcasts, games and apps, commercial or not, without credit. No sign-up; files download straight from this site as MP3.
        </p>
      </div>
      <SoundLibrary />
    </Workbench>
  );
}

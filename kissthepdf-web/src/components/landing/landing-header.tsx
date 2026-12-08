import { cn } from "@/lib/utils";

/** Wordmark: butter "KP" tile + chunky name. Used by the home page footer. */
export function Wordmark({ dark = false }: { dark?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <span className="kp-tile h-9 w-9 bg-butter font-display text-sm font-extrabold">KP</span>
      <span className={cn("font-display text-xl font-extrabold tracking-tight", dark ? "text-white" : "text-ink")}>
        kissthepdf<span className="text-violet">.</span>
      </span>
    </span>
  );
}

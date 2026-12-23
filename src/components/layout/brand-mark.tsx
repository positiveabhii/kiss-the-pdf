import Link from "@/i18n/link";
import { cn } from "@/lib/utils";

/** KissThePDF logo: a butter "KP" tile with an ink outline, plus the wordmark. */
export function BrandMark({ compact = false, subtitle, onClick, className, href = "/" }: { compact?: boolean; subtitle?: string; onClick?: () => void; className?: string; href?: string }) {
  return (
    <Link href={href} onClick={onClick} className={cn("flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet", className)}>
      <span className="kp-tile h-8 w-8 shrink-0 rounded-lg bg-butter font-display text-[13px] font-extrabold tracking-tight">KP</span>
      {!compact && (
        <span className="flex min-w-0 flex-col leading-none">
          <span className="truncate font-display text-[17px] font-extrabold tracking-tight text-ink">KissThePDF</span>
          {subtitle && <span className="mt-1 truncate font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted">{subtitle}</span>}
        </span>
      )}
    </Link>
  );
}

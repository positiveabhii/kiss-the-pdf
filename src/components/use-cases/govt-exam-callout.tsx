import Link from "@/i18n/link";
import { ArrowRight, Landmark } from "lucide-react";
import { casePath, useCases } from "@/content/use-cases";
import { getT } from "@/i18n/server";

/** Home page link to the use-case hub. */
export async function GovtExamCallout() {
  const t = await getT();
  const count = useCases.length;
  if (count === 0) return null;
  return (
    <section className="px-4 pb-4 sm:px-8">
      <Link
        href={casePath()}
        className="kp-card kp-card-hover group flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:gap-5"
      >
        <span className="kp-tile h-12 w-12 shrink-0 bg-butter" aria-hidden="true">
          <Landmark size={22} strokeWidth={2.2} />
        </span>
        <span className="min-w-0 flex-1 space-y-1">
          <span className="block font-display text-lg font-extrabold tracking-tight text-ink">{t("Exam forms & ID documents")}</span>
          <span className="block text-sm leading-relaxed text-ink-soft">
            {t("Tools already set to official upload rules: NEET, JEE Main, CUET, GATE, IBPS, RRB, RPSC, scholarships, driving licence, masked Aadhaar. Each quotes the official spec and when it was last checked.")}
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[12px] font-bold uppercase tracking-wider text-ink group-hover:text-violet">
          {t("See all {count} pages", { count })} <ArrowRight size={14} aria-hidden="true" />
        </span>
      </Link>
    </section>
  );
}

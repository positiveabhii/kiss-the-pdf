import Link from "next/link";
import { ArrowRight, Briefcase, Code2, GraduationCap, Home, Palette, ShieldCheck, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { EN, type I18n } from "@/i18n/core";
import type { MessageKey } from "@/i18n/messages/en";

/**
 * "Made for what you're doing": six audiences, each with five concrete
 * results that link straight to the tool or preset page that produces them.
 * Server component; copy lives in the `home.uc.*` messages so it is localized.
 *
 * Every href must be a tool page, a variant page, a category hub or a blog
 * post that exists (the home page test in the SEO checks follows these links).
 */
type Outcome = {
  /** Message key of the result, phrased as what you walk away with. */
  key: MessageKey;
  /** Tool id, used to show the tool's localized name when it has one. */
  id: string;
  /** English tool name (fallback, and for preset pages that have no translation). */
  tool: string;
  href: string;
};

type UseCase = {
  id: "students" | "business" | "developers" | "creators" | "privacy" | "everyday";
  icon: LucideIcon;
  /** Pastel from the matching category (see src/config/category-style.ts). */
  band: string;
  soft: string;
  outcomes: Outcome[];
  /** "See more" link: the best hub or roundup for this audience. */
  more: string;
};

const o = (key: MessageKey, id: string, tool: string, href = `/${id}`): Outcome => ({ key, id, tool, href });

export const USE_CASES: UseCase[] = [
  {
    id: "students",
    icon: GraduationCap,
    band: "bg-sky",
    soft: "bg-sky-soft",
    more: "/blog/free-tools-for-students",
    outcomes: [
      o("home.uc.students.o1", "cgpa-to-percentage-calculator", "CGPA to Percentage"),
      o("home.uc.students.o2", "word-counter", "Word Counter"),
      o("home.uc.students.o3", "merge-pdf", "Merge PDF"),
      o("home.uc.students.o4", "compress-pdf-to-100kb", "Compress PDF to 100 KB"),
      o("home.uc.students.o5", "pomodoro-timer", "Pomodoro Timer"),
    ],
  },
  {
    id: "business",
    icon: Briefcase,
    band: "bg-cobalt",
    soft: "bg-cobalt-soft",
    more: "/blog/free-tools-for-freelancers-in-india",
    outcomes: [
      o("home.uc.business.o1", "gst-invoice-generator", "GST Invoice Generator"),
      o("home.uc.business.o2", "quotation-generator", "Quotation Generator"),
      o("home.uc.business.o3", "upi-qr-code-generator", "UPI QR Code Generator"),
      o("home.uc.business.o4", "profit-margin-calculator", "Profit Margin Calculator"),
      o("home.uc.business.o5", "freelance-rate-calculator", "Freelance Rate Calculator"),
    ],
  },
  {
    id: "developers",
    icon: Code2,
    band: "bg-stone",
    soft: "bg-stone-soft",
    more: "/tools/developer",
    outcomes: [
      o("home.uc.developers.o1", "json-formatter", "JSON Formatter"),
      o("home.uc.developers.o2", "regex-tester", "Regex Tester"),
      o("home.uc.developers.o3", "jwt-decoder", "JWT Decoder"),
      o("home.uc.developers.o4", "curl-converter", "cURL Converter"),
      o("home.uc.developers.o5", "csv-to-json", "CSV to JSON"),
    ],
  },
  {
    id: "creators",
    icon: Palette,
    band: "bg-plum",
    soft: "bg-plum-soft",
    more: "/tools/fonts",
    outcomes: [
      o("home.uc.creators.o1", "gotham-font-alternative", "Gotham Font Alternatives"),
      o("home.uc.creators.o2", "free-fonts", "Free Fonts"),
      o("home.uc.creators.o3", "gradient-generator", "Gradient Generator"),
      o("home.uc.creators.o4", "favicon-generator", "Favicon Generator"),
      o("home.uc.creators.o5", "instagram-font-generator", "Instagram Font Generator"),
    ],
  },
  {
    id: "privacy",
    icon: ShieldCheck,
    band: "bg-lilac",
    soft: "bg-lilac-soft",
    more: "/tools/security",
    outcomes: [
      o("home.uc.privacy.o1", "encrypt-file", "Encrypt File"),
      o("home.uc.privacy.o2", "remove-photo-location", "Remove Photo Location"),
      o("home.uc.privacy.o3", "redact-pdf", "Redact PDF"),
      o("home.uc.privacy.o4", "password-generator", "Password Generator"),
      o("home.uc.privacy.o5", "file-checksum-calculator", "File Checksum Calculator"),
    ],
  },
  {
    id: "everyday",
    icon: Home,
    band: "bg-sand",
    soft: "bg-sand-soft",
    more: "/tools/utilities",
    outcomes: [
      o("home.uc.everyday.o1", "emi-calculator", "EMI Calculator"),
      o("home.uc.everyday.o2", "unit-converter", "Unit Converter"),
      o("home.uc.everyday.o3", "time-zone-converter", "Time Zone Converter"),
      o("home.uc.everyday.o4", "working-days-calculator", "Working Days Calculator"),
      o("home.uc.everyday.o5", "wifi-qr-code-generator", "Wi-Fi QR Code Generator"),
    ],
  },
];

export function UseCases({ i18n = EN }: { i18n?: I18n }) {
  const { t, href } = i18n;
  return (
    <section id="use-cases" aria-labelledby="use-cases-heading" className="scroll-mt-20 px-4 py-12 sm:px-8">
      <div className="mb-6 max-w-3xl">
        <p className="font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-ink-muted">{t("home.ucEyebrow")}</p>
        <h2 id="use-cases-heading" className="mt-1 font-display text-4xl font-extrabold uppercase leading-[0.92] tracking-[-0.045em] text-ink sm:text-6xl">
          {t("home.ucHeading")}{" "}
          <span className="inline-block -rotate-1 border-[3px] border-ink bg-butter px-2 shadow-chunky">{t("home.ucHeadingAccent")}</span>
        </h2>
        <p className="mt-4 text-[16px] leading-relaxed text-ink">{t("home.ucLead")}</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2 2xl:grid-cols-3">
        {USE_CASES.map((uc) => {
          const Icon = uc.icon;
          return (
            <article key={uc.id} aria-labelledby={`uc-${uc.id}`} className="kp-card flex flex-col overflow-hidden">
              <header className={cn("relative overflow-hidden border-b-2 border-ink p-5", uc.band)}>
                <div className="kp-dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
                <div className="relative flex items-start gap-3">
                  <span className="kp-tile h-12 w-12 shrink-0 bg-white">
                    <Icon size={22} strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 id={`uc-${uc.id}`} className="font-display text-2xl font-extrabold uppercase leading-none tracking-[-0.03em] text-ink">
                      {t(`home.uc.${uc.id}.title` as MessageKey)}
                    </h3>
                    <p className="mt-1.5 text-sm font-medium text-ink">{t(`home.uc.${uc.id}.blurb` as MessageKey)}</p>
                  </div>
                </div>
              </header>
              <ul className="flex-1 divide-y-2 divide-ink/10 px-2 py-1">
                {uc.outcomes.map((out) => (
                  <li key={out.key}>
                    <Link href={href(out.href)} className="group flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-cream">
                      <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 border-ink", uc.soft)} aria-hidden="true">
                        <ArrowRight size={12} strokeWidth={3} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-[15px] font-extrabold leading-snug text-ink">{t(out.key)}</span>
                        <span className="block font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">{i18n.toolName(out.id, out.tool)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={href(uc.more)}
                className={cn("flex items-center justify-between border-t-2 border-ink px-5 py-3 font-display text-sm font-extrabold uppercase tracking-tight text-ink", uc.soft)}
              >
                {t(`home.uc.${uc.id}.more` as MessageKey)} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}

import Link from "next/link";
import { ArrowRight, Briefcase, Code2, GraduationCap, Home, Palette, ShieldCheck, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { NEW_TAB } from "@/lib/new-tab";

/**
 * "Made for what you're doing": six audiences, each with five concrete
 * results that link straight to the tool or preset page that produces them.
 * Server component.
 *
 * Every href must be a tool page, a variant page or a category hub that
 * exists (the internal-link crawl follows these links).
 */
type Outcome = {
  /** The result, phrased as what you walk away with. */
  key: string;
  /** Tool id. */
  id: string;
  /** Tool name shown under the result. */
  tool: string;
  href: string;
};

type UseCase = {
  id: "students" | "business" | "developers" | "creators" | "privacy" | "everyday";
  title: string;
  blurb: string;
  /** Label of the "see more" link. */
  moreLabel: string;
  icon: LucideIcon;
  /** Pastel from the matching category (see src/config/category-style.ts). */
  band: string;
  soft: string;
  outcomes: Outcome[];
  /** "See more" link: the best hub or roundup for this audience. */
  more: string;
};

const o = (key: string, id: string, tool: string, href = `/${id}`): Outcome => ({ key, id, tool, href });

export const USE_CASES: UseCase[] = [
  {
    id: "students",
    title: "For students",
    blurb: "Grades, essays and exam uploads, sorted before the deadline.",
    moreLabel: "Free tools for students",
    icon: GraduationCap,
    band: "bg-sky",
    soft: "bg-sky-soft",
    more: "/tools/utilities",
    outcomes: [
      o("Convert your CGPA to a percentage", "cgpa-to-percentage-calculator", "CGPA to Percentage"),
      o("Check your essay against the word limit", "word-counter", "Word Counter"),
      o("Merge assignment scans into one PDF", "merge-pdf", "Merge PDF"),
      o("Shrink a form upload to under 100 KB", "compress-pdf-to-100kb", "Compress PDF to 100 KB"),
      o("Study in 25-minute focus blocks", "pomodoro-timer", "Pomodoro Timer"),
    ],
  },
  {
    id: "business",
    title: "Freelancers & small business",
    blurb: "Quote, bill and get paid without a subscription.",
    moreLabel: "All business tools",
    icon: Briefcase,
    band: "bg-cobalt",
    soft: "bg-cobalt-soft",
    more: "/tools/business",
    outcomes: [
      o("Download a GST invoice PDF", "gst-invoice-generator", "GST Invoice Generator"),
      o("Send a client a professional quotation", "quotation-generator", "Quotation Generator"),
      o("Get paid with your own UPI QR code", "upi-qr-code-generator", "UPI QR Code Generator"),
      o("Check your profit margin before you quote", "profit-margin-calculator", "Profit Margin Calculator"),
      o("Work out the hourly rate you need", "freelance-rate-calculator", "Freelance Rate Calculator"),
    ],
  },
  {
    id: "developers",
    title: "Developers",
    blurb: "Debug API data without pasting secrets into a server.",
    moreLabel: "All developer tools",
    icon: Code2,
    band: "bg-stone",
    soft: "bg-stone-soft",
    more: "/tools/developer",
    outcomes: [
      o("Format and validate messy JSON", "json-formatter", "JSON Formatter"),
      o("Test a regex against real input", "regex-tester", "Regex Tester"),
      o("Decode a JWT locally", "jwt-decoder", "JWT Decoder"),
      o("Turn a cURL command into fetch or Python", "curl-converter", "cURL Converter"),
      o("Convert a CSV export to JSON", "csv-to-json", "CSV to JSON"),
    ],
  },
  {
    id: "creators",
    title: "Designers & creators",
    blurb: "Fonts, colours and assets for your brand, free to use.",
    moreLabel: "Browse the free fonts",
    icon: Palette,
    band: "bg-plum",
    soft: "bg-plum-soft",
    more: "/tools/fonts",
    outcomes: [
      o("Get free fonts that look like Gotham", "gotham-font-alternative", "Gotham Font Alternatives"),
      o("Download free fonts for commercial use", "free-fonts", "Free Fonts"),
      o("Build a gradient and copy the CSS", "gradient-generator", "Gradient Generator"),
      o("Make a favicon set from your logo", "favicon-generator", "Favicon Generator"),
      o("Write fancy text for your Instagram bio", "instagram-font-generator", "Instagram Font Generator"),
    ],
  },
  {
    id: "privacy",
    title: "Privacy & security",
    blurb: "Protect what you share before it leaves your device.",
    moreLabel: "All file & privacy tools",
    icon: ShieldCheck,
    band: "bg-lilac",
    soft: "bg-lilac-soft",
    more: "/tools/privacy",
    outcomes: [
      o("Encrypt a file before you send it", "encrypt-file", "Encrypt File"),
      o("Remove location data from photos", "remove-photo-location", "Remove Photo Location"),
      o("Redact names and numbers from a PDF", "redact-pdf", "Redact PDF"),
      o("Create a strong password or passphrase", "password-generator", "Password Generator"),
      o("Check a download's SHA-256 checksum", "file-checksum-calculator", "File Checksum Calculator"),
    ],
  },
  {
    id: "everyday",
    title: "Everyday",
    blurb: "Quick answers for money, dates, units and home.",
    moreLabel: "All everyday utilities",
    icon: Home,
    band: "bg-sand",
    soft: "bg-sand-soft",
    more: "/tools/utilities",
    outcomes: [
      o("Calculate your loan EMI", "emi-calculator", "EMI Calculator"),
      o("Convert kilometres, kilos and °F", "unit-converter", "Unit Converter"),
      o("Find a meeting time across time zones", "time-zone-converter", "Time Zone Converter"),
      o("Count working days to a deadline", "working-days-calculator", "Working Days Calculator"),
      o("Make a Wi-Fi QR code for guests", "wifi-qr-code-generator", "Wi-Fi QR Code Generator"),
    ],
  },
];

export function UseCases() {
  return (
    <section id="use-cases" aria-labelledby="use-cases-heading" className="scroll-mt-20 px-4 py-12 sm:px-8">
      <div className="mb-6 max-w-3xl">
        <p className="font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-ink-muted">{"Use cases"}</p>
        <h2 id="use-cases-heading" className="mt-1 font-display text-4xl font-extrabold uppercase leading-[0.92] tracking-[-0.045em] text-ink sm:text-6xl">
          {"Free PDF & web tools"}{" "}
          <span className="inline-block -rotate-1 border-[3px] border-ink bg-butter px-2 shadow-chunky">{"by job"}</span>
        </h2>
        <p className="mt-4 text-[16px] leading-relaxed text-ink">{"Skip the feature lists. Pick what you're doing and go straight to the result, made on your own device."}</p>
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
                      {uc.title}
                    </h3>
                    <p className="mt-1.5 text-sm font-medium text-ink">{uc.blurb}</p>
                  </div>
                </div>
              </header>
              <ul className="flex-1 divide-y-2 divide-ink/10 px-2 py-1">
                {uc.outcomes.map((out) => (
                  <li key={out.key}>
                    <Link href={out.href} {...NEW_TAB} className="group flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-cream">
                      <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 border-ink", uc.soft)} aria-hidden="true">
                        <ArrowRight size={12} strokeWidth={3} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-[15px] font-extrabold leading-snug text-ink">{out.key}</span>
                        <span className="block font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">{out.tool}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={uc.more}
                className={cn("flex items-center justify-between border-t-2 border-ink px-5 py-3 font-display text-sm font-extrabold uppercase tracking-tight text-ink", uc.soft)}
              >
                {uc.moreLabel} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}

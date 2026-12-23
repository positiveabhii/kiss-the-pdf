import Link from "@/i18n/link";
import { ArrowRight, BadgeCheck, LayoutGrid, ServerOff, type LucideIcon } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { ToolIcon } from "@/components/layout/tool-icon";
import { cn } from "@/lib/utils";
import { CONTRIBUTORS, LAST_COMMIT_DATE, REPO_LINKS } from "./repo-snapshot";
import type { HomeArea } from "./home-start";
import { getT } from "@/i18n/server";
import { rich } from "@/i18n/rich";

type Prop = {
  id?: string;
  icon: LucideIcon | typeof FaGithub;
  tone: string;
  title: string;
  text: string;
  /** How a visitor can check the claim for themselves. */
  proof: string;
  link: { label: string; href: string; external?: boolean };
};

/**
 * Four promises, each with a way to check it and a link to go further. The
 * first card carries the #verify and #how-it-works anchors other pages link to.
 */
export async function ValueProps({ toolCountLabel, areas }: { toolCountLabel: string; areas: HomeArea[] }) {
  const t = await getT();
  const props: Prop[] = [
    {
      id: "verify",
      icon: ServerOff,
      tone: "bg-mint",
      title: t("Your files never leave your device"),
      text: t("pdf.js, pdf-lib, qpdf in WebAssembly and the browser's own Web Crypto do the work on your processor. There is no upload step, so there is nothing to delete."),
      proof: t("Load a tool, switch on airplane mode and run it: it still works. Or watch the Network tab: no request carries your file."),
      link: { label: t("Read the privacy model"), href: "/privacy" },
    },
    {
      icon: BadgeCheck,
      tone: "bg-butter",
      title: t("Free, with no catch"),
      text: t("No sign-up, no daily limit, no watermark, no paywall and no ads. Optional AI features use your own key, billed by the provider you pick."),
      proof: t("There is no account to create: open any tool and use it straight away."),
      link: { label: t("Browse all {count} tools", { count: toolCountLabel }), href: "/tools" },
    },
    {
      icon: FaGithub,
      tone: "bg-lilac",
      title: t("Open source under MIT"),
      text: t("Every line of the site is public. Read how a tool handles your file, run it on your own machine, fork it or send a fix."),
      proof: LAST_COMMIT_DATE
        ? t("{count} contributors so far, last commit {date}.", { count: CONTRIBUTORS.length, date: LAST_COMMIT_DATE })
        : t("{count} contributors so far.", { count: CONTRIBUTORS.length }),
      link: { label: t("Read the code on GitHub"), href: REPO_LINKS.repo, external: true },
    },
    {
      icon: LayoutGrid,
      tone: "bg-sky",
      title: t("One toolbox for most file jobs"),
      text: t("A full PDF toolkit, plus invoices and receipts, fonts, design, developer, data, privacy and everyday tools, all in the same place."),
      proof: "",
      link: { label: t("See every category"), href: "/tools" },
    },
  ];

  return (
    <section id="how-it-works" aria-labelledby="value-heading" className="scroll-mt-20 px-4 py-14 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-ink-muted">{t("Why KissThePDF")}</p>
          <h2 id="value-heading" className="mt-2 font-display text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1] tracking-[-0.04em] text-ink">
            {rich(t("Free, private and open. <m>Check all three.</m>"), {
              m: (c) => <span className="inline-block -rotate-1 border-[3px] border-ink bg-butter px-2 shadow-chunky">{c}</span>,
            })}
          </h2>
          <p className="mt-4 text-[16px] leading-relaxed text-ink-soft">
            {t("Most online tools upload your file, process it on their servers and promise to delete it later. KissThePDF runs in your browser instead, and every claim on this page can be checked.")}
          </p>
        </div>

        <ul className="mt-8 grid gap-5 md:grid-cols-2">
          {props.map(({ id, icon: Icon, tone, title, text, proof, link }) => (
            <li key={title} id={id} className="kp-card flex scroll-mt-24 flex-col p-5 sm:p-6">
              <span className={cn("kp-tile h-11 w-11", tone)}>
                <Icon size={20} aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-xl font-extrabold tracking-tight text-ink sm:text-[22px]">{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{text}</p>
              {proof ? (
                <p className="mt-3 border-l-4 border-ink/15 pl-3 text-[14px] leading-relaxed text-ink">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">{t("Check it:")} </span>
                  {proof}
                </p>
              ) : (
                <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={t("Tool categories")}>
                  {areas.map((area) => (
                    <li key={area.href}>
                      <Link href={area.href} className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white py-0.5 pl-0.5 pr-2.5 text-[12.5px] font-bold text-ink transition-transform hover:-translate-y-px">
                        <span className={cn("kp-tile h-5 w-5 rounded-full !shadow-none", area.tile)}>
                          <ToolIcon name={area.icon} size={11} strokeWidth={2.4} aria-hidden="true" />
                        </span>
                        {t(area.label)}
                        <span className="font-mono text-[10.5px] text-ink-muted">{area.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <span className="mt-auto pt-5">
                {link.external ? (
                  <a href={link.href} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1.5 font-mono text-[12px] font-bold uppercase tracking-wider text-ink">
                    {link.label} <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </a>
                ) : (
                  <Link href={link.href} className="group inline-flex items-center gap-1.5 font-mono text-[12px] font-bold uppercase tracking-wider text-ink">
                    {link.label} <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                )}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-5 max-w-3xl text-[13px] leading-relaxed text-ink-muted">
          {t("The one exception is optional AI: when you click an AI action, what it needs goes from your browser straight to the provider you chose, with your own key.")}
        </p>
      </div>
    </section>
  );
}

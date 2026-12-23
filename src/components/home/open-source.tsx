import Image from "next/image";
import { ArrowRight, BookOpen, CircleDot, GitCommitHorizontal, GitFork, Lightbulb, Plus, Star, Users, Wrench } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { cn } from "@/lib/utils";
import { CONTRIBUTORS, REPO, REPO_LINKS, SNAPSHOT_DATE, displayName, shortDate, weekStreak, type Contributor } from "./repo-snapshot";
import { getT } from "@/i18n/server";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";
import type { Translate } from "@/i18n/format";

const EXTERNAL = { target: "_blank", rel: "noopener noreferrer" } as const;

const CTAS = [
  {
    icon: CircleDot,
    tone: "bg-mint",
    title: msg("Pick a good first issue"),
    text: (t: Translate) =>
      REPO.goodFirstIssues === 1
        ? t("1 open issue labelled for newcomers: small, well-scoped and ready for a first pull request.")
        : REPO.goodFirstIssues > 0
          ? t("{count} open issues labelled for newcomers: small, well-scoped and ready for a first pull request.", { count: REPO.goodFirstIssues })
          : t("Small, well-scoped issues for your first pull request."),
    action: msg("See good first issues"),
    href: REPO_LINKS.goodFirstIssues,
  },
  {
    icon: Lightbulb,
    tone: "bg-butter",
    title: msg("Suggest an idea"),
    text: (t: Translate) => t("A tool you wish existed, or a better way to do one we have. A short issue is enough to start."),
    action: msg("Open an idea"),
    href: REPO_LINKS.suggestIdea,
  },
  {
    icon: Wrench,
    tone: "bg-sky",
    title: msg("Start building"),
    text: (t: Translate) => t("Clone the repo, then npm install and npm run dev. The guide covers setup, checks and the rules every tool keeps."),
    action: msg("Read CONTRIBUTING.md"),
    href: REPO_LINKS.contributing,
  },
] as const;

/**
 * "Built in the open": repo stats, every
 * contributor (sorted by commits, with their own weekly strip), and three
 * ways to join. All numbers come from src/content/contributors.json.
 */
export async function OpenSource() {
  const t = await getT();
  const totalCommits = CONTRIBUTORS.reduce((sum, c) => sum + c.contributions, 0);
  const stats = [
    { icon: Users, value: String(CONTRIBUTORS.length), label: t("Contributors"), href: REPO_LINKS.contributors },
    { icon: Star, value: String(REPO.stars), label: t("Stars"), href: REPO_LINKS.repo },
    { icon: GitFork, value: String(REPO.forks), label: t("Forks"), href: `${REPO_LINKS.repo}/forks` },
    { icon: CircleDot, value: String(REPO.goodFirstIssues), label: t("Good first issues"), href: REPO_LINKS.goodFirstIssues },
    { icon: BookOpen, value: REPO.license ?? "MIT", label: t("Licence"), href: REPO_LINKS.licence },
    ...(REPO.lastCommit ? [{ icon: GitCommitHorizontal, value: shortDate(REPO.lastCommit), label: t("Latest commit"), href: `${REPO_LINKS.repo}/commits` }] : []),
  ];

  return (
    <section id="open-source" aria-labelledby="open-source-heading" className="scroll-mt-20 px-4 py-14 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-ink-muted">{t("Open source · MIT licence")}</p>
            <h2 id="open-source-heading" className="mt-2 font-display text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1] tracking-[-0.04em] text-ink">
              {rich(t("Built in the open. <m>Come build it.</m>"), {
                m: (c) => <span className="inline-block -rotate-1 border-[3px] border-ink bg-mint px-2 shadow-chunky">{c}</span>,
              })}
            </h2>
            <p className="mt-4 text-[16px] leading-relaxed text-ink-soft">
              {t("{people} people have shipped {commits} commits so far. Pick an issue, suggest a tool, or build one yourself: every merged pull request puts you on this wall.", {
                people: CONTRIBUTORS.length,
                commits: totalCommits,
              })}
            </p>
          </div>
          <a href={REPO_LINKS.repo} {...EXTERNAL} className="kp-btn-ink shrink-0 !rounded-xl">
            <FaGithub size={17} aria-hidden="true" /> {t("Star on GitHub")} <span className="font-mono text-[13px] opacity-80">{`★ ${REPO.stars}`}</span>
          </a>
        </div>

        {/* Repo stats */}
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {stats.map(({ icon: Icon, value, label, href }) => (
            <li key={label}>
              <a href={href} {...EXTERNAL} className="kp-card kp-card-hover flex h-full items-center gap-3 p-3.5">
                <Icon size={18} strokeWidth={2.2} className="shrink-0 text-ink" aria-hidden="true" />
                <span className="min-w-0">
                  <span className={cn("block whitespace-nowrap font-display font-extrabold leading-none text-ink", value.length > 5 ? "text-lg" : "text-2xl")}>{value}</span>
                  <span className="mt-1 block font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-muted">{label}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>

        {/* Contributor wall */}
        <h3 className="mt-10 font-display text-2xl font-extrabold tracking-tight text-ink">{t("Everyone who has shipped code")}</h3>
        <p className="mt-1 text-sm text-ink-soft">{t("Sorted by commits. The strip is each person's commits per week over the last 26 weeks.")}</p>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CONTRIBUTORS.map((c, i) => (
            <li key={c.login}>
              <ContributorCard c={c} rank={i + 1} t={t} />
            </li>
          ))}
          <li>
            <a
              href={REPO_LINKS.goodFirstIssues}
              {...EXTERNAL}
              className="group flex h-full min-h-[150px] flex-col justify-between gap-3 rounded-2xl border-2 border-dashed border-ink/50 p-4 transition-colors hover:border-ink hover:bg-mint-soft"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-dashed border-ink/50 text-ink group-hover:border-ink">
                  <Plus size={20} strokeWidth={2.5} aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-display text-[17px] font-extrabold leading-tight text-ink">{t("Your face here")}</span>
                  <span className="block text-[13px] text-ink-soft">{t("One merged pull request is all it takes.")}</span>
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
                {t("Find a first issue")} <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </a>
          </li>
        </ul>

        {/* Ways in */}
        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {CTAS.map(({ icon: Icon, tone, title, text, action, href }) => (
            <li key={title}>
              <a href={href} {...EXTERNAL} className="kp-card kp-card-hover group flex h-full flex-col p-5">
                <span className={cn("kp-tile h-11 w-11", tone)}>
                  <Icon size={20} strokeWidth={2.2} aria-hidden="true" />
                </span>
                <span className="mt-4 block font-display text-xl font-extrabold tracking-tight text-ink">{t(title)}</span>
                <span className="mt-1.5 block flex-1 text-[14.5px] leading-relaxed text-ink-soft">{text(t)}</span>
                <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[12px] font-bold uppercase tracking-wider text-ink">
                  {t(action)} <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </a>
            </li>
          ))}
        </ul>

        <p className="mt-6 text-[13px] text-ink-muted">
          {t("From the GitHub API, updated {date}. Avatars are copied to this site so your browser never contacts GitHub on this page.", { date: SNAPSHOT_DATE })}
        </p>
      </div>
    </section>
  );
}

function ContributorCard({ c, rank, t }: { c: Contributor; rank: number; t: Translate }) {
  const max = Math.max(1, ...c.weekly);
  const streak = weekStreak(c.weekly);
  return (
    <a href={c.profile} {...EXTERNAL} className="kp-card kp-card-hover group flex h-full flex-col gap-3 p-4">
      <span className="flex items-center gap-3">
        <Image src={c.avatar} alt="" width={48} height={48} unoptimized className="h-12 w-12 shrink-0 rounded-xl border-2 border-ink bg-white" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-[17px] font-extrabold leading-tight text-ink">{displayName(c)}</span>
          <span className="block truncate font-mono text-[12px] text-ink-muted">{`@${c.login}`}</span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block font-display text-2xl font-extrabold leading-none text-ink">{c.contributions}</span>
          <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-ink-muted">{c.contributions === 1 ? t("commit") : t("commits")}</span>
        </span>
      </span>
      {/* Weekly strip: bar height = commits that week, relative to their busiest week. */}
      <span className="flex h-7 items-end gap-[2px]" role="img" aria-label={t("Commits per week over the last {weeks} weeks, busiest week {max}.", { weeks: c.weekly.length, max })}>
        {c.weekly.map((n, i) => (
          <span
            key={i}
            className={cn("flex-1 rounded-[2px]", n > 0 ? "bg-[#4fcf8d]" : "bg-ink/[0.08]")}
            style={{ height: n > 0 ? `${Math.max(22, Math.round((n / max) * 100))}%` : "18%" }}
          />
        ))}
      </span>
      <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink-muted">
        <span>{c.lastActive ? t("Last active {date}", { date: shortDate(c.lastActive) }) : `#${rank}`}</span>
        {streak > 1 && <span className="text-ink">{t("{count}-week streak", { count: streak })}</span>}
      </span>
    </a>
  );
}

import type { Metadata } from "next";
import Link from "@/i18n/link";
import { ArrowRight, Check, ShieldCheck, Sparkles } from "lucide-react";
import { tools } from "@/config/tools";
import { siteConfig } from "@/config/site";
import { categoryStyle } from "@/config/category-style";
import { CATEGORIES } from "@/config/categories";
import { PAGE_SEO } from "@/config/seo/pages";
import { ToolIcon } from "@/components/layout/tool-icon";
import { AI_COVERAGE } from "@/features/tools/ai-kit/coverage";
import { PROVIDER_IDS, PROVIDERS } from "@/features/tools/ai-kit/provider-meta";
import { ConnectAiButton } from "@/features/tools/ai-kit/ConnectAiButton";
import { jsonLd } from "@/lib/json-ld";
import { publisherRef } from "@/lib/schema";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { getLocale, getT } from "@/i18n/server";
import { translatedLocales } from "@/i18n/page-meta";
import { DEFAULT_LOCALE, localizePath } from "@/i18n/locales";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";
import { cn } from "@/lib/utils";
import { categoryName } from "@/config/category-copy";
import { NEW_TAB } from "@/lib/new-tab";

const PATH = "/ai-tools";

const withAi = tools.filter((t) => {
  const c = AI_COVERAGE[t.id];
  return c && "ai" in c;
});
const withoutAi = tools.length - withAi.length;
const aiCount = withAi.length;

/** The meta description with the live count, so it always matches the list on the page. */
const description = PAGE_SEO["ai-tools"].description.replace("Use AI in free tools", `Use AI in ${aiCount} free tools`);

const H1 = msg("Free AI tools with your own API key");

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getT(locale);
  const seo = PAGE_SEO["ai-tools"];
  return pageMetadata({
  ...seo,
  // English keeps the live count in the description; other languages use the translated description.
  title: t(seo.title),
  description: locale === DEFAULT_LOCALE ? description : t(seo.description),
  path: PATH,
  locale,
  languages: await translatedLocales([seo.title, seo.description, H1]),
  keywords: [
    "free ai tools",
    "ai tools with your own api key",
    "bring your own key ai",
    "ai pdf tools",
    "chat with pdf free",
    "ai regex generator",
    "ai invoice generator",
    "openrouter tools",
    "claude api key tools",
    "gemini api key tools",
  ],
  });
}

const FAQS: { question: string; answer: string }[] = [
  {
    question: msg("Are these AI tools free?"),
    answer:
      msg("KissThePDF charges nothing and needs no account. The AI itself runs on your own API key, so your provider bills you for the tokens used, usually a fraction of a cent for a small assist and a few cents for a long PDF. Gemini has a free tier, and OpenRouter lists some free models."),
  },
  {
    question: msg("Does KissThePDF see my API key or my documents?"),
    answer:
      msg("No. KissThePDF has no backend and no database. Your browser sends the request directly to the provider you chose, signed with your key. The key and the content never pass through or get stored on a KissThePDF server."),
  },
  {
    question: msg("What exactly is sent to the AI provider?"),
    answer:
      msg("Only what the AI action needs, and only when you click it: for example the SQL you pasted and your instruction, the rows of a CSV sample, or the PDF you added to Chat with PDF. Each AI panel shows roughly how many tokens will be sent before you run it. Nothing is sent in the background, and the provider's privacy policy applies to what you send."),
  },
  {
    question: msg("Which AI providers and models can I use?"),
    answer:
      msg("Anthropic Claude, OpenAI, Google Gemini, DeepSeek, OpenRouter (one key for hundreds of models such as DeepSeek, Llama, Mistral and Qwen) and any OpenAI-compatible endpoint, including Groq, Together, Mistral and a local Ollama or LM Studio server. The model list is loaded from your account, newest first, and you can type any model id."),
  },
  {
    question: msg("How do I get an API key?"),
    answer:
      msg("Create one in your provider's dashboard: the Anthropic Console, the OpenAI platform, Google AI Studio, the DeepSeek platform or OpenRouter's keys page. Give the key a spending limit, paste it into AI settings, and revoke it any time from the same dashboard."),
  },
  {
    question: msg("Where is my key stored?"),
    answer:
      msg("By default it stays in this browser tab's memory and session storage and is erased when you close the tab. If you tick Remember keys on this device, it is saved in your browser's local storage until you click Forget all keys. Don't choose Remember on a shared computer."),
  },
  {
    question: msg("Can I use a local model so nothing leaves my computer?"),
    answer:
      msg("Yes. Choose Custom endpoint and pick Ollama or LM Studio. The local server must allow browser requests: start Ollama with OLLAMA_ORIGINS set to this site's address, or turn on Enable CORS in LM Studio. Safari blocks localhost from https pages, so use Chrome, Edge or Firefox."),
  },
  {
    question: msg("Why don't the password, encryption and hash tools have AI?"),
    answer:
      msg("Their inputs are secrets. Sending a password, private key, TOTP secret or token to any third party would weaken it, and their results must be exact, so AI is deliberately left out. Calculators and exact converters don't get AI either, because a model could only add mistakes."),
  },
];

const STEPS = [
  { title: msg("Get a key"), text: msg("Create an API key with Claude, OpenAI, Gemini, DeepSeek or OpenRouter, ideally with a spending limit. A local Ollama server works too.") },
  { title: msg("Connect it once"), text: msg("Open AI settings from the header, sidebar or any tool, paste the key and pick a model. It stays in this tab unless you choose to remember it.") },
  { title: msg("Use AI where it helps"), text: msg("Click the AI button in a tool, describe what you want, and apply the result. Every tool keeps working without AI.") },
];

export default async function AiToolsPage() {
  const locale = await getLocale();
  const t = await getT(locale);
  const url = `${siteConfig.url}${localizePath(PATH, locale)}`;
  const groups = CATEGORIES.map((category) => ({ category, list: withAi.filter((t) => t.category === category) })).filter((g) => g.list.length);
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": url,
        url,
        name: t(H1),
        description: locale === DEFAULT_LOCALE ? description : t(PAGE_SEO["ai-tools"].description),
        isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteConfig.url },
        publisher: publisherRef(),
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: withAi.length,
          itemListElement: withAi.map((tool, i) => ({ "@type": "ListItem", position: i + 1, name: tool.name, url: `${siteConfig.url}${localizePath(tool.href, locale)}` })),
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map((f) => ({ "@type": "Question", name: t(f.question), acceptedAnswer: { "@type": "Answer", text: t(f.answer) } })),
      },
    ],
  };

  return (
    <div className="space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbJsonLd([{ name: t("AI tools"), path: localizePath(PATH, locale) }], { name: t("Home"), path: localizePath("/", locale) })) }} />

      <header className="relative overflow-hidden rounded-2xl border-2 border-ink bg-lilac p-5 shadow-chunky sm:p-8">
        <div className="pointer-events-none absolute inset-0 kp-dot-grid" aria-hidden="true" />
        <div className="relative">
          <p className="flex items-center gap-2 font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-ink">
            <Sparkles size={14} aria-hidden="true" /> {t("Bring your own key")}
          </p>
          <h1 className="mt-3 font-display max-w-3xl text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[40px]">{t(H1)}</h1>
          <p className="mt-4 max-w-3xl text-[16px] font-medium leading-relaxed text-ink">
            {t(
              "AI on KissThePDF is an option inside the tools you already use, not a separate app. Connect a key from Anthropic Claude, OpenAI, Google Gemini, DeepSeek or OpenRouter once, or point it at any OpenAI-compatible endpoint such as Groq or a local Ollama server, and {count} tools gain an AI button: chat with a PDF and get page citations, turn a plain-English description into a regex, cron schedule or SQL fix, draft invoice line items, clean a CSV by describing the step, or pick a font pairing for a brief.",
              { count: aiCount },
            )}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <ConnectAiButton />
            <span className="flex items-center gap-2 font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-ink">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-ink bg-mint" aria-hidden="true" /> {t("No account · no backend · free")}
            </span>
          </div>
        </div>
      </header>

      <section aria-labelledby="how" className="space-y-4">
        <SectionTitle id="how">{t("How bring-your-own-key AI works")}</SectionTitle>
        <p className="max-w-3xl text-[15px] leading-relaxed text-ink-soft">
          {t(
            "You see what will be sent and roughly how many tokens it costs before anything goes out, results stream in, and you decide whether to apply them. There is no KissThePDF server in the loop: your browser talks to the provider directly with your key, which stays in the tab unless you ask it to be remembered. Tools that handle secrets, such as password and key generators, deliberately have no AI, and every tool still works fully without a key.",
          )}
        </p>
        <ol className="grid gap-3 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="kp-card flex gap-3 p-4">
              <span className="kp-tile h-8 w-8 shrink-0 rounded-full bg-butter font-display text-sm font-extrabold">{i + 1}</span>
              <span>
                <span className="block font-display text-[15.5px] font-extrabold text-ink">{t(step.title)}</span>
                <span className="mt-1 block text-sm leading-relaxed text-ink-soft">{t(step.text)}</span>
              </span>
            </li>
          ))}
        </ol>
        <div className="kp-card space-y-2 bg-mint-soft p-5">
          <h3 className="flex items-center gap-2 font-display text-lg font-extrabold text-ink">
            <ShieldCheck size={18} aria-hidden="true" /> {t("What is and isn't sent")}
          </h3>
          <ul className="grid gap-2 text-sm leading-relaxed text-ink-soft sm:grid-cols-2">
            <li className="flex gap-2"><Check size={15} className="mt-0.5 shrink-0 text-emerald-700" aria-hidden="true" />{t("Sent, only when you click an AI action: that tool's content (the text, data sample or file it needs) and your instruction, straight to your provider.")}</li>
            <li className="flex gap-2"><Check size={15} className="mt-0.5 shrink-0 text-emerald-700" aria-hidden="true" />{t("Never sent to KissThePDF: your key, your files or the answers. There is no server or database to send them to.")}</li>
            <li className="flex gap-2"><Check size={15} className="mt-0.5 shrink-0 text-emerald-700" aria-hidden="true" />{t("Your provider bills your key and its privacy policy covers what you send. Use a spending limit, and revoke the key any time.")}</li>
            <li className="flex gap-2"><Check size={15} className="mt-0.5 shrink-0 text-emerald-700" aria-hidden="true" />{t("AI can be wrong. Results are shown for review and only change the tool when you click Apply.")}</li>
          </ul>
        </div>
      </section>

      <section aria-labelledby="providers" className="space-y-4">
        <SectionTitle id="providers">{t("Supported providers")}</SectionTitle>
        <div className="kp-card overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b-2 border-ink bg-cream font-mono text-[11px] uppercase tracking-wider text-ink">
              <tr>
                <th className="px-4 py-2.5">{t("Provider")}</th>
                <th className="px-4 py-2.5">{t("Good for")}</th>
                <th className="px-4 py-2.5">{t("Worth knowing")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {PROVIDER_IDS.map((id) => {
                const p = PROVIDERS[id];
                return (
                  <tr key={id} className="align-top">
                    <td className="px-4 py-3 font-bold text-ink">
                      {id === "custom" ? t("OpenAI-compatible endpoint") : `${p.company}${p.label !== p.company ? ` ${p.label}` : ""}`}
                    </td>
                    <td className="px-4 py-3 text-ink-soft">{p.blurb}</td>
                    <td className="px-4 py-3 text-ink-soft">{p.note ?? t("Works directly from the browser with your key.")}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="list" className="space-y-6">
        <SectionTitle id="list">{t("All {count} tools with AI", { count: aiCount })}</SectionTitle>
        {groups.map(({ category, list }) => {
          const style = categoryStyle(category);
          return (
            <div key={category} className="space-y-3">
              <h3 className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight text-ink">
                <span className={cn("kp-tile h-7 w-7 !rounded-md", style.tile)}>
                  <ToolIcon name={style.icon} size={14} strokeWidth={2.2} aria-hidden="true" />
                </span>
                {t(categoryName(category))}
                <span className="font-mono text-[12px] font-bold text-ink-muted">{list.length}</span>
              </h3>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((tool) => {
                  const c = AI_COVERAGE[tool.id];
                  const actions = c && "ai" in c ? c.ai : [];
                  return (
                    <li key={tool.id}>
                      <Link href={tool.href} {...NEW_TAB} className="kp-card kp-card-hover group flex h-full flex-col gap-2 p-4">
                        <span className="flex items-center gap-2.5">
                          <span className={cn("kp-tile h-9 w-9 shrink-0", style.tile)}>
                            <ToolIcon name={tool.icon} size={16} strokeWidth={2.2} aria-hidden="true" />
                          </span>
                          <span className="flex-1 font-display text-[15.5px] font-extrabold tracking-tight text-ink">{tool.name}</span>
                          <ArrowRight size={15} className="shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                        </span>
                        <ul className="space-y-1">
                          {actions.map((a) => (
                            <li key={a} className="flex gap-1.5 text-[13px] leading-snug text-ink-soft">
                              <Sparkles size={12} className="mt-0.5 shrink-0 text-violet" aria-hidden="true" />
                              {a}
                            </li>
                          ))}
                        </ul>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
        <p className="text-sm leading-relaxed text-ink-soft">
          {rich(
            t(
              "The other {count} tools have no AI on purpose: calculators and exact converters are already precise, and tools that handle passwords, keys, tokens or encryption must never send their input to a third party. <a>Browse all tools</a>.",
              { count: withoutAi },
            ),
            {
              a: (c) => (
                <Link href="/tools" className="font-semibold text-violet underline">
                  {c}
                </Link>
              ),
            },
          )}
        </p>
      </section>

      <section aria-labelledby="faq" className="space-y-4">
        <SectionTitle id="faq">{t("Frequently asked questions")}</SectionTitle>
        <div className="kp-card divide-y-2 divide-ink/10 px-5">
          {FAQS.map((f) => (
            <div key={f.question} className="py-4">
              <h3 className="font-display text-[15.5px] font-extrabold text-ink">{t(f.question)}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{t(f.answer)}</p>
            </div>
          ))}
        </div>
        <p className="text-sm text-ink-soft">
          {rich(t("More detail on the data flow is in the <a>privacy model</a>."), {
            a: (c) => (
              <Link href="/privacy#ai-tools" className="font-semibold text-violet underline">
                {c}
              </Link>
            ),
          })}
        </p>
      </section>
    </div>
  );
}

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4">
      <h2 id={id} className="font-display text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
        {children}
      </h2>
      <span className="h-0.5 flex-1 bg-ink" aria-hidden="true" />
    </div>
  );
}

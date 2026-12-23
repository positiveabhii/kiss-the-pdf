import type { Metadata } from "next";
import Link from "@/i18n/link";
import { siteConfig } from "@/config/site";
import { tools } from "@/config/tools";
import { Home, LayoutGrid } from "lucide-react";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: { absolute: `${t("Page Not Found (404)")} | ${siteConfig.name}` },
    description: t("The page you requested could not be found."),
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default async function NotFound() {
  const t = await getT();
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center bg-cream px-4 py-12 text-center text-ink">
      <div className="relative">
        <span className="kp-tile h-24 w-24 -rotate-6 rounded-3xl bg-butter font-display text-3xl font-extrabold shadow-chunky">404</span>
        <span className="kp-sticker absolute -right-10 -top-3 rotate-12 bg-lilac px-2.5 py-1 text-xs">{t("lost?")}</span>
      </div>

      <h1 className="mt-8 font-display text-5xl font-extrabold uppercase leading-[0.92] tracking-[-0.045em] sm:text-6xl">{t("Page not found")}</h1>
      <p className="mt-4 max-w-md text-[16px] leading-relaxed text-ink-soft">
        {t("This page doesn't exist or has moved. Every one of our {count} tools is still a click away, and none of them upload your files.", { count: tools.length })}
      </p>

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="kp-btn-ink !rounded-xl">
          <Home size={16} /> {t("Back to home")}
        </Link>
        <Link href="/tools" className="kp-btn-secondary !rounded-xl">
          <LayoutGrid size={16} /> {t("Browse all {count} tools", { count: tools.length })}
        </Link>
      </div>
    </div>
  );
}

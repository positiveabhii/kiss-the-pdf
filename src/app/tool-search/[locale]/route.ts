import { buildToolSearchData } from "@/config/tool-index";
import { PREFIXED_LOCALES, isLocale } from "@/i18n/locales";

/** The ⌘K search data in one language (translated descriptions, both languages' phrases). */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return PREFIXED_LOCALES.map((locale) => ({ locale }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response("Not found", { status: 404 });
  return Response.json(await buildToolSearchData(locale), {
    headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" },
  });
}

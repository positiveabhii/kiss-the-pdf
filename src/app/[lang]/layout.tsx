import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Noto_Sans_Arabic, Noto_Sans_Bengali, Noto_Sans_Devanagari, Noto_Sans_Tamil, Plus_Jakarta_Sans } from "next/font/google";
import { siteConfig } from "@/config/site";
import "../globals.css";
import Script from "next/script";
import { baseOpenGraph } from "@/lib/og";
import { PwaClient } from "@/components/pwa/pwa-client";
import { THEME_COLOR, themeInitScript } from "@/lib/theme";
import { buildToolIndex } from "@/config/tool-index";
import { packToolIndex } from "@/config/tool-index-pack";
import { ToolIndexProvider } from "@/components/tool-index-provider";
import { jsonLd } from "@/lib/json-ld";
import { organizationJsonLd, webSiteJsonLd } from "@/lib/schema";
import { LOCALES, LOCALE_INFO } from "@/i18n/locales";
import { getLocale } from "@/i18n/server";
import { shellCatalog } from "@/i18n/scoped";
import { I18nProvider } from "@/i18n/client";

// Display: chunky grotesque for headings. Body: friendly geometric sans.
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display-face", display: "swap" });
const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
// Scripts the Latin faces don't cover, self-hosted like the others. Only the page's own
// language uses one, and a font file is only downloaded when its glyphs are on screen.
// Cyrillic, Japanese and Chinese use the system's fonts.
const devanagari = Noto_Sans_Devanagari({ subsets: ["devanagari"], display: "swap", preload: false });
const bengali = Noto_Sans_Bengali({ subsets: ["bengali"], display: "swap", preload: false });
const tamil = Noto_Sans_Tamil({ subsets: ["tamil"], display: "swap", preload: false });
const arabic = Noto_Sans_Arabic({ subsets: ["arabic"], display: "swap", preload: false });
const scriptFonts = { hi: devanagari, bn: bengali, ta: tamil, ar: arabic } as const;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    template: `%s | ${siteConfig.name}`,
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
  },
  description: siteConfig.description,
  authors: [{ name: siteConfig.author.name, url: siteConfig.author.url }],
  creator: siteConfig.author.name,
  publisher: siteConfig.name,
  // "./" resolves against each route's own path, so a page that sets no
  // canonical of its own is self-canonical instead of pointing at the homepage.
  alternates: {
    canonical: "./",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  // Installed-app (home screen) behaviour on iOS; the manifest covers the rest.
  appleWebApp: {
    capable: true,
    title: siteConfig.name,
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: siteConfig.logo, type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: siteConfig.logo,
  },
  openGraph: {
    ...baseOpenGraph,
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
  },
};

// Matches --color-cream (light and dark), the app header and the manifest's theme_color.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLOR.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLOR.dark },
  ],
};

/** English is prebuilt with every page; other languages prebuild their small pages and render tool pages on first visit (then cached). */
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const info = LOCALE_INFO[locale];
  // Only the strings shared client components show; tool pages add their own (src/i18n/scoped.ts).
  const catalog = await shellCatalog(locale);
  const script = locale in scriptFonts ? scriptFonts[locale as keyof typeof scriptFonts].style.fontFamily : undefined;
  // Latin text (brand, file names) keeps the site faces; the script font covers the rest.
  const fontStyle = script
    ? ({ fontFamily: `${body.style.fontFamily}, ${script}, ui-sans-serif, system-ui, sans-serif`, ["--font-display-face" as string]: `${display.style.fontFamily}, ${script}` } as React.CSSProperties)
    : undefined;
  // The site, its publisher and the person behind it, once per page; other blocks reference them by @id.
  const jsonLdSite = { "@context": "https://schema.org", "@graph": [webSiteJsonLd(), organizationJsonLd()] };

  return (
    <html lang={info.tag} dir={info.dir} suppressHydrationWarning>
      <head>
        {/* Applies a stored Light/Dark choice before first paint (no theme flash). */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <meta name="msvalidate.01" content="0A3C6705B3F00C42AC17B790B5C5E6E8" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(jsonLdSite) }} />
      </head>
      <body className={`${body.className} ${body.variable} ${display.variable} antialiased`} style={fontStyle}>
        <I18nProvider locale={locale} catalog={catalog}>
          <ToolIndexProvider value={packToolIndex(await buildToolIndex(locale))}>
            {children}
            <PwaClient />
          </ToolIndexProvider>
        </I18nProvider>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-JXBXKMH0VN"
          strategy="afterInteractive"
        />

        <Script id="google-analytics" strategy="afterInteractive">
          {`
    window.dataLayer = window.dataLayer || [];
    function gtag(){window.dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-JXBXKMH0VN');
  `}
        </Script>
      </body>
    </html>
  );
}

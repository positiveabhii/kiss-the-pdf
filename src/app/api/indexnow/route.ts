import { siteConfig } from "@/config/site";
import { tools } from "@/config/tools";
import { toolVariants } from "@/config/tool-variants";
import { CATEGORIES, categoryHref } from "@/config/categories";
import { HUB_SLUG, casePath, useCases } from "@/content/use-cases";

// Matches public/52cd2bb4794c448188d14b5d5da48fcc.txt
const INDEXNOW_KEY = "52cd2bb4794c448188d14b5d5da48fcc";
const INDEXNOW_KEY_LOCATION = `${siteConfig.url}/${INDEXNOW_KEY}.txt`;

export async function POST(request: Request) {
  try {
    let urlList: string[] = [];

    const body = await request.json().catch(() => ({}));
    if (Array.isArray(body.urls) && body.urls.length > 0) {
      urlList = body.urls;
    } else {
      // Submit every indexable route: core pages, category hubs, tools, presets and use-case pages.
      urlList = [
        `${siteConfig.url}/`,
        `${siteConfig.url}/tools`,
        `${siteConfig.url}/ai-tools`,
        `${siteConfig.url}${casePath(HUB_SLUG)}`,
        `${siteConfig.url}/about`,
        `${siteConfig.url}/privacy`,
        `${siteConfig.url}/security`,
        `${siteConfig.url}/terms`,
        `${siteConfig.url}/contact`,
        ...CATEGORIES.map((c) => `${siteConfig.url}${categoryHref(c)}`),
        ...tools.map((t) => `${siteConfig.url}${t.href}`),
        ...toolVariants.map((v) => `${siteConfig.url}/${v.slug}`),
        ...useCases.map((u) => `${siteConfig.url}${casePath(u.slug)}`),
      ];
    }

    const payload = {
      host: "www.kissthepdf.space",
      key: INDEXNOW_KEY,
      keyLocation: INDEXNOW_KEY_LOCATION,
      urlList: urlList.slice(0, 10000),
    };

    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify(payload),
    });

    return Response.json({
      success: response.ok,
      status: response.status,
      submittedCount: payload.urlList.length,
      host: payload.host,
    });
  } catch (error) {
    return Response.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

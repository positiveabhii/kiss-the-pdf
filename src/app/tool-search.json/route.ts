import { buildToolSearchData } from "@/config/tool-index";

/** Tool descriptions and search phrases for the ⌘K search, fetched on first open. Built once at build time. Other languages: /tool-search/<locale>. */
export const dynamic = "force-static";

export async function GET() {
  return Response.json(await buildToolSearchData(), {
    headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" },
  });
}

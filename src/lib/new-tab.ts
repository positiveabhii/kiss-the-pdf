/**
 * Tool pages open in a new tab, so the page the visitor came from (home, sidebar, a category,
 * search) stays open behind them. Spread NEW_TAB on a tool <Link>; use openInNewTab for
 * keyboard or button navigation.
 */
export const NEW_TAB = { target: "_blank", rel: "noopener" } as const;

export function openInNewTab(href: string) {
  window.open(href, "_blank", "noopener");
}

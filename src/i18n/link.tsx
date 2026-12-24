"use client";

import NextLink from "next/link";
import { forwardRef, useState, type ComponentProps } from "react";
import { localizePath } from "./locales";
import { useLocale } from "./client";

type Props = ComponentProps<typeof NextLink>;

/**
 * next/link that keeps visitors in their language: "/merge-pdf" becomes
 * "/es/merge-pdf" on Spanish pages. Drop-in replacement (default export).
 *
 * Links prefetch on intent (hover, focus or touch), not when they scroll into
 * view. Pages here list hundreds of links, and prefetching each one that is
 * visible fetched far more page data than visitors ever opened. Pass
 * `prefetch` explicitly to opt a link out of this.
 */
const Link = forwardRef<HTMLAnchorElement, Props>(function Link(
  { href, prefetch, onMouseEnter, onFocus, onTouchStart, ...rest },
  ref
) {
  const locale = useLocale();
  const [intent, setIntent] = useState(false);
  const localized =
    typeof href === "string"
      ? localizePath(href, locale)
      : href.pathname
        ? { ...href, pathname: localizePath(href.pathname, locale) }
        : href;
  const byIntent = prefetch === undefined || prefetch === null || prefetch === "auto";
  return (
    <NextLink
      ref={ref}
      href={localized}
      prefetch={byIntent ? (intent ? null : false) : prefetch}
      onMouseEnter={(e) => {
        setIntent(true);
        onMouseEnter?.(e);
      }}
      onFocus={(e) => {
        setIntent(true);
        onFocus?.(e);
      }}
      onTouchStart={(e) => {
        setIntent(true);
        onTouchStart?.(e);
      }}
      {...rest}
    />
  );
});

export default Link;

"use client";

import NextLink from "next/link";
import { forwardRef, type ComponentProps } from "react";
import { localizePath } from "./locales";
import { useLocale } from "./client";

type Props = ComponentProps<typeof NextLink>;

/**
 * next/link that keeps visitors in their language: "/merge-pdf" becomes
 * "/es/merge-pdf" on Spanish pages. Drop-in replacement (default export).
 */
const Link = forwardRef<HTMLAnchorElement, Props>(function Link({ href, ...rest }, ref) {
  const locale = useLocale();
  const localized =
    typeof href === "string"
      ? localizePath(href, locale)
      : href.pathname
        ? { ...href, pathname: localizePath(href.pathname, locale) }
        : href;
  return <NextLink ref={ref} href={localized} {...rest} />;
});

export default Link;

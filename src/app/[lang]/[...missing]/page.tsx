import { notFound } from "next/navigation";

/** Any unmatched path inside a language renders that language's 404 page (src/app/[lang]/not-found.tsx) with the site layout. */
export default function Missing() {
  notFound();
}

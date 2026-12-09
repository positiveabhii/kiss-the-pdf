import { siteConfig } from "@/config/site";

/**
 * schema.org entities for the site and its maker. The root layout emits the
 * full Organization (with its founder) and WebSite on every page; other
 * blocks point at them by `@id` through `publisherRef()` / `authorRef()`.
 */

export const ORG_ID = `${siteConfig.url}/#organization`;
export const PERSON_ID = `${siteConfig.url}/about#abhi-jain`;
export const WEBSITE_ID = `${siteConfig.url}/#website`;

const { linkedin, instagram, email } = siteConfig.contact;

export function personJsonLd() {
  const a = siteConfig.author;
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: a.name,
    givenName: a.firstName,
    url: a.url,
    email,
    homeLocation: {
      "@type": "Place",
      address: { "@type": "PostalAddress", addressLocality: a.locality, addressRegion: a.region, addressCountry: "IN" },
    },
    // The maker's own profiles. (The Organization below does not use Instagram.)
    sameAs: [linkedin, instagram],
  };
}

export function organizationJsonLd() {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: siteConfig.name,
    alternateName: siteConfig.alternateNames,
    url: siteConfig.url,
    logo: `${siteConfig.url}${siteConfig.logo}`,
    // schema.org wants the bare address here, not a mailto: link.
    email,
    foundingDate: siteConfig.foundingDate,
    // The public source repository is the brand's own profile; LinkedIn and Instagram belong to the founder (Person) only.
    sameAs: [siteConfig.contact.github],
    founder: personJsonLd(),
  };
}

export function webSiteJsonLd() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: siteConfig.name,
    alternateName: siteConfig.alternateNames,
    url: siteConfig.url,
    description: siteConfig.description,
    inLanguage: "en",
    publisher: { "@id": ORG_ID },
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteConfig.url}/tools?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

/** Reference to the site's Organization (full entity is in the root layout). */
export const publisherRef = () => ({ "@type": "Organization", "@id": ORG_ID, name: siteConfig.name, url: siteConfig.url });
/** Reference to the maker (full entity is in the root layout, under the Organization's founder). */
export const authorRef = () => ({ "@type": "Person", "@id": PERSON_ID, name: siteConfig.author.name, url: siteConfig.author.url });

/** The site's public source code, for `isBasedOn` / `subjectOf` on pages that describe the app. */
export const sourceCodeJsonLd = () => ({
  "@type": "SoftwareSourceCode",
  name: `${siteConfig.name} source code`,
  codeRepository: siteConfig.contact.github,
  license: "https://opensource.org/licenses/MIT",
  programmingLanguage: ["TypeScript", "JavaScript"],
  runtimePlatform: "Web browser",
  author: { "@id": PERSON_ID },
});

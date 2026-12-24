"use client";

import { useMemo, useState } from "react";
import { Field, Select, TextArea, TextInput } from "@/features/tools/core/ui";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { msg } from "@/i18n/msg";

type SchemaKind = "Article" | "FAQPage" | "Product" | "LocalBusiness" | "Organization" | "SoftwareApplication";

export default function SchemaMarkupGenerator() {
  const [kind, setKind] = useState<SchemaKind>("Article");
  const [name, setName] = useState("Free Browser PDF Compressor");
  const [url, setUrl] = useState("https://example.com/compress-pdf");
  const [description, setDescription] = useState("Compress PDF files online without uploading documents.");
  const [authorOrBrand, setAuthorOrBrand] = useState("KissThePDF");
  const [image, setImage] = useState("https://example.com/og-image.png");
  const [price, setPrice] = useState("0");
  const [currency, setCurrency] = useState("USD");
  const [faqText, setFaqText] = useState("Is it free?\tYes, completely free.\nAre files uploaded?\tNo, processing runs locally.");

  const jsonLd = useMemo(() => {
    let payload: Record<string, unknown>;
    if (kind === "Article") {
      payload = {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: name,
        description,
        image,
        author: { "@type": "Organization", name: authorOrBrand },
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
      };
    } else if (kind === "FAQPage") {
      const items = faqText
        .split(/\r?\n/)
        .map((line) => line.split(/\t|\|/))
        .filter((parts) => parts.length >= 2 && parts[0].trim() && parts[1].trim())
        .map(([q, a]) => ({
          "@type": "Question",
          name: q.trim(),
          acceptedAnswer: { "@type": "Answer", text: a.trim() },
        }));
      payload = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items };
    } else if (kind === "Product") {
      payload = {
        "@context": "https://schema.org",
        "@type": "Product",
        name,
        description,
        image,
        brand: { "@type": "Brand", name: authorOrBrand },
        offers: {
          "@type": "Offer",
          url,
          priceCurrency: currency,
          price,
          availability: "https://schema.org/InStock",
        },
      };
    } else if (kind === "SoftwareApplication") {
      payload = {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name,
        description,
        url,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any (Web Browser)",
        offers: { "@type": "Offer", price, priceCurrency: currency },
      };
    } else if (kind === "LocalBusiness") {
      payload = {
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        name,
        description,
        url,
        image,
      };
    } else {
      payload = {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: authorOrBrand || name,
        url,
        logo: image,
      };
    }
    return `<script type="application/ld+json">\n${JSON.stringify(payload, null, 2)}\n</script>`;
  }, [kind, name, url, description, authorOrBrand, image, price, currency, faqText]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title={msg("Schema properties")}>
        <div className="space-y-3">
          <Field label={msg("Schema type")} htmlFor="sch-type">
            <Select
              id="sch-type"
              value={kind}
              onChange={(v) => setKind(v as SchemaKind)}
              options={[
                { value: "Article", label: "Article" },
                { value: "FAQPage", label: "FAQPage" },
                { value: "Product", label: "Product + Offer" },
                { value: "SoftwareApplication", label: "SoftwareApplication" },
                { value: "Organization", label: "Organization" },
                { value: "LocalBusiness", label: "LocalBusiness" },
              ]}
            />
          </Field>

          {kind === "FAQPage" ? (
            <Field label={msg("Questions & answers (one per line: Question | Answer)")} htmlFor="sch-faq">
              <TextArea id="sch-faq" rows={8} value={faqText} onChange={(e) => setFaqText(e.target.value)} className="font-mono text-xs" />
            </Field>
          ) : (
            <>
              <Field label={msg("Name / headline")} htmlFor="sch-name">
                <TextInput id="sch-name" value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              <Field label={msg("Description")} htmlFor="sch-desc">
                <TextArea id="sch-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label={msg("Canonical URL")} htmlFor="sch-url">
                  <TextInput id="sch-url" value={url} onChange={(e) => setUrl(e.target.value)} />
                </Field>
                <Field label={msg("Author / brand")} htmlFor="sch-brand">
                  <TextInput id="sch-brand" value={authorOrBrand} onChange={(e) => setAuthorOrBrand(e.target.value)} />
                </Field>
              </div>
              <Field label={msg("Image / logo URL")} htmlFor="sch-img">
                <TextInput id="sch-img" value={image} onChange={(e) => setImage(e.target.value)} />
              </Field>
              {(kind === "Product" || kind === "SoftwareApplication") && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label={msg("Price")} htmlFor="sch-price">
                    <TextInput id="sch-price" value={price} onChange={(e) => setPrice(e.target.value)} />
                  </Field>
                  <Field label={msg("Currency (ISO 4217)")} htmlFor="sch-curr">
                    <TextInput id="sch-curr" value={currency} onChange={(e) => setCurrency(e.target.value)} />
                  </Field>
                </div>
              )}
            </>
          )}
        </div>
      </Panel>

      <Panel title={msg("Generated JSON-LD")} actions={<CopyButton text={jsonLd} label={msg("Copy snippet")} />}>
        <pre className="kp-scroll max-h-[460px] overflow-auto rounded-lg border-2 border-ink bg-cream p-3 font-mono text-xs text-ink">{jsonLd}</pre>
      </Panel>
    </div>
  );
}

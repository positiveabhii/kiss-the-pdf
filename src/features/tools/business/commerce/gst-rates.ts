import { makeTranslate, type Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

/**
 * Indian GST rates offered by the GST calculator and the invoice builder.
 * One source of truth: change the rates, the date and the sources together.
 *
 * What changed, checked against the primary sources in GST_SOURCES:
 * - From 22 September 2025 (56th GST Council meeting, CBIC Notification
 *   No. 9/2025-Central Tax (Rate) of 17 September 2025) the main rates on
 *   goods are 5% (merit), 18% (standard) and 40% (de-merit: luxury and sin
 *   goods). The special rates were kept: 3% on gold, silver and jewellery,
 *   1.5% on cut and polished diamonds and precious stones, 0.25% on rough
 *   diamonds. 0% covers nil-rated and exempt supplies.
 * - 12% did not disappear for everyone. CBIC's FAQ on the 56th Council
 *   decisions says the special composition scheme for bricks (other than
 *   sand-lime bricks) did not change (Notification No. 14/2025-Central Tax
 *   (Rate)): such bricks and roofing tiles stay at 12% with input tax credit,
 *   or 6% without it under that scheme.
 * - 28% stayed in Schedule VII for pan masala, tobacco and cigarettes until
 *   31 January 2026. Notification No. 19/2025-Central Tax (Rate) of
 *   31 December 2025 omitted Schedule VII from 1 February 2026, moving those
 *   goods to 40% and biris to 18%.
 * - Which rate applies around a change is decided by the time-of-supply
 *   rules (section 14 of the CGST Act), so older transactions and credit or
 *   debit notes against them can still need 12% or 28%.
 *
 * Total GST rates (CGST + SGST, or IGST): the intra-state split is half each.
 */
export const GST_SLABS = [0, 0.25, 1.5, 3, 5, 18, 40] as const;

/**
 * Valid rates outside the main structure. They are offered everywhere a rate
 * is picked, each with a note on when it applies; they are not "old" for
 * everyone (12% still applies to some bricks).
 */
export const GST_OTHER_RATES = [12, 28] as const;

/** When each of the other rates applies (shown next to the rate, not legal advice). */
export const GST_OTHER_RATE_USE: Record<(typeof GST_OTHER_RATES)[number], string> = {
  12: msg("some bricks and roofing tiles; supplies before 22 Sep 2025"),
  28: msg("tobacco and pan masala until 31 Jan 2026; other supplies before 22 Sep 2025"),
};

/** Every rate the pickers offer, in ascending order. */
export const GST_ALL_RATES: readonly number[] = [...GST_SLABS, ...GST_OTHER_RATES].sort((a, b) => a - b);

/** What each main rate is mainly for (shown as hints, not as legal advice). */
export const GST_SLAB_USE: Record<(typeof GST_SLABS)[number], string> = {
  0: msg("nil-rated or exempt"),
  0.25: msg("rough diamonds"),
  1.5: msg("cut and polished diamonds, precious stones"),
  3: msg("gold, silver and jewellery"),
  5: msg("merit rate: essentials, many foods and services"),
  18: msg("standard rate: most goods and services"),
  40: msg("de-merit rate: luxury and sin goods"),
};

/** The default rate for a new GST line. */
export const GST_DEFAULT_RATE = 18;

/** The day these rates were last checked against the official notifications (YYYY-MM-DD). */
export const GST_RATES_CHECKED = "2026-12-04";

/** Primary sources for the rates and invoice rules. Every URL was checked to load (HTTP 200) on GST_RATES_CHECKED. */
export const GST_SOURCES = {
  rates: {
    label: "CBIC Notification No. 9/2025-Central Tax (Rate)",
    url: "https://taxinformation.cbic.gov.in/view-pdf/1010436/ENG/Notifications",
  },
  bricks: {
    label: "Notification No. 14/2025-Central Tax (Rate) (bricks)",
    url: "https://taxinformation.cbic.gov.in/view-pdf/1010441/ENG/Notifications",
  },
  /** CBIC's FAQ on the 56th GST Council decisions, which lists the notification links. */
  councilFaq: {
    label: "CBIC FAQ on the 56th GST Council decisions (PIB)",
    url: "https://www.pib.gov.in/Pressreleaseshare.aspx?PRID=2168426",
  },
  /** 19/2025-CT(Rate) is not linked from a stable CBIC page; this is the West Bengal Commercial Taxes Directorate's official summary of it. */
  tobacco: {
    label: "Notification No. 19/2025-Central Tax (Rate) (tobacco, from 1 Feb 2026; Govt of West Bengal summary)",
    url: "https://comtax.wb.gov.in/GST/GST_PPU/GST_Updates_Dec_2025.pdf",
  },
  rule46: {
    label: "CGST Rule 46 (tax invoice)",
    url: "https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter6/rule46_v1.00.html",
  },
  hsnDigits: {
    label: "Notification No. 78/2020-Central Tax (HSN digits)",
    url: "https://www.gstcouncil.gov.in/sites/default/files/2024-05/notfctn-78-central-tax-english-2020.pdf",
  },
  portal: {
    label: "CBIC tax information portal",
    url: "https://taxinformation.cbic.gov.in/",
  },
} as const;

/** Kept for callers that show one source link. */
export const GST_RATE_SOURCE = {
  label: `${GST_SOURCES.rates.label}, in force from 22 Sep 2025, as amended`,
  url: GST_SOURCES.rates.url,
} as const;

/** "4 Dec 2026" from GST_RATES_CHECKED. */
export function gstRatesCheckedLabel(): string {
  const [y, m, d] = GST_RATES_CHECKED.split("-").map(Number);
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1];
  return `${d} ${month} ${y}`;
}

/** "Rates as of 4 Dec 2026" line used under every GST rate picker. Pass `t` and a localized date to translate it. */
export function gstRatesAsOf(t: Translate = makeTranslate(undefined), date: string = gstRatesCheckedLabel()): string {
  return t("GST rates as of {date}: the main rates are 5%, 18% and 40% (since 22 Sep 2025), plus 3%, 1.5% and 0.25% for gold, jewellery, diamonds and precious stones. 12% still applies in a few cases, such as some bricks; 28% applied to tobacco and pan masala until 31 Jan 2026. Check the rate for your HSN/SAC code.", { date });
}

/** A note on when a rate outside the main structure applies, or undefined for a main rate or a custom one. */
export function gstRateNote(rate: number): string | undefined {
  if (rate === 12)
    return msg("12% is not one of the main rates since 22 Sep 2025, but it still applies in some cases, such as bricks and roofing tiles supplied with input tax credit (Notification 14/2025-Central Tax (Rate)). Use it for those, or for older supplies that the time-of-supply rules place before 22 Sep 2025.");
  if (rate === 28)
    return msg("28% applied to pan masala, tobacco and cigarettes until 31 Jan 2026 (they are 40% from 1 Feb 2026, biris 18%), and to many other goods before 22 Sep 2025. Use it for supplies that the time-of-supply rules place in those periods, for example on a credit or debit note.");
  return undefined;
}

/**
 * The server-rendered line under the H1 of the GST pages (ToolDefinition.notice):
 * dated, sourced and marked as not tax advice. `[Text](url)` links.
 */
export function gstNotice(): string {
  return `Not tax advice. GST rates as of ${gstRatesCheckedLabel()}: the main rates are 5%, 18% and 40% since 22 Sep 2025 ([Notification 9/2025-CT(Rate)](${GST_SOURCES.rates.url})); 12% still applies to some bricks ([14/2025-CT(Rate)](${GST_SOURCES.bricks.url})); 28% applied to tobacco and pan masala until 31 Jan 2026, then 40% ([19/2025-CT(Rate)](${GST_SOURCES.tobacco.url})). Invoice fields follow [CGST Rule 46](${GST_SOURCES.rule46.url}).`;
}

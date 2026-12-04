/**
 * Indian GST rates offered by the GST calculator and the invoice builder.
 * One source of truth: change the rates, the date and the source together.
 *
 * Since 22 September 2025 ("GST 2.0", 56th GST Council meeting, CBIC
 * Notification No. 9/2025-Central Tax (Rate) of 17 September 2025) goods are
 * taxed at 5% (merit rate), 18% (standard rate) or 40% (de-merit rate:
 * luxury and sin goods), plus the special rates that were kept: 3% on gold,
 * silver and jewellery, 1.5% on cut and polished diamonds and precious stones
 * and 0.25% on rough diamonds. 0% covers nil-rated and exempt supplies.
 * The 12% and 28% slabs were folded into these; pan masala and tobacco, which
 * stayed at 28% plus compensation cess, moved to 40% on 1 February 2026
 * (Notification No. 19/2025-Central Tax (Rate) of 31 December 2025).
 *
 * Total GST rates (CGST + SGST, or IGST): the intra-state split is half each.
 */
export const GST_SLABS = [0, 0.25, 1.5, 3, 5, 18, 40] as const;

/** Rates that applied before 22 Sep 2025, for credit/debit notes against older invoices. */
export const GST_LEGACY_SLABS = [12, 28] as const;

/** What each current rate is mainly for (shown as hints, not as legal advice). */
export const GST_SLAB_USE: Record<(typeof GST_SLABS)[number], string> = {
  0: "nil-rated or exempt",
  0.25: "rough diamonds",
  1.5: "cut and polished diamonds, precious stones",
  3: "gold, silver and jewellery",
  5: "merit rate: essentials, many foods and services",
  18: "standard rate: most goods and services",
  40: "de-merit rate: luxury and sin goods",
};

/** The default rate for a new GST line. */
export const GST_DEFAULT_RATE = 18;

/** The day these rates were last checked against the official notifications (YYYY-MM-DD). */
export const GST_RATES_CHECKED = "2026-12-04";

export const GST_RATE_SOURCE = {
  label: "CBIC Notification No. 9/2025-Central Tax (Rate), in force from 22 Sep 2025, as amended",
  /** CBIC's official tax information portal, which publishes the rate notifications. */
  url: "https://taxinformation.cbic.gov.in/",
} as const;

/** "Rates as of 4 Dec 2026" line used under every GST rate picker. */
export function gstRatesAsOf(): string {
  const [y, m, d] = GST_RATES_CHECKED.split("-").map(Number);
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1];
  return `GST rates as of ${d} ${month} ${y}: 5%, 18% and 40%, plus 3%, 1.5% and 0.25% for gold, jewellery, diamonds and precious stones; the old 12% and 28% slabs are gone. Check the rate for your HSN/SAC code.`;
}

/** True for a rate that is no longer in the current GST structure (12% or 28%). */
export function isLegacyGstRate(rate: number): boolean {
  return (GST_LEGACY_SLABS as readonly number[]).includes(rate);
}

import { GST_RATE_SOURCE, gstRatesAsOf } from "./gst-rates";

/** "GST rates as of <date>" line with a link to the official notifications. */
export function GstRatesSource() {
  return (
    <p className="text-[11px] leading-relaxed text-ink-muted">
      {gstRatesAsOf()} Source:{" "}
      <a href={GST_RATE_SOURCE.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">
        {GST_RATE_SOURCE.label}
      </a>
      .
    </p>
  );
}

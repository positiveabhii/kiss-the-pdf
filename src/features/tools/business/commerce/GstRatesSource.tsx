import { GST_SOURCES, gstRatesAsOf } from "./gst-rates";

const LINKS = [GST_SOURCES.rates, GST_SOURCES.bricks, GST_SOURCES.tobacco] as const;

/** "GST rates as of <date>" line with links to the official notifications. */
export function GstRatesSource() {
  return (
    <p className="text-[11px] leading-relaxed text-ink-muted">
      {gstRatesAsOf()} Sources:{" "}
      {LINKS.map((s, i) => (
        <span key={s.url}>
          {i > 0 && "; "}
          <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">
            {s.label}
          </a>
        </span>
      ))}
      .
    </p>
  );
}

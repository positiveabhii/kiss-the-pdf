"use client";

import { CsvReformat } from "./CsvReformat";

/** Change a CSV's delimiter (comma, semicolon, tab, pipe, custom). Variants preset `from`/`to`. */
export default function CsvDelimiterConverter({ from, to }: { from?: string; to?: string }) {
  return <CsvReformat mode="delimiter" from={from} to={to} />;
}

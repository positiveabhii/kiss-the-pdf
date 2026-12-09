"use client";

import { CsvReformat } from "./CsvReformat";

/** Normalise quoting, line endings, whitespace and empty rows in a CSV. */
export default function CsvFormatter() {
  return <CsvReformat mode="format" />;
}

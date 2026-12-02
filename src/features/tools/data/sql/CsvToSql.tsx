"use client";

import { SqlGenerator } from "./SqlGenerator";

/** CSV → CREATE TABLE + INSERT statements. */
export default function CsvToSql() {
  return <SqlGenerator source="csv" />;
}

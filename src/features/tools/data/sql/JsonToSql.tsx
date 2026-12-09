"use client";

import { SqlGenerator } from "./SqlGenerator";

/** JSON array of objects → CREATE TABLE + INSERT statements. */
export default function JsonToSql() {
  return <SqlGenerator source="json" />;
}

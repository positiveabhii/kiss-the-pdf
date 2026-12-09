import type { ToolLoaders } from "../types";

/** Tool id (from src/config/toolsets) → lazy component import. One chunk per tool. */
export const dataTools: ToolLoaders = {
  // CSV
  "csv-viewer": () => import("./csv/CsvStudio"),
  "csv-cleaner": () => import("./csv/CsvCleaner"),
  "csv-analyzer": () => import("./csv/CsvAnalyzer"),
  "csv-chart-maker": () => import("./csv/CsvChartMaker"),
  "csv-to-json": () => import("./convert/CsvToJson"),
  "json-to-csv": () => import("./convert/JsonToCsv"),
  "csv-delimiter-converter": () => import("./convert/CsvDelimiterConverter"),
  "csv-validator": () => import("./convert/CsvValidator"),
  "csv-formatter": () => import("./convert/CsvFormatter"),
  // JSON
  "json-validator": () => import("./json/JsonValidator"),
  "json-viewer": () => import("./json/JsonViewer"),
  "json-schema-generator": () => import("./json/JsonSchemaGenerator"),
  "json-diff": () => import("./json/JsonDiff"),
  "json-sort-keys": () => import("./json/JsonSortKeys"),
  "json-flatten": () => import("./json/JsonFlatten"),
  "json-escape": () => import("./json/JsonEscape"),
  "jsonpath-tester": () => import("./json/JsonPathTester"),
  "json-to-typescript": () => import("./json/JsonToTypescript"),
  // SQL, statistics, mock data
  "csv-to-sql": () => import("./sql/CsvToSql"),
  "json-to-sql": () => import("./sql/JsonToSql"),
  "sql-insert-generator": () => import("./sql/SqlInsertGenerator"),
  "sql-in-clause-generator": () => import("./sql/SqlInClauseGenerator"),
  "statistics-calculator": () => import("./stats/StatisticsCalculator"),
  "standard-deviation-calculator": () => import("./stats/StandardDeviationCalculator"),
  "percentile-calculator": () => import("./stats/PercentileCalculator"),
  "mock-data-generator": () => import("./mock/MockDataGenerator"),
};

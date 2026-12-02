import type { ToolLoaders } from "../types";

/** Tool id (from src/config/toolsets) → lazy component import. One chunk per tool. */
export const everydayTools: ToolLoaders = {
  "qr-code-generator": () => import("./QrCodeGenerator"),
  "word-counter": () => import("./WordCounter"),
  "date-difference-calculator": () => import("./DateDifferenceCalculator"),
  "time-zone-converter": () => import("./TimeZoneConverter"),
  "random-picker": () => import("./RandomPicker"),
};

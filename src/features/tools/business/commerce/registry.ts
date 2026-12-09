import type { ToolLoaders } from "../../types";

/** Tool id → lazy component import (wired into ../registry.ts). */
export const commerceTools: ToolLoaders = {
  "gst-calculator": () => import("./GstCalculator"),
  "profit-margin-calculator": () => import("./ProfitMarginCalculator"),
  "markup-calculator": () => import("./MarkupCalculator"),
  "break-even-calculator": () => import("./BreakEvenCalculator"),
  "revenue-projection-calculator": () => import("./RevenueProjectionCalculator"),
  "commission-calculator": () => import("./CommissionCalculator"),
  "salary-calculator": () => import("./SalaryCalculator"),
  "freelance-rate-calculator": () => import("./FreelanceRateCalculator"),
  "roi-calculator": () => import("./RoiCalculator"),
  "roas-calculator": () => import("./RoasCalculator"),
  "conversion-rate-calculator": () => import("./ConversionRateCalculator"),
  "ctr-calculator": () => import("./CtrCalculator"),
  "cpm-calculator": () => import("./CpmCalculator"),
  "cpc-calculator": () => import("./CpcCalculator"),
};

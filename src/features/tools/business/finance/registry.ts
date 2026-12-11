import type { ToolLoaders } from "../../types";

/** Tool id → lazy component import (wired into ../registry.ts). */
export const financeTools: ToolLoaders = {
  "sip-calculator": () => import("./SipCalculator"),
  "compound-interest-calculator": () => import("./CompoundInterestCalculator"),
  "fd-calculator": () => import("./FdCalculator"),
  "discount-calculator": () => import("./DiscountCalculator"),
  "loan-calculator": () => import("./LoanCalculator"),
  "simple-interest-calculator": () => import("./SimpleInterestCalculator"),
  "lumpsum-calculator": () => import("./LumpsumCalculator"),
  "cagr-calculator": () => import("./CagrCalculator"),
  "rd-calculator": () => import("./RdCalculator"),
  "ppf-calculator": () => import("./PpfCalculator"),
  "mortgage-calculator": () => import("./MortgageCalculator"),
  "inflation-calculator": () => import("./InflationCalculator"),
  "savings-goal-calculator": () => import("./SavingsGoalCalculator"),
  "rule-of-72-calculator": () => import("./RuleOf72Calculator"),
  "tip-calculator": () => import("./TipCalculator"),
  "split-bill-calculator": () => import("./SplitBillCalculator"),
  "unit-price-calculator": () => import("./UnitPriceCalculator"),
  "loan-payoff-calculator": () => import("./LoanPayoffCalculator"),
  "credit-card-payoff-calculator": () => import("./CreditCardPayoffCalculator"),
  "depreciation-calculator": () => import("./DepreciationCalculator"),
  "overtime-calculator": () => import("./OvertimeCalculator"),
  "work-hours-calculator": () => import("./WorkHoursCalculator"),
};

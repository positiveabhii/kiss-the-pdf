import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import { FONT_STACKS, type ChartModel, type ChartTheme, type ChartType, type SortMode } from "./chart";
import { msg } from "@/i18n/msg";

/**
 * Chart style templates for the CSV chart maker. A template sets the chart
 * type, colours, type and shape style for a real use (board pack, investor
 * update, journal figure, dark dashboard…). It never touches the person's
 * CSV or the X/Y columns they picked. All palettes are our own.
 */

export type ChartSize = "wide" | "slide" | "square" | "small";

export type ChartTemplate = TemplateMeta & {
  type: ChartType;
  colors: string[];
  theme: Partial<ChartTheme>;
  values: boolean;
  grid: boolean;
  horizontal?: boolean;
  sort?: SortMode;
  top?: number;
  size?: ChartSize;
};

const DARK: Partial<ChartTheme> = { background: "#0f1424", ink: "#e8ecf6", muted: "#9aa3b8", grid: "#232b40", onColor: "#0f1424" };
const SERIF = FONT_STACKS.serif;
const MONO = FONT_STACKS.mono;

export const CHART_TEMPLATES: ChartTemplate[] = [
  // ------------------------------------------------------------ business
  {
    id: "board-pack",
    name: msg("Board pack"),
    group: msg("Business"),
    description: msg("Quiet navy bars with values and a serif title for board papers."),
    tags: ["report", "executive", "quarterly"],
    type: "bar",
    colors: ["#1f3a5f", "#7d93ad", "#c2a35a", "#4f6d7a", "#a3b4c4", "#8a6f3b"],
    theme: { font: SERIF, titleAlign: "left", titleSize: 20, radius: 1, axisLine: true, grid: "#e6e9ee", muted: "#5b6573", ink: "#1b2430" },
    values: true,
    grid: true,
  },
  {
    id: "investor-update",
    name: msg("Investor update"),
    group: msg("Business"),
    description: msg("Bold growth line with no markers, dashed guides, left title."),
    tags: ["growth", "mrr", "revenue", "startup"],
    type: "line",
    colors: ["#0f7b5f", "#9aa5a0", "#e0a43a"],
    theme: { titleAlign: "left", titleSize: 20, lineWidth: 3.5, dots: false, gridDash: "3 5", grid: "#dfe6e2" },
    values: false,
    grid: true,
    sort: "x",
  },
  {
    id: "sales-leaderboard",
    name: msg("Sales leaderboard"),
    group: msg("Business"),
    description: msg("Horizontal bars, largest first, top 10 with values."),
    tags: ["ranking", "top 10", "reps", "products"],
    type: "bar",
    colors: ["#5b3df5"],
    theme: { titleAlign: "left", radius: 6, grid: "#eeebf7" },
    values: true,
    grid: false,
    horizontal: true,
    sort: "value-desc",
    top: 10,
  },
  {
    id: "pipeline-funnel",
    name: msg("Pipeline funnel"),
    group: msg("Business"),
    description: msg("Stage-by-stage horizontal bars in file order, like a funnel."),
    tags: ["funnel", "conversion", "stages", "crm"],
    type: "bar",
    colors: ["#0e8a8a"],
    theme: { titleAlign: "left", radius: 2, grid: "#e3f0ef", ink: "#0c2b2b" },
    values: true,
    grid: false,
    horizontal: true,
    sort: "original",
  },
  {
    id: "budget-donut",
    name: msg("Budget split"),
    group: msg("Business"),
    description: msg("Warm donut with percentages for where the money goes."),
    tags: ["budget", "spend", "allocation", "donut"],
    type: "pie",
    colors: ["#c8553d", "#c7711f", "#588b8b", "#2d3047", "#6f8f72", "#a37871", "#9a6b86", "#6b705c"],
    theme: { donut: 0.6, titleAlign: "left", onColor: "#ffffff" },
    values: true,
    grid: false,
    sort: "value-desc",
    top: 8,
    size: "square",
  },
  {
    id: "market-share",
    name: msg("Market share pie"),
    group: msg("Business"),
    description: msg("Classic full pie, largest slice first, rest folded into Other."),
    tags: ["share", "competitors", "pie"],
    type: "pie",
    colors: ["#2f5d8a", "#e07a3f", "#3f9c7a", "#b04a6b", "#7a68c7", "#a8781f"],
    theme: { donut: 0 },
    values: true,
    grid: false,
    sort: "value-desc",
    top: 6,
    size: "square",
  },
  {
    id: "revenue-vs-cost",
    name: msg("Revenue vs cost"),
    group: msg("Business"),
    description: msg("Paired green and coral bars for comparing two measures."),
    tags: ["p&l", "profit", "comparison", "grouped bars"],
    type: "bar",
    colors: ["#2e8b57", "#e2725b", "#6c7a89"],
    theme: { titleAlign: "left", radius: 3, axisLine: true },
    values: false,
    grid: true,
    sort: "x",
  },

  // ------------------------------------------------------------ dashboards
  {
    id: "kpi-trend",
    name: msg("KPI trend"),
    group: msg("Dashboards"),
    description: msg("Soft cobalt area under a clean line for one key metric."),
    tags: ["kpi", "trend", "area", "metric"],
    type: "area",
    colors: ["#2f6fdb", "#9db8e8"],
    theme: { titleAlign: "left", lineWidth: 2.5, dots: false, areaOpacity: 0.16, gridDash: "2 4" },
    values: false,
    grid: true,
    sort: "x",
  },
  {
    id: "night-dashboard",
    name: msg("Night dashboard"),
    group: msg("Dashboards"),
    description: msg("Dark panel with bright bars for wall screens and dark UIs."),
    tags: ["dark mode", "tv", "ops"],
    type: "bar",
    colors: ["#5ec8f2", "#f2b84b", "#8be0a4", "#f27b9b", "#b59cf5", "#f2e06b"],
    theme: { ...DARK, titleAlign: "left", radius: 4 },
    values: false,
    grid: true,
  },
  {
    id: "night-trend",
    name: msg("Night trend lines"),
    group: msg("Dashboards"),
    description: msg("Glowing lines on navy for monitoring several series over time."),
    tags: ["dark mode", "time series", "monitoring"],
    type: "line",
    colors: ["#5ec8f2", "#f2b84b", "#8be0a4", "#f27b9b"],
    theme: { ...DARK, titleAlign: "left", lineWidth: 2.5, dots: false, gridDash: "2 4" },
    values: false,
    grid: true,
    sort: "x",
  },
  {
    id: "server-metrics",
    name: msg("Server metrics"),
    group: msg("Dashboards"),
    description: msg("Monospace labels, thin lines and dotted grid for ops charts."),
    tags: ["latency", "uptime", "devops", "logs"],
    type: "line",
    colors: ["#1b9e77", "#d95f02", "#7570b3", "#555555"],
    theme: { font: MONO, titleSize: 15, titleAlign: "left", lineWidth: 1.5, dots: false, gridDash: "1 3", radius: 0 },
    values: false,
    grid: true,
    sort: "x",
  },
  {
    id: "web-traffic",
    name: msg("Web traffic"),
    group: msg("Dashboards"),
    description: msg("Sky and violet areas for sessions, users and sign-ups."),
    tags: ["analytics", "visits", "marketing"],
    type: "area",
    colors: ["#2f9fd6", "#7b61ff", "#f08a4b"],
    theme: { titleAlign: "left", lineWidth: 2, dots: false, areaOpacity: 0.22 },
    values: false,
    grid: true,
    sort: "x",
  },

  // ------------------------------------------------------------ print & academic
  {
    id: "print-greyscale",
    name: msg("Print greyscale"),
    group: msg("Print & academic"),
    description: msg("Black-and-grey bars that survive a black-and-white printer."),
    tags: ["print", "mono", "photocopy"],
    type: "bar",
    colors: ["#1a1a1a", "#6b6b6b", "#a8a8a8", "#d2d2d2"],
    theme: { ink: "#111111", muted: "#555555", grid: "#e2e2e2", radius: 0, axisLine: true, font: SERIF },
    values: true,
    grid: true,
  },
  {
    id: "journal-figure",
    name: msg("Journal figure"),
    group: msg("Print & academic"),
    description: msg("Serif, black lines with markers and a solid axis, paper style."),
    tags: ["paper", "thesis", "research", "academic"],
    type: "line",
    colors: ["#000000", "#5a5a5a", "#9a9a9a"],
    theme: { font: SERIF, titleSize: 15, titleWeight: 600, ink: "#000000", muted: "#333333", grid: "#ececec", lineWidth: 1.5, axisLine: true, radius: 0 },
    values: false,
    grid: false,
    sort: "x",
  },
  {
    id: "lab-scatter",
    name: msg("Lab scatter"),
    group: msg("Print & academic"),
    description: msg("Scatter plot for correlations with a serif, report-ready look."),
    tags: ["correlation", "experiment", "regression"],
    type: "scatter",
    colors: ["#1d4e89"],
    theme: { font: SERIF, titleSize: 15, ink: "#111827", axisLine: true, gridDash: "2 3" },
    values: false,
    grid: true,
  },
  {
    id: "distribution-study",
    name: msg("Distribution study"),
    group: msg("Print & academic"),
    description: msg("Square-edged teal histogram for spread and skew."),
    tags: ["histogram", "statistics", "spread"],
    type: "histogram",
    colors: ["#2a7f80"],
    theme: { radius: 0, axisLine: true, titleAlign: "left" },
    values: false,
    grid: true,
  },
  {
    id: "survey-results",
    name: msg("Survey results"),
    group: msg("Print & academic"),
    description: msg("Ranked horizontal bars with counts for questionnaire answers."),
    tags: ["poll", "questionnaire", "feedback", "likert"],
    type: "bar",
    colors: ["#8a5cc2"],
    theme: { titleAlign: "left", radius: 3, grid: "#efe9f7" },
    values: true,
    grid: false,
    horizontal: true,
    sort: "value-desc",
    top: 15,
  },

  // ------------------------------------------------------------ accessible
  {
    id: "colour-blind-safe",
    name: msg("Colour-blind safe"),
    group: msg("Accessible"),
    description: msg("Okabe–Ito colours that stay distinct for common colour blindness."),
    tags: ["cvd", "accessibility", "a11y", "deuteranopia"],
    type: "bar",
    colors: ["#0072b2", "#e69f00", "#009e73", "#cc79a7", "#56b4e9", "#d55e00", "#000000"],
    theme: { titleAlign: "left", radius: 2 },
    values: false,
    grid: true,
  },
  {
    id: "high-contrast",
    name: msg("High contrast"),
    group: msg("Accessible"),
    description: msg("Very dark colours, big title and value labels for low vision."),
    tags: ["contrast", "low vision", "wcag"],
    type: "bar",
    colors: ["#000000", "#0047ab", "#a4161a", "#1b5e20"],
    theme: { ink: "#000000", muted: "#222222", grid: "#cfcfcf", titleSize: 24, axisLine: true, radius: 0 },
    values: true,
    grid: true,
  },
  {
    id: "large-print-trend",
    name: msg("Large print trend"),
    group: msg("Accessible"),
    description: msg("Thick lines and large markers that read well on a projector."),
    tags: ["projector", "presentation", "readable"],
    type: "line",
    colors: ["#0047ab", "#c2410c", "#15803d"],
    theme: { titleSize: 24, lineWidth: 4.5, ink: "#000000", muted: "#333333" },
    values: true,
    grid: true,
    sort: "x",
  },

  // ------------------------------------------------------------ slides & social
  {
    id: "slide-headline",
    name: msg("Slide headline"),
    group: msg("Slides & social"),
    description: msg("HD 16:9, bold left title, rounded bars, no gridlines."),
    tags: ["presentation", "keynote", "deck"],
    type: "bar",
    colors: ["#ff6b4a", "#2b2d42", "#8d99ae", "#ffb703"],
    theme: { titleSize: 26, titleWeight: 800, titleAlign: "left", radius: 8 },
    values: true,
    grid: false,
    size: "slide",
  },
  {
    id: "social-square-donut",
    name: msg("Social square"),
    group: msg("Slides & social"),
    description: msg("1:1 cream card with a pastel donut for LinkedIn or Instagram."),
    tags: ["instagram", "linkedin", "post", "square"],
    type: "pie",
    colors: ["#f4a259", "#5b8e7d", "#bc4b51", "#8cb369", "#f4e285", "#c9b6e4"],
    theme: { background: "#fff8ef", ink: "#2b2118", muted: "#7a6a58", grid: "#efe3d3", onColor: "#2b2118", donut: 0.58, titleSize: 22, titleWeight: 800 },
    values: true,
    grid: false,
    sort: "value-desc",
    top: 6,
    size: "square",
  },
  {
    id: "newsletter-soft",
    name: msg("Newsletter soft"),
    group: msg("Slides & social"),
    description: msg("Lavender background and gentle area chart for email updates."),
    tags: ["email", "blog", "update"],
    type: "area",
    colors: ["#6a4fd8", "#e58fb1"],
    theme: { background: "#f6f3ff", grid: "#e6e0fa", titleAlign: "left", dots: false, areaOpacity: 0.3, lineWidth: 2.5 },
    values: false,
    grid: true,
    sort: "x",
  },
  {
    id: "headcount-donut",
    name: msg("Team headcount"),
    group: msg("Slides & social"),
    description: msg("Muted donut for team, region or department breakdowns."),
    tags: ["hr", "departments", "people", "breakdown"],
    type: "pie",
    colors: ["#3d5a80", "#5c8fb3", "#d65a3c", "#293241", "#a05a7a", "#6f7787"],
    theme: { donut: 0.5, titleAlign: "left" },
    values: true,
    grid: false,
    sort: "value-desc",
    top: 8,
  },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];

/** Fixed sample data for thumbnails, shaped for each chart type. */
export function sampleModel(type: ChartType, multi = false): ChartModel {
  if (type === "scatter") {
    const points = Array.from({ length: 28 }, (_, i) => {
      const x = 10 + i * 3;
      return { x, y: Math.round(x * 1.4 + 18 * Math.sin(i * 1.7)), label: `Row ${i + 1}` };
    });
    return { kind: "scatter", points, xName: "x", yName: "y", skipped: 0 };
  }
  if (type === "histogram") {
    const counts = [2, 5, 9, 14, 18, 15, 10, 6, 3, 1];
    return { kind: "hist", bins: counts.map((count, i) => ({ x0: i * 10, x1: i * 10 + 10, count })), name: "value", skipped: 0 };
  }
  if (type === "pie") return { kind: "series", categories: ["North", "South", "East", "West", "Online"], series: [{ name: "Share", values: [38, 24, 17, 13, 8] }], skipped: 0 };
  if (type === "line" || type === "area")
    return {
      kind: "series",
      categories: MONTHS,
      series: [
        { name: "This year", values: [42, 48, 46, 57, 63, 61, 72, 80] },
        { name: "Last year", values: [35, 37, 40, 39, 45, 47, 50, 54] },
      ],
      skipped: 0,
    };
  const series = [{ name: "Revenue", values: [62, 78, 71, 94] }];
  if (multi) series.push({ name: "Cost", values: [41, 52, 50, 58] });
  return { kind: "series", categories: ["Q1", "Q2", "Q3", "Q4"], series, skipped: 0 };
}

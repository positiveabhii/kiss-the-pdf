import type { ToolVariant } from "@/config/tool-variants";

export const extraStatsVariants: ToolVariant[] = [
  {
    slug: "quartile-calculator",
    baseToolId: "statistics-calculator",
    label: "Quartiles & IQR",
    toolProps: {},
    definition: {
      name: "Quartile & IQR Calculator (Q1, Q3, Outliers)",
      description: "Compute Q1, Median Q2, Q3, Interquartile Range, box plot, and outlier fences across 3 quartile rules.",
      seoTitle: "Quartile & IQR Calculator (Box Plot, Outliers)",
      seoDescription:
        "Calculate Q1, Median, Q3, Interquartile Range (IQR), 1.5×IQR outlier fences and live box plot using Inclusive, Exclusive or Nearest methods.",
      keywords: ["quartile calculator", "iqr calculator", "interquartile range calculator", "q1 q3 calculator", "tukey outlier fence"],
      seoH1: "Quartile & Interquartile Range (IQR) Calculator",
      introParagraph:
        "Compute the 25th percentile lower quartile Q1, 50th percentile Median Q2, 75th percentile upper quartile Q3, and Interquartile Range (IQR = Q3 − Q1) cleanly alongside an interactive Box Plot and distribution Histogram. Paste comma-, space-, or newline-separated numeric columns directly from Excel or CSV exports, and switch quartile interpolation methods effortlessly between Inclusive (Excel QUARTILE.INC / Google Sheets PERCENTILE / NumPy default), Exclusive (Excel QUARTILE.EXC / SPSS / Minitab), and Nearest rank while detecting Tukey 1.5×IQR outlier fences and flagging extreme outlier data points automatically right inside your browser so statistical analysis of sales, test grades, or survey samples stays accurate and private.",
      howTo: {
        name: "How to Find Quartiles & IQR",
        description: "Compute Q1, Q3, IQR, and outlier fences in three steps.",
        steps: [
          { name: "Paste dataset", text: "Paste comma- or newline-separated numbers into the input list." },
          { name: "Pick quartile method", text: "Choose Inclusive (Excel INC), Exclusive (EXC), or Nearest rank." },
          { name: "Read Q1, Q3 & IQR", text: "Inspect quartiles, outlier fences, flagged outliers, and box plot." },
        ],
      },
      faqs: [
        { question: "Why do Inclusive and Exclusive quartiles give different Q1/Q3?", answer: "Excel's INC uses rank p(n−1)+1 whereas EXC uses rank p(n+1), producing slightly wider quartile spreads on small samples." },
        { question: "How are Tukey outliers flagged?", answer: "Values below Q1 − 1.5×IQR or above Q3 + 1.5×IQR are listed automatically under Outliers." },
        { question: "Need Mean Absolute Deviation (MAD) too?", answer: "Read MAD right inside Spread, or visit [Mean Absolute Deviation Calculator](/mean-absolute-deviation-calculator)." },
        { question: "Can I copy the full stats report?", answer: "Yes, click Copy all to copy tab-aligned summary figures." },
      ],
    },
  },
  {
    slug: "mean-absolute-deviation-calculator",
    baseToolId: "statistics-calculator",
    label: "Mean Abs. Deviation",
    toolProps: {},
    definition: {
      name: "Mean Absolute Deviation (MAD) Calculator",
      description: "Calculate Mean Absolute Deviation around the mean alongside variance, standard deviation, and IQR.",
      seoTitle: "Mean Absolute Deviation (MAD) Calculator Online",
      seoDescription:
        "Calculate Mean Absolute Deviation (MAD = mean of |x − x̄|), sample/population standard deviation, variance, and skewness cleanly.",
      keywords: ["mean absolute deviation calculator", "mad calculator", "average deviation calculator", "absolute deviation statistics"],
      seoH1: "Mean Absolute Deviation (MAD) Calculator",
      introParagraph:
        "Measure the average absolute distance between every observation in a sample and the arithmetic mean without squaring errors the way variance and standard deviation do: MAD = (1/n) Σ |xᵢ − x̄|. Paste lists of test scores, lab measurements, demand forecast errors, or spreadsheet columns using commas, spaces, or newlines to read Mean abs. deviation inside the Spread panel directly alongside Mean, Sample SD, Population SD, Sample Variance, Coefficient of Variation, Q1/Q3 Interquartile Range, Box Plot, and Histogram distribution visualizations—calculated strictly offline locally with zero uploaded files or server-side analytics—helpful for quality control teams, students, and analysts checking spread cleanly across datasets of any size.",
      howTo: {
        name: "How to Calculate Mean Absolute Deviation",
        description: "Find MAD and complementary dispersion stats in three steps.",
        steps: [
          { name: "Paste values", text: "Enter or paste numbers separated by commas, spaces, or newlines." },
          { name: "Check Spread panel", text: "Read Mean abs. deviation directly beneath sample and population variance." },
          { name: "Compare SD & IQR", text: "Compare MAD against standard deviation and quartile spread." },
        ],
      },
      faqs: [
        { question: "How is MAD calculated compared to Standard Deviation?", answer: "MAD averages absolute errors |x − mean| directly, whereas Standard Deviation squares deviations before averaging and taking a square root—making SD more sensitive to outliers." },
        { question: "For a symmetric normal distribution, how does MAD compare to SD?", answer: "MAD is approximately 0.8 × σ (~0.7979 × standard deviation)." },
        { question: "Can I export all summary statistics?", answer: "Yes, click Copy all in the panel header." },
        { question: "Is data sent anywhere?", answer: "No, math executes purely in your browser." },
      ],
    },
  },
];

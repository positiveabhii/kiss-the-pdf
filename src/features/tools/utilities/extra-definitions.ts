import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";

const H2 = (how: string) => [how, "Frequently Asked Questions", "Related Tools"];

export const extraMathCalcDefinitions: ToolDefinition[] = [
  {
    id: "z-score-calculator",
    name: "Z-Score & Normal Probability Calculator",
    description: "Calculate Z-score from raw values, convert Z-scores to percentiles/p-values, or invert probabilities.",
    category: "Utilities",
    href: "/z-score-calculator",
    icon: "Sigma",
    status: "implemented",
    seoTitle: "Z-Score Calculator (Normal CDF & p-Value)",
    seoDescription:
      "Compute standard Z-scores from x, mean and SD, convert Z-scores to percentiles and p-values, or solve inverse normal Z from probability.",
    keywords: ["z score calculator", "z-score to p-value", "normal cdf calculator", "percentile from z score", "inverse normal calculator"],
    seoH1: "Z-Score & Normal Distribution Calculator",
    seoH2s: H2("How to Calculate a Z-Score"),
    introParagraph:
      "Find out how many standard deviations any observation sits above or below the population mean, or translate between standard normal Z-scores and cumulative probabilities in one place. Switch seamlessly across three tabs: compute Z = (x − μ) ÷ σ from raw score, mean, and standard deviation; convert any Z-score into left-tail percentile, right-tail probability, central area within ±|z|, and two-tailed p-value; or solve the inverse problem by finding the critical Z-value for any chosen confidence probability.",
    howTo: {
      name: "How to Find Z-Score & p-Value",
      description: "Compute Z-scores and normal probabilities in three steps.",
      steps: [
        { name: "Choose tab", text: "Pick From x, mean & SD, Z-score to p-value, or Probability to Z-score." },
        { name: "Enter values", text: "Provide raw data, mean and standard deviation, or target Z/p value." },
        { name: "Read percentiles & tails", text: "View left tail, right tail, central area, and two-tailed p-value instantly." },
      ],
    },
    faqs: [
      { question: "What does a Z-score of 1.96 mean?", answer: "Roughly 97.5% of values lie below Z = +1.96 and 95% fall within ±1.96 standard deviations (two-tailed p = 0.05)." },
      { question: "What is the difference between left-tail and two-tailed p-value?", answer: "Left-tail P(Z ≤ z) measures area up to z, whereas two-tailed p measures extreme deviation in either direction." },
      { question: "Need full summary stats for a pasted dataset first?", answer: "Compute sample mean and standard deviation in our [Statistics Calculator](/statistics-calculator)." },
      { question: "Is computation accurate for extreme Z values?", answer: "Yes, rational error-function approximation maintains better than 10^-7 accuracy across the distribution." },
    ],
    relatedTools: ["statistics-calculator", "average-calculator", "probability-calculator", "scientific-calculator"],
  },
  {
    id: "probability-calculator",
    name: "Probability Calculator",
    description: "Calculate single-event odds, two independent events (A∩B, A∪B, XOR), and repeated trial binomial odds.",
    category: "Utilities",
    href: "/probability-calculator",
    icon: "Dices",
    status: "implemented",
    seoTitle: "Probability Calculator (Events, Odds & Trials)",
    seoDescription:
      "Calculate probability of single outcomes, combined independent events (both, either, neither), and repeated trials at least once.",
    keywords: ["probability calculator", "independent events calculator", "probability of at least once", "odds calculator", "joint probability calculator"],
    seoH1: "Probability Calculator",
    seoH2s: H2("How to Calculate Probability"),
    introParagraph:
      "Work out exact probabilities cleanly without drawing Venn diagrams by hand. Switch tabs between single event favorable/total outcome counts (showing probability %, decimal, complement, and odds in favor/against), two independent events P(A) and P(B) returning joint probability P(A ∩ B), union P(A ∪ B), exclusive-or, neither, and A-only/B-only outcomes, plus repeated independent trials computing the chance of succeeding at least once or every time across N attempts.",
    howTo: {
      name: "How to Calculate Event Probabilities",
      description: "Compute event probabilities and odds in three steps.",
      steps: [
        { name: "Pick calculation tab", text: "Choose Two independent events, Single event, or Repeated trials." },
        { name: "Enter probabilities or counts", text: "Type probabilities between 0 and 1, or favorable vs total outcomes." },
        { name: "Read combined odds", text: "View intersection, union, complement, and repeated trial odds." },
      ],
    },
    faqs: [
      { question: "How do you calculate P(A or B) for independent events?", answer: "P(A ∪ B) = P(A) + P(B) − P(A)×P(B), avoiding double-counting when both happen together." },
      { question: "How is 'at least one success in N trials' computed?", answer: "Using the complement rule: 1 − (1 − p)^N." },
      { question: "Need exact permutations and combinations too?", answer: "Use our [Permutation Calculator](/permutation-calculator) and [Combination Calculator](/combination-calculator)." },
      { question: "Can I enter percentages?", answer: "Enter decimal probabilities from 0 to 1 (for example 0.25 for 25%)." },
    ],
    relatedTools: ["permutation-calculator", "z-score-calculator", "dice-roller", "scientific-calculator"],
  },
  {
    id: "permutation-calculator",
    name: "Permutation & Combination Calculator (nPr / nCr)",
    description: "Calculate exact permutations P(n,r) and combinations C(n,r) with or without repetition using BigInt.",
    category: "Utilities",
    href: "/permutation-calculator",
    icon: "Calculator",
    status: "implemented",
    seoTitle: "Permutation & Combination Calculator (nPr/nCr)",
    seoDescription:
      "Compute exact BigInt permutations (nPr) and combinations (nCr) with or without replacement up to n = 500 cleanly in your browser.",
    keywords: ["permutation calculator", "npr calculator", "combinations and permutations", "ncr npr calculator", "order matters calculator"],
    seoH1: "Permutation Calculator (nPr & nCr)",
    seoH2s: H2("How to Calculate Permutations"),
    introParagraph:
      "Permutations count ordered arrangements P(n, r) where sequence matters (such as race podiums or PIN codes), whereas combinations count unordered subsets C(n, r) such as lottery draws or team selections. Enter total items n and chosen items r up to 500, toggle whether repetition (with replacement) is allowed, and calculate exact arbitrary-precision BigInt answers alongside scientific summary formatting and side-by-side comparison of nPr and nCr.",
    howTo: {
      name: "How to Calculate nPr and nCr",
      description: "Compute permutations and combinations in three steps.",
      steps: [
        { name: "Pick mode", text: "Choose Permutations (nPr) when order matters or Combinations (nCr) when order doesn't." },
        { name: "Enter n and r", text: "Type total items n, chosen items r, and whether repetition is allowed." },
        { name: "Read exact integer", text: "Inspect exact integer value and comparison metric." },
      ],
    },
    faqs: [
      { question: "When do I use nPr vs nCr?", answer: "Use nPr when order matters (ABC differs from CBA); use nCr when only the chosen group matters." },
      { question: "What changes when repetition is allowed?", answer: "Permutations become n^r and combinations become C(n + r − 1, r)." },
      { question: "Want direct nCr defaults?", answer: "Open the dedicated [Combination Calculator](/combination-calculator) preset." },
      { question: "Can it calculate plain n! factorials?", answer: "Yes, use the [Factorial Calculator](/factorial-calculator)." },
    ],
    relatedTools: ["factorial-calculator", "probability-calculator", "scientific-calculator", "random-picker"],
  },
  {
    id: "matrix-calculator",
    name: "Matrix Calculator",
    description: "Multiply, add, subtract, transpose, invert matrices and compute determinants up to 10×10.",
    category: "Utilities",
    href: "/matrix-calculator",
    icon: "Grid3x3",
    status: "implemented",
    seoTitle: "Matrix Calculator: Multiply, Inverse, Det, Trans",
    seoDescription:
      "Perform matrix multiplication, addition, subtraction, transpose, Gauss-Jordan inverse and determinant up to 10x10 online free.",
    keywords: ["matrix calculator", "matrix multiplication calculator", "matrix inverse calculator", "matrix determinant calculator", "matrix transpose"],
    seoH1: "Matrix Calculator",
    seoH2s: H2("How to Calculate with Matrices"),
    introParagraph:
      "Work cleanly with real-valued matrices up to 10×10 directly inside your browser without clunky single-cell inputs. Paste or edit rows separated by spaces or commas inside Matrix A and Matrix B, choose between matrix multiplication (A × B), addition, subtraction, determinant det(A), full Gauss-Jordan matrix inverse A⁻¹, or transpose Aᵀ, inspect formatted matrix output grids immediately, and copy tab-separated results straight into spreadsheets or MATLAB/Python scripts.",
    howTo: {
      name: "How to Perform Matrix Operations",
      description: "Compute matrix products, determinants, and inverses in three steps.",
      steps: [
        { name: "Pick operation", text: "Choose A×B, A+B, A−B, Determinant, Inverse A⁻¹, or Transpose Aᵀ." },
        { name: "Enter matrix rows", text: "Type rows line by line separated by spaces or commas in Matrix A (and B)." },
        { name: "Copy output", text: "Review computed matrix cells or copy tab-delimited results." },
      ],
    },
    faqs: [
      { question: "When does A × B require matching dimensions?", answer: "The column count of Matrix A must equal the row count of Matrix B." },
      { question: "What happens if Matrix A is singular (determinant = 0)?", answer: "Singular matrices have no inverse, so the Inverse tab alerts you clearly with the zero determinant." },
      { question: "Can I solve linear equations directly?", answer: "Yes, solve 2×2 and 3×3 systems directly in our [Linear Equation Solver](/linear-equation-solver)." },
      { question: "Need quick shortcuts for inverse or determinant?", answer: "Visit [Matrix Determinant](/matrix-determinant), [Matrix Inverse](/matrix-inverse), or [Matrix Transpose](/matrix-transpose)." },
    ],
    relatedTools: ["linear-equation-solver", "quadratic-equation-solver", "scientific-calculator", "statistics-calculator"],
  },
  {
    id: "linear-equation-solver",
    name: "System of Linear Equations Solver",
    description: "Solve 2x2 and 3x3 linear systems for x, y, and z using Cramer's rule and determinants.",
    category: "Utilities",
    href: "/linear-equation-solver",
    icon: "Calculator",
    status: "implemented",
    seoTitle: "Linear Equation Solver (2x2 & 3x3 Systems)",
    seoDescription:
      "Solve 2-variable (x, y) and 3-variable (x, y, z) systems of linear equations instantly with coefficient determinants and unique checks.",
    keywords: ["linear equation solver", "system of equations solver", "2x2 equation solver", "3x3 linear equations", "cramers rule calculator"],
    seoH1: "Linear Equation Solver (2×2 & 3×3)",
    seoH2s: H2("How to Solve Linear Equations"),
    introParagraph:
      "Find exact solutions (x, y) for two-variable equations or (x, y, z) for three-variable linear systems cleanly without manual substitution mistakes. Enter the coefficients and right-hand constants in either the 2×2 or 3×3 tab to solve immediately via exact determinants, reporting parallel (no solution) and dependent (infinite solutions) cases cleanly whenever the coefficient determinant equals zero.",
    howTo: {
      name: "How to Solve a System of Linear Equations",
      description: "Solve 2x2 or 3x3 equations in three steps.",
      steps: [
        { name: "Select system size", text: "Choose 2 variables (x, y) or 3 variables (x, y, z)." },
        { name: "Enter coefficients", text: "Fill the variable multipliers and = constant values for each equation." },
        { name: "Read x, y, z", text: "Inspect solved coordinates alongside the system determinant." },
      ],
    },
    faqs: [
      { question: "How do I enter equations like 2x − y = 5?", answer: "Enter x coeff = 2, y coeff = −1 (with minus sign), and constant = 5." },
      { question: "What does determinant = 0 mean?", answer: "The lines or planes are parallel or coincident, so there is either no intersection or infinitely many." },
      { question: "Need to solve a second-degree ax² + bx + c equation?", answer: "Use our [Quadratic Equation Solver](/quadratic-equation-solver)." },
      { question: "Want larger matrix operations?", answer: "Open the [Matrix Calculator](/matrix-calculator) for up to 10×10 matrices." },
    ],
    relatedTools: ["matrix-calculator", "quadratic-equation-solver", "scientific-calculator", "percentage-calculator"],
  },
  {
    id: "circle-calculator",
    name: "Circle Calculator (Area & Circumference)",
    description: "Calculate circle radius, diameter, circumference, and area from any one known measurement.",
    category: "Utilities",
    href: "/circle-calculator",
    icon: "Circle",
    status: "implemented",
    seoTitle: "Circle Calculator: Area, Radius & Circumference",
    seoDescription:
      "Calculate circle radius, diameter, circumference and area instantly when you know any single measurement. Formulas included.",
    keywords: ["circle calculator", "area of circle calculator", "circumference calculator", "radius from area calculator", "diameter calculator"],
    seoH1: "Circle Calculator (Radius, Area & Circumference)",
    seoH2s: H2("How to Calculate Circle Measurements"),
    introParagraph:
      "Work forward from radius or diameter—or backward from circumference or total area—to solve all four core measurements of a circle simultaneously. Select which single measurement you already know (Radius, Diameter, Circumference, or Area), enter its positive value, and immediately read Radius (r), Diameter (2r), Circumference (2πr), and Area (πr²) using full IEEE-754 π precision.",
    howTo: {
      name: "How to Solve Circle Dimensions",
      description: "Compute all circle metrics from one known value in three steps.",
      steps: [
        { name: "Select known metric", text: "Pick Radius, Diameter, Circumference, or Area." },
        { name: "Enter value", text: "Type any positive length or area value." },
        { name: "Read all four metrics", text: "Inspect r, d, C, and A updated together instantly." },
      ],
    },
    faqs: [
      { question: "How do I find radius from circumference?", answer: "Divide circumference by 2π: r = C ÷ (2π)." },
      { question: "How do I find diameter from area?", answer: "First find radius r = √(A ÷ π), then double it (d = 2r)." },
      { question: "Need 3D cylinders, cones, or spheres instead?", answer: "Use our [Volume Calculator](/volume-calculator) and [Surface Area Calculator](/surface-area-calculator)." },
      { question: "What value of π is used?", answer: "Full JavaScript double-precision Math.PI (~3.141592653589793)." },
    ],
    relatedTools: ["triangle-calculator", "rectangle-calculator", "volume-calculator", "pythagorean-calculator"],
  },
  {
    id: "triangle-calculator",
    name: "Triangle Calculator (Area, Sides & Angles)",
    description: "Compute triangle area, perimeter, angles, inradius, and circumradius from 3 sides, base/height, or SAS.",
    category: "Utilities",
    href: "/triangle-calculator",
    icon: "Triangle",
    status: "implemented",
    seoTitle: "Triangle Calculator: Area, Sides & Angles",
    seoDescription:
      "Calculate triangle area (Heron's formula or base×height), perimeter, interior angles in degrees, and radii from SSS, SAS, or B×H.",
    keywords: ["triangle calculator", "triangle area calculator", "herons formula calculator", "triangle angle solver", "sss triangle calculator"],
    seoH1: "Triangle Area & Angle Calculator",
    seoH2s: H2("How to Solve a Triangle"),
    introParagraph:
      "Solve any triangle geometry problem smoothly using three interchangeable input modes: enter all three side lengths (SSS) to apply Heron's formula and law of cosines for exact area, interior angles A/B/C, classification (Equilateral, Isosceles, or Scalene), inradius, and circumradius; switch to Base & height for ½ × b × h; or enter two sides plus included angle (SAS) to derive the missing side, angles, and perimeter automatically.",
    howTo: {
      name: "How to Calculate Triangle Area & Angles",
      description: "Solve SSS, SAS, or Base & Height triangles in three steps.",
      steps: [
        { name: "Select known inputs", text: "Pick 3 sides (SSS), Base & height, or 2 sides & angle (SAS)." },
        { name: "Enter positive dimensions", text: "Provide side lengths and included angle in degrees where applicable." },
        { name: "Review geometry", text: "Inspect area, perimeter, interior angles, and triangle type." },
      ],
    },
    faqs: [
      { question: "Why do sides 2, 3, and 10 show a triangle inequality error?", answer: "Any two sides must sum strictly above the third side (a + b > c) to close into a real triangle." },
      { question: "Can it classify acute vs obtuse or right triangles?", answer: "Yes, read the three computed angles directly to verify whether any angle equals or exceeds 90°." },
      { question: "Solving right triangles specifically?", answer: "Try our dedicated [Pythagorean Theorem Calculator](/pythagorean-calculator)." },
      { question: "Can I measure angles interactively visually?", answer: "Use our drag-and-measure [Online Protractor](/online-protractor)." },
    ],
    relatedTools: ["pythagorean-calculator", "circle-calculator", "rectangle-calculator", "online-protractor"],
  },
  {
    id: "rectangle-calculator",
    name: "Rectangle & Square Calculator",
    description: "Calculate area, perimeter, diagonal length, and aspect ratio for rectangles and squares.",
    category: "Utilities",
    href: "/rectangle-calculator",
    icon: "Square",
    status: "implemented",
    seoTitle: "Rectangle & Square Calculator (Area & Diag)",
    seoDescription:
      "Calculate rectangle and square area, perimeter, exact diagonal √(l²+w²), and aspect ratio in one place. Instant and free.",
    keywords: ["rectangle calculator", "area of rectangle calculator", "rectangle diagonal calculator", "perimeter calculator", "square calculator"],
    seoH1: "Rectangle & Square Calculator",
    seoH2s: H2("How to Calculate Rectangle Dimensions"),
    introParagraph:
      "Quickly solve flooring areas, room perimeters, frame diagonals, screen ratios, and fence lengths in one clear panel. Enter length and width in Rectangle mode to get exact area, perimeter 2(l + w), diagonal √(l² + w²), and aspect ratio, or flip straight into Square mode when only a single side length is given.",
    howTo: {
      name: "How to Solve Rectangle & Square Metrics",
      description: "Compute area, perimeter, and diagonal in three steps.",
      steps: [
        { name: "Select shape tab", text: "Choose Rectangle (length × width) or Square (equal sides)." },
        { name: "Type measurements", text: "Enter positive dimension values." },
        { name: "Read metrics", text: "See area, perimeter, diagonal length, and aspect ratio at once." },
      ],
    },
    faqs: [
      { question: "How is a rectangle's diagonal calculated?", answer: "By the Pythagorean theorem: d = √(length² + width²)." },
      { question: "Can I jump straight to square measurements?", answer: "Yes, open our [Square Calculator](/square-calculator) preset." },
      { question: "Need to convert units between feet, inches, or metres?", answer: "Use the [Length Converter](/length-converter) or [Area Converter](/area-converter)." },
      { question: "Looking for 3D box volume instead?", answer: "Use our [Volume Calculator](/volume-calculator) with Rectangular prism selected." },
    ],
    relatedTools: ["circle-calculator", "triangle-calculator", "pythagorean-calculator", "volume-calculator"],
  },
  {
    id: "pythagorean-calculator",
    name: "Pythagorean Theorem Calculator",
    description: "Find missing hypotenuse c or missing leg b of a right triangle with area, perimeter, and angles.",
    category: "Utilities",
    href: "/pythagorean-calculator",
    icon: "Ruler",
    status: "implemented",
    seoTitle: "Pythagorean Theorem Calculator (Solve a, b, c)",
    seoDescription:
      "Solve any right triangle using a² + b² = c²: find hypotenuse c from legs or missing leg from c, plus area, perimeter and acute angles.",
    keywords: ["pythagorean theorem calculator", "hypotenuse calculator", "right triangle calculator", "find missing leg calculator", "a2 b2 c2 calculator"],
    seoH1: "Pythagorean Theorem Calculator",
    seoH2s: H2("How to Use the Pythagorean Theorem"),
    introParagraph:
      "Apply a² + b² = c² effortlessly whether you need to measure roof rafters, verify square 90° corners on DIY woodworking frames (3-4-5 checks), or solve geometry homework. Choose Find hypotenuse (c) when both perpendicular legs a and b are known, or switch to Find leg (b) when hypotenuse c and one leg are known to compute the missing side, right triangle area, perimeter, and exact acute angles.",
    howTo: {
      name: "How to Solve a Right Triangle",
      description: "Compute missing hypotenuse or leg in three steps.",
      steps: [
        { name: "Pick unknown side", text: "Select Find hypotenuse (c) or Find leg (b)." },
        { name: "Enter known lengths", text: "Type positive side values (keeping hypotenuse > leg when solving for b)." },
        { name: "Review side & angles", text: "Read missing length, area, perimeter, and acute degree angles." },
      ],
    },
    faqs: [
      { question: "Why must hypotenuse c exceed leg a?", answer: "In a right triangle the hypotenuse opposite the 90° angle is strictly the longest side." },
      { question: "What are common integer Pythagorean triples?", answer: "Examples include (3, 4, 5), (5, 12, 13), (8, 15, 17), and (7, 24, 25)." },
      { question: "Need to solve non-right triangles?", answer: "Use the [Triangle Calculator](/triangle-calculator) for SSS or SAS triangles." },
      { question: "Can I verify exact square-root radicals?", answer: "Simplify square roots via our [Root Calculator](/root-calculator)." },
    ],
    relatedTools: ["triangle-calculator", "root-calculator", "rectangle-calculator", "circle-calculator"],
  },
  {
    id: "volume-calculator",
    name: "3D Volume & Surface Area Calculator",
    description: "Calculate volume and surface area for cubes, boxes, spheres, cylinders, cones, and square pyramids.",
    category: "Utilities",
    href: "/volume-calculator",
    icon: "Box",
    status: "implemented",
    seoTitle: "Volume Calculator: Cube, Sphere, Cylinder, Cone",
    seoDescription:
      "Calculate volume and surface area for cube, rectangular prism, sphere, cylinder, cone, and square pyramid with exact formulas shown.",
    keywords: ["volume calculator", "cylinder volume calculator", "sphere volume calculator", "cone volume calculator", "surface area calculator"],
    seoH1: "3D Volume & Surface Area Calculator",
    seoH2s: H2("How to Calculate 3D Volume"),
    introParagraph:
      "Compute volume, total surface area, and lateral surface area across six classic 3D geometry solids without memorizing separate formulas for tanks, pipes, boxes, or pyramids. Select Cube, Rectangular prism/box, Sphere, Cylinder, Cone, or Square pyramid, fill the corresponding radius, side, height, or depth dimensions, and inspect volume alongside lateral and total surface area with formulas documented right underneath.",
    howTo: {
      name: "How to Calculate 3D Volume & Area",
      description: "Compute solid geometry volume and surface area in three steps.",
      steps: [
        { name: "Pick 3D shape", text: "Choose cube, box, sphere, cylinder, cone, or square pyramid." },
        { name: "Enter dimensions", text: "Fill radius, side, height, and depth inputs required for that solid." },
        { name: "Read volume & area", text: "See cubic volume, total surface area, and formula breakdown." },
      ],
    },
    faqs: [
      { question: "Want Surface Area as the primary headline metric?", answer: "Switch to the Surface area tab or open [Surface Area Calculator](/surface-area-calculator)." },
      { question: "Does cylinder volume apply to pipes and water tanks?", answer: "Yes, use inner radius r (half of diameter) and tank height h." },
      { question: "Can I convert cubic metres to litres or gallons?", answer: "Use our [Volume Converter](/volume-converter) for fluid and cubic units." },
      { question: "Need 2D flat area instead?", answer: "Check [Circle Calculator](/circle-calculator) or [Rectangle Calculator](/rectangle-calculator)." },
    ],
    relatedTools: ["circle-calculator", "rectangle-calculator", "triangle-calculator", "unit-converter"],
  },
  {
    id: "scientific-notation-converter",
    name: "Scientific Notation Converter",
    description: "Convert decimal numbers and E-notation into scientific notation a × 10ⁿ, engineering form, and back.",
    category: "Utilities",
    href: "/scientific-notation-converter",
    icon: "Atom",
    status: "implemented",
    seoTitle: "Scientific Notation Converter (E-Notation & Dec)",
    seoDescription:
      "Convert numbers between standard decimal form, scientific notation (a × 10^n), E-notation and engineering powers of 3. Free.",
    keywords: ["scientific notation converter", "e notation converter", "standard form converter", "engineering notation calculator", "decimal to scientific notation"],
    seoH1: "Scientific Notation Converter",
    seoH2s: H2("How to Convert Scientific Notation"),
    introParagraph:
      "Translate awkward trailing-zero figures or microscopic measurements cleanly between standard decimal form, normalized scientific notation (a × 10ⁿ where 1 ≤ |a| < 10), engineering notation with exponents snapped to multiples of 3 (kilo, mega, micro, nano), and programmer E-notation (6.022e23). Paste numbers with commas, E-notation, or × 10^ expressions to see all formats plus mantissa and order of magnitude at once.",
    howTo: {
      name: "How to Convert Scientific & Decimal Notation",
      description: "Reformat large or tiny numbers in three steps.",
      steps: [
        { name: "Type any number", text: "Enter standard decimals like 0.000452 or E-notation like 6.022e23." },
        { name: "Read scientific & E-form", text: "View normalized a × 10ⁿ and programming e-notation." },
        { name: "Check engineering notation", text: "Use exponent multiples of 3 for SI engineering unit alignment." },
      ],
    },
    faqs: [
      { question: "What is the difference between scientific and engineering notation?", answer: "Scientific keeps the coefficient between 1 and 10, while engineering shifts the exponent to multiples of 3 matching kilo, mega, milli, or micro." },
      { question: "Does it accept inputs written as 4.5 × 10^-6?", answer: "Yes, both 4.5e-6 and 4.5 × 10^-6 parse cleanly." },
      { question: "Need to control precision by significant digits?", answer: "Use our [Significant Figures Calculator](/significant-figures-calculator)." },
      { question: "Are calculations exact?", answer: "Conversions use IEEE-754 double precision up to 15+ digits cleanly." },
    ],
    relatedTools: ["significant-figures-calculator", "rounding-calculator", "scientific-calculator", "logarithm-calculator"],
  },
  {
    id: "significant-figures-calculator",
    name: "Significant Figures (Sig Fig) Calculator",
    description: "Count exact significant digits in any numeric string and round numbers cleanly to N sig figs.",
    category: "Utilities",
    href: "/significant-figures-calculator",
    icon: "Hash",
    status: "implemented",
    seoTitle: "Significant Figures Calculator (Count & Round)",
    seoDescription:
      "Count significant figures accurately for leading/trailing zero rules and round decimals or scientific numbers to N sig figs. Free.",
    keywords: ["significant figures calculator", "sig fig counter", "round to significant figures", "sig figs rules calculator", "significant digits"],
    seoH1: "Significant Figures Calculator (Sig Figs)",
    seoH2s: H2("How to Count and Round Sig Figs"),
    introParagraph:
      "Avoid chemistry and physics lab rounding slips by checking exact significant-figure counts and rounded results under strict textbook conventions. Type values like 0.004520, 1200, or 3.1400e5 alongside your desired target significant digit count (1 to 15) to verify why leading zeros are excluded while trailing fractional zeros count, inspect the normalized significant digit run, and read the cleanly rounded output in both decimal and scientific notation.",
    howTo: {
      name: "How to Count & Round Significant Figures",
      description: "Verify sig fig counts and round lab values in three steps.",
      steps: [
        { name: "Enter raw number", text: "Type any decimal or E-notation measurement preserving trailing zeros." },
        { name: "Pick sig fig target", text: "Choose how many significant figures (1–15) to round to." },
        { name: "Inspect rules & result", text: "See sig fig count, normalized digits, and rounded scientific output." },
      ],
    },
    faqs: [
      { question: "Why are leading zeros in 0.004520 not significant?", answer: "Leading zeros only locate the decimal point; the 4 significant digits here are 4, 5, 2, and the trailing 0." },
      { question: "Does a trailing zero after a decimal point count?", answer: "Yes, 4.50 has 3 significant figures because the final zero reflects measurement precision." },
      { question: "Want standard decimal-place rounding instead?", answer: "Use our [Rounding Calculator](/rounding-calculator) for half-up or banker's rounding." },
      { question: "Want percent accuracy vs reference?", answer: "Check experimental discrepancy in [Percent Error Calculator](/percent-error-calculator)." },
    ],
    relatedTools: ["scientific-notation-converter", "rounding-calculator", "percent-error-calculator", "scientific-calculator"],
  },
  {
    id: "rounding-calculator",
    name: "Rounding Numbers Calculator",
    description: "Round numbers to decimals, integers, tens, or hundreds across half-up, banker's half-even, ceil, floor.",
    category: "Utilities",
    href: "/rounding-calculator",
    icon: "Gauge",
    status: "implemented",
    seoTitle: "Rounding Calculator: Half-Up, Banker's & Ceil",
    seoDescription:
      "Round numbers to any decimal place or nearest 10/100 using standard half-up, banker's round-half-to-even, half-down, ceil, or floor.",
    keywords: ["rounding calculator", "bankers rounding calculator", "round to nearest decimal", "round half to even", "ceiling floor calculator"],
    seoH1: "Number Rounding Calculator",
    seoH2s: H2("How to Round Numbers"),
    introParagraph:
      "Compare every standard mathematical, financial, and IEEE rounding rule side by side in a single view. Enter any decimal value, pick decimal precision from 12 decimals down to negative integers (−1 rounds to nearest 10, −2 rounds to nearest 100), select your preferred rule—such as Standard half-up (2.5 → 3) or IEEE/financial Banker's round-half-to-even (2.5 → 2, 3.5 → 4)—and inspect all six rounding outputs simultaneously.",
    howTo: {
      name: "How to Round a Number",
      description: "Compare rounding modes and decimal precision in three steps.",
      steps: [
        { name: "Enter number", text: "Type any positive or negative decimal value." },
        { name: "Set precision", text: "Choose decimal places (0 for whole numbers, negative for nearest 10/100)." },
        { name: "Compare modes", text: "Read your selected result and compare Half-Up, Banker's, Ceil, and Floor." },
      ],
    },
    faqs: [
      { question: "Why do financial and statistical tools use Banker's rounding (half to even)?", answer: "Always rounding .5 upward introduces slight positive cumulative bias across thousands of numbers; rounding .5 toward the nearest even digit balances errors evenly." },
      { question: "How do I round to the nearest 10 or 100?", answer: "Enter −1 in Decimal places for nearest 10, or −2 for nearest 100." },
      { question: "Need significant-digit rounding instead of fixed decimal places?", answer: "Use our [Significant Figures Calculator](/significant-figures-calculator)." },
      { question: "Is computation done locally?", answer: "Yes, pure JavaScript executes immediately in-browser." },
    ],
    relatedTools: ["significant-figures-calculator", "scientific-notation-converter", "percent-error-calculator", "scientific-calculator"],
  },
  {
    id: "fibonacci-generator",
    name: "Fibonacci Sequence Generator",
    description: "Generate exact BigInt Fibonacci numbers up to 200 terms, golden ratio check, sum, and CSV export.",
    category: "Utilities",
    href: "/fibonacci-generator",
    icon: "Sigma",
    status: "implemented",
    seoTitle: "Fibonacci Sequence Generator (BigInt Exact)",
    seoDescription:
      "Generate exact Fibonacci numbers F(0) through F(199) with golden ratio convergence check, cumulative sum, and CSV export. Free.",
    keywords: ["fibonacci generator", "fibonacci sequence calculator", "nth fibonacci number", "fibonacci list online", "golden ratio fibonacci"],
    seoH1: "Fibonacci Sequence Generator",
    seoH2s: H2("How to Generate Fibonacci Numbers"),
    introParagraph:
      "Generate clean, exact Fibonacci terms far beyond where ordinary spreadsheets round integers to floats after F(78). Enter any term count N between 1 and 200 to compute exact BigInt F(0) through F(N−1) instantly, read the cumulative sum of generated terms, inspect the convergence ratio F(n)/F(n−1) approaching the golden ratio φ ≈ 1.6180339887, and download the complete indexed table as CSV.",
    howTo: {
      name: "How to Generate Fibonacci Terms",
      description: "Compute exact BigInt Fibonacci sequences in three steps.",
      steps: [
        { name: "Enter term count", text: "Type N between 1 and 200 terms." },
        { name: "Inspect Nth term & sum", text: "Read F(N−1), cumulative sum, digit count, and golden ratio check." },
        { name: "Export CSV table", text: "Review all terms below or download as fibonacci-sequence.csv." },
      ],
    },
    faqs: [
      { question: "Where does standard 64-bit integer / float lose Fibonacci precision?", answer: "Above 2^53 (around F(79)), floating-point loses trailing digits—BigInt preserves every single digit cleanly." },
      { question: "Does the sequence start at F(0) = 0 or F(1) = 1?", answer: "F(0) = 0, F(1) = 1, F(2) = 1, F(3) = 2, and every term after sums the two before it." },
      { question: "Can I test primality of large Fibonacci terms?", answer: "Copy any number up to 25 digits into our [Prime Number Checker](/prime-number-checker)." },
      { question: "Need factorial or combinatorics instead?", answer: "Try [Factorial Calculator](/factorial-calculator) or [Permutation Calculator](/permutation-calculator)." },
    ],
    relatedTools: ["prime-number-checker", "factorial-calculator", "sum-calculator", "scientific-calculator"],
  },
  {
    id: "percent-error-calculator",
    name: "Percent Error Calculator",
    description: "Calculate experimental percentage error, absolute error, and relative deviation vs true value.",
    category: "Utilities",
    href: "/percent-error-calculator",
    icon: "AlertCircle",
    status: "implemented",
    seoTitle: "Percent Error Calculator (Science & Lab Free)",
    seoDescription:
      "Calculate percent error, signed percent error, absolute error and relative error between observed experimental and true theoretical values.",
    keywords: ["percent error calculator", "percentage error formula", "experimental error calculator", "absolute relative error", "lab percent error"],
    seoH1: "Percent Error Calculator",
    seoH2s: H2("How to Calculate Percent Error"),
    introParagraph:
      "Compare lab measurements, engineering tolerances, or forecast estimates directly against accepted true theoretical benchmarks. Enter your observed measured reading alongside the reference true value to calculate classic unsigned Percent Error = (|Observed − True| ÷ |True|) × 100, plus signed positive/negative percentage error showing directional bias, absolute error |O − T|, and dimensionless relative error.",
    howTo: {
      name: "How to Find Percent Error",
      description: "Compute absolute, relative, and percent error in three steps.",
      steps: [
        { name: "Enter observed value", text: "Type your experimental, predicted, or measured reading." },
        { name: "Enter true value", text: "Type the accepted theoretical or reference value (non-zero)." },
        { name: "Review metrics", text: "Inspect unsigned % error, signed direction, and absolute difference." },
      ],
    },
    faqs: [
      { question: "When should I use Percent Error vs Percentage Difference?", answer: "Use Percent Error when one value is an accepted ground truth; use Percentage Difference in our [Percentage Calculator](/percentage-calculator) when comparing two equal peers." },
      { question: "Why can't the true value be 0?", answer: "Dividing by zero is undefined; use absolute error |O − T| directly when true value equals 0." },
      { question: "Should I round final answers to significant digits?", answer: "Check lab rounding precision in our [Significant Figures Calculator](/significant-figures-calculator)." },
      { question: "Is any lab data saved?", answer: "No, all math happens purely client-side." },
    ],
    relatedTools: ["percentage-calculator", "significant-figures-calculator", "rounding-calculator", "average-calculator"],
  },
  {
    id: "sum-calculator",
    name: "Sum & Running Total Calculator",
    description: "Add any list of numbers cleanly with Kahan sum precision, positive/negative totals, and running sum CSV.",
    category: "Utilities",
    href: "/sum-calculator",
    icon: "Plus",
    status: "implemented",
    seoTitle: "Sum Calculator (Add Number Lists & Running Total)",
    seoDescription:
      "Add comma, space or newline lists of numbers with item count, average, positive vs negative sub-sums, and running-total CSV export.",
    keywords: ["sum calculator", "add list of numbers", "running total calculator", "cumulative sum calculator", "sigma summation list"],
    seoH1: "Sum & Running Total Calculator",
    seoH2s: H2("How to Sum a List of Numbers"),
    introParagraph:
      "Paste messy columns copied from invoices, CSV reports, Excel ranges, or chat notes separated by commas, spaces, tabs, or newlines and total them immediately without firing up a spreadsheet. Alongside the overall sum and item count, inspect arithmetic mean, minimum, maximum, separate sums of positive credits and negative debits, and a step-by-step running total table ready to download as CSV.",
    howTo: {
      name: "How to Sum a Column or List",
      description: "Total pasted numbers and inspect running sums in three steps.",
      steps: [
        { name: "Paste numbers", text: "Enter or paste values separated by commas, spaces, or line breaks." },
        { name: "Check summary metrics", text: "Read total sum, item count, mean, positive sum, and negative sum." },
        { name: "Export running total", text: "Download the cumulative running-total table as CSV if needed." },
      ],
    },
    faqs: [
      { question: "Does it accept negative values for expenses?", answer: "Yes, negative entries display separately in Negative sum alongside the net total." },
      { question: "Can I copy a single column straight out of Excel or Sheets?", answer: "Yes, newline-separated pastes parse cleanly right out of the clipboard." },
      { question: "Need median, mode, and standard deviation on this list too?", answer: "Paste your dataset into our [Average Calculator](/average-calculator) or [Statistics Calculator](/statistics-calculator)." },
      { question: "Is pasted financial data uploaded?", answer: "No. Summing runs purely inside your browser." },
    ],
    relatedTools: ["average-calculator", "statistics-calculator", "fibonacci-generator", "scientific-calculator"],
  },
  {
    id: "root-calculator",
    name: "Nth Root & Radical Simplifier Calculator",
    description: "Calculate square root, cube root, or any n-th root with exact simplified radical form (k√m).",
    category: "Utilities",
    href: "/root-calculator",
    icon: "Radical",
    status: "implemented",
    seoTitle: "Nth Root & Square Root Simplifier Calculator",
    seoDescription:
      "Calculate square, cube, and n-th roots in decimal form plus exact simplified radical form (like √72 = 6√2). Instant and free.",
    keywords: ["root calculator", "nth root calculator", "simplify radicals calculator", "square root simplifier", "cube root calculator"],
    seoH1: "Nth Root & Simplified Radical Calculator",
    seoH2s: H2("How to Compute Nth Roots"),
    introParagraph:
      "Evaluate square roots, cube roots, or any n-th root up to degree 100 in full floating-point precision—and for integer inputs, automatically extract perfect n-th powers to show the cleanest simplified radical form (such as √72 simplifying into 6√2 or ∛54 into 3∛2). You also see principal and opposite roots (±) for even degrees, outside coefficient, inner radicand, and the reciprocal 1 / root.",
    howTo: {
      name: "How to Calculate & Simplify Roots",
      description: "Find decimal and exact simplified radical roots in three steps.",
      steps: [
        { name: "Enter number", text: "Type any positive number (or negative number for odd roots)." },
        { name: "Set root degree n", text: "Use 2 for square root, 3 for cube root, or higher integers." },
        { name: "Read decimal & radical", text: "Inspect full decimal value alongside exact simplified k√m form." },
      ],
    },
    faqs: [
      { question: "How does radical simplification work?", answer: "The calculator factors out the largest integer k whose n-th power divides x evenly: e.g. 72 = 36 × 2 = 6² × 2 → 6√2." },
      { question: "Why are even roots of negative numbers blocked?", answer: "Real square or fourth roots cannot produce negatives; try an odd degree like cube root (n = 3) for negative real roots." },
      { question: "Need full exponents and logs too?", answer: "Use our [Scientific Calculator](/scientific-calculator) or [Logarithm Calculator](/logarithm-calculator)." },
      { question: "Solving right triangle hypotenuses with roots?", answer: "Try the [Pythagorean Theorem Calculator](/pythagorean-calculator)." },
    ],
    relatedTools: ["pythagorean-calculator", "logarithm-calculator", "scientific-calculator", "prime-number-checker"],
  },
  {
    id: "body-surface-area-calculator",
    name: "Body Surface Area (BSA) Calculator",
    description: "Calculate human Body Surface Area in m² across Mosteller, Du Bois, Haycock, Gehan & Boyd formulas.",
    category: "Utilities",
    href: "/body-surface-area-calculator",
    icon: "HeartPulse",
    status: "implemented",
    seoTitle: "BSA Calculator (Mosteller & Du Bois m²)",
    seoDescription:
      "Calculate Body Surface Area (BSA) in square metres using Mosteller, Du Bois, Haycock, Gehan & George, and Boyd equations in kg/cm or lb/in.",
    keywords: ["body surface area calculator", "bsa calculator", "mosteller formula bsa", "du bois bsa calculator", "medical bsa m2"],
    seoH1: "Body Surface Area (BSA) Calculator",
    seoH2s: H2("How to Calculate BSA"),
    introParagraph:
      "Clinical pharmacology, renal dosing references, and pediatric calculations frequently normalize body size using Body Surface Area (m²) rather than weight alone. Enter weight in kg or lb alongside height in cm or inches to compare all five established medical equations simultaneously: Mosteller (highlighted for clarity and widespread bedside adoption), classic Du Bois, pediatric-trusted Haycock, Gehan & George, and Boyd—plus reference BMI.",
    howTo: {
      name: "How to Compute Body Surface Area",
      description: "Compare medical BSA formulas in three steps.",
      steps: [
        { name: "Select weight & units", text: "Enter weight and pick kg or lb." },
        { name: "Select height & units", text: "Enter height and pick cm or inches." },
        { name: "Compare BSA results", text: "Review Mosteller, Du Bois, Haycock, Gehan & George, and Boyd m² values." },
      ],
    },
    faqs: [
      { question: "Which BSA formula is most commonly used?", answer: "Mosteller—√((height in cm × weight in kg) ÷ 3600)—is standard in most hospitals due to simplicity and agreement with Du Bois." },
      { question: "What is a typical adult BSA?", answer: "Roughly 1.6 to 1.9 m² (classically referenced around 1.73 m²)." },
      { question: "Is this tool a substitute for clinical prescribing?", answer: "No. Always verify dosing with a qualified physician or clinical pharmacist." },
      { question: "Looking for body fat or weight conversion?", answer: "Try our [BMI Calculator](/bmi-calculator) or [Weight Converter](/weight-converter)." },
    ],
    relatedTools: ["bmi-calculator", "calorie-calculator", "ideal-weight-calculator", "unit-converter"],
  },
  {
    id: "pregnancy-due-date-calculator",
    name: "Pregnancy Due Date Calculator",
    description: "Estimate due date, current gestational week, trimester, and scan milestones via LMP, conception, or IVF.",
    category: "Utilities",
    href: "/pregnancy-due-date-calculator",
    icon: "Baby",
    status: "implemented",
    seoTitle: "Pregnancy Due Date Calculator (LMP & IVF)",
    seoDescription:
      "Estimate your 40-week pregnancy due date, gestational week, trimester and scan milestones from LMP, conception date, or IVF transfer.",
    keywords: ["pregnancy due date calculator", "due date estimator lmp", "ivf due date calculator", "gestational age calculator", "pregnancy week calculator"],
    seoH1: "Pregnancy Due Date Calculator",
    seoH2s: H2("How to Estimate Your Due Date"),
    introParagraph:
      "Plan prenatal checkups and follow developmental milestones using Naegele's obstetric timeline adjusted for your actual menstrual cycle length or exact assisted conception date. Select from five starting methods—First day of last period (LMP, customizable 20–45 day cycle), Conception / ovulation date, IVF 3-day embryo transfer, IVF 5-day blastocyst transfer, or reverse timeline from an already given ultrasound due date—to see estimated delivery date, current weeks + days gestational age, trimester, days remaining, and a downloadable CSV milestone table.",
    howTo: {
      name: "How to Calculate Pregnancy Due Date",
      description: "Estimate gestational week and milestones in three steps.",
      steps: [
        { name: "Pick calculation method", text: "Choose LMP, conception date, IVF Day 3 / Day 5 transfer, or known due date." },
        { name: "Enter date & cycle", text: "Select your reference date and average cycle length if using LMP." },
        { name: "Review milestones", text: "See estimated due date, gestational weeks, trimester, and scan schedule." },
      ],
    },
    faqs: [
      { question: "How accurate is an LMP-based due date?", answer: "LMP assumes ovulation roughly 14 days before the next period; adjusting cycle length refines early estimates before a dating ultrasound." },
      { question: "How are IVF transfers calculated?", answer: "Day-3 transfers add 263 days and Day-5 blastocyst transfers add 261 days (equivalent to 280 − 17 or 280 − 19 from LMP)." },
      { question: "How many births happen on the exact due date?", answer: "Roughly 4%; most spontaneous births occur between 38 and 41 weeks." },
      { question: "Want to count days to any specific date?", answer: "Try [Days Until Calculator](/days-until-calculator)." },
    ],
    relatedTools: ["days-until-calculator", "age-calculator", "countdown-to-date", "body-surface-area-calculator"],
  },
  {
    id: "average-speed-calculator",
    name: "Speed, Distance & Time Calculator",
    description: "Solve average speed, distance, or travel time with running pace per km/mi and unit conversions.",
    category: "Utilities",
    href: "/average-speed-calculator",
    icon: "Gauge",
    status: "implemented",
    seoTitle: "Speed, Distance & Time Calculator (Pace & Unit)",
    seoDescription:
      "Calculate average speed, travel distance, or journey time across km/h, mph, m/s, knots, and running pace per km or mile. Free.",
    keywords: ["average speed calculator", "speed distance time calculator", "running pace calculator", "travel time calculator", "mph to kmh speed"],
    seoH1: "Speed, Distance & Time Calculator",
    seoH2s: H2("How to Calculate Speed, Distance or Time"),
    introParagraph:
      "Apply Distance = Speed × Time cleanly across road trips, flights, marine navigation, physics homework, and race pacing without manual unit conversions. Pick whether to Solve for Speed, Solve for Distance, or Solve for Time; mix km, miles, metres, or nautical miles with hours, minutes, and seconds; and view instant results alongside km/h, mph, m/s, knots, plus split running pace per km and per mile.",
    howTo: {
      name: "How to Solve Speed, Distance & Time",
      description: "Compute travel speed, distance, or ETA in three steps.",
      steps: [
        { name: "Select variable to solve", text: "Pick Solve for Speed, Solve for Distance, or Solve for Time." },
        { name: "Enter known inputs", text: "Fill distance, speed, or hh:mm:ss duration with preferred units." },
        { name: "Review pace & speeds", text: "Read converted km/h, mph, knots, and min/km or min/mile pace." },
      ],
    },
    faqs: [
      { question: "How do I calculate running pace from distance and time?", answer: "Use Solve for Speed with your distance (e.g. 5 km) and finish time—running pace in min/km and min/mi appears automatically." },
      { question: "How fast is 1 knot in km/h?", answer: "1 nautical mile per hour equals exactly 1.852 km/h (about 1.151 mph)." },
      { question: "Need general length or weight unit conversions?", answer: "Use our [Speed Converter](/speed-converter) or [Length Converter](/length-converter)." },
      { question: "Does it compute split durations without distances?", answer: "Use [Time Calculator](/time-calculator) for pure duration math." },
    ],
    relatedTools: ["unit-converter", "pace-calculator", "time-calculator", "download-time-calculator"],
  },
];

export const extraMathVariants: ToolVariant[] = [
  {
    slug: "combination-calculator",
    baseToolId: "permutation-calculator",
    label: "Combinations (nCr)",
    toolProps: { mode: "ncr" },
    definition: {
      name: "Combination Calculator (nCr)",
      description: "Compute exact unordered combinations C(n, r) with or without repetition using BigInt.",
      seoTitle: "Combination Calculator (nCr Exact BigInt)",
      seoDescription:
        "Calculate exact unordered combinations C(n, r) with or without repetition up to n = 500 using arbitrary-precision BigInt. Free.",
      keywords: ["combination calculator", "ncr calculator", "choose calculator", "binomial coefficient calculator", "unordered subsets ncr"],
      seoH1: "Combination Calculator (nCr)",
      introParagraph:
        "Find how many unique subsets of r items can be chosen from n distinct items when selection order does not matter—used for committee formation, lottery odds, statistical sampling, and binomial coefficients. Enter n and r up to 500 with or without replacement to get the exact arbitrary-precision BigInt result alongside ordered nPr comparisons.",
      howTo: {
        name: "How to Calculate Combinations C(n, r)",
        description: "Compute nCr subsets in three steps.",
        steps: [
          { name: "Enter n and r", text: "Input total pool size n and chosen subset size r." },
          { name: "Set repetition", text: "Pick Without replacement or With replacement." },
          { name: "Read C(n, r)", text: "Inspect exact BigInt subset count and scientific summary." },
        ],
      },
      faqs: [
        { question: "What is C(10, 3)?", answer: "(10 × 9 × 8) ÷ (3 × 2 × 1) = 120 unique unordered subsets." },
        { question: "Why is C(n, 0) equal to 1?", answer: "There is exactly one way to pick zero items (the empty subset)." },
        { question: "Need ordered arrangements instead?", answer: "Switch to Permutations or visit [Permutation Calculator](/permutation-calculator)." },
        { question: "Does precision overflow at large binomials?", answer: "No, BigInt prints every integer digit exactly." },
      ],
    },
  },
  {
    slug: "matrix-determinant",
    baseToolId: "matrix-calculator",
    label: "Determinant",
    toolProps: { mode: "det" },
    definition: {
      name: "Matrix Determinant Calculator",
      description: "Compute exact determinants det(A) for 2×2, 3×3, 4×4, and up to 10×10 square matrices.",
      seoTitle: "Matrix Determinant Calculator (2x2, 3x3, NxN)",
      seoDescription:
        "Calculate matrix determinants det(A) for 2x2, 3x3, 4x4 up to 10x10 square matrices instantly with Gaussian elimination. Free.",
      keywords: ["matrix determinant calculator", "det a calculator", "3x3 determinant calculator", "4x4 determinant", "find determinant online"],
      seoH1: "Matrix Determinant Calculator",
      introParagraph:
        "Compute exact scalar determinants det(A) of square matrices from 2×2 up to 10×10 directly in the browser using partial-pivoted Gaussian elimination. Paste rows separated by spaces or commas to verify invertibility (det ≠ 0), linear independence, and area/volume scaling factors without tedious cofactor expansions.",
      howTo: {
        name: "How to Find Matrix Determinant",
        description: "Evaluate det(A) in three steps.",
        steps: [
          { name: "Enter square matrix A", text: "Input equal row and column counts separated by spaces or commas." },
          { name: "Keep Determinant selected", text: "Determinant mode computes det(A) automatically as you edit." },
          { name: "Read det(A)", text: "Inspect exact determinant value—0 indicates a singular matrix." },
        ],
      },
      faqs: [
        { question: "Can a non-square matrix have a determinant?", answer: "No, determinants are defined strictly for n × n square matrices." },
        { question: "What does det(A) = 0 mean?", answer: "The rows or columns are linearly dependent, meaning A is singular and has no matrix inverse." },
        { question: "Want to find the matrix inverse right away?", answer: "Open [Matrix Inverse Calculator](/matrix-inverse)." },
        { question: "Solve equations with determinants?", answer: "Use our [Linear Equation Solver](/linear-equation-solver)." },
      ],
    },
  },
  {
    slug: "matrix-transpose",
    baseToolId: "matrix-calculator",
    label: "Transpose",
    toolProps: { mode: "transpose" },
    definition: {
      name: "Matrix Transpose Calculator (Aᵀ)",
      description: "Flip rows into columns to compute matrix transpose Aᵀ for any m×n matrix up to 10×10.",
      seoTitle: "Matrix Transpose Calculator (Rows to Columns)",
      seoDescription:
        "Transpose any rectangular or square matrix Aᵀ instantly online, flipping rows and columns with tab-delimited clipboard copy. Free.",
      keywords: ["matrix transpose calculator", "transpose matrix online", "a transpose calculator", "flip matrix rows columns", "matrix math"],
      seoH1: "Matrix Transpose Calculator (Aᵀ)",
      introParagraph:
        "Swap every row and column index cleanly ((Aᵀ)ᵢⱼ = Aⱼᵢ) for rectangular or square matrices up to 10×10. Paste whitespace- or comma-separated values into Matrix A, review the transposed m × n → n × m grid immediately, and copy tab-separated rows ready to paste back into Excel, Python, or linear algebra assignments.",
      howTo: {
        name: "How to Transpose a Matrix",
        description: "Flip matrix dimensions in three steps.",
        steps: [
          { name: "Paste Matrix A", text: "Enter rows one per line separated by spaces or commas." },
          { name: "Read Aᵀ output", text: "Transpose updates immediately on the right." },
          { name: "Copy tab-formatted output", text: "Click Copy result to paste directly into code or spreadsheets." },
        ],
      },
      faqs: [
        { question: "What happens to a 2×3 matrix when transposed?", answer: "It becomes a 3×2 matrix where column 1 becomes row 1." },
        { question: "Are non-square matrices supported?", answer: "Yes, any dimensions up to 10 rows × 10 columns transpose cleanly." },
        { question: "Need matrix multiplication or inverse too?", answer: "Switch operations in the [Matrix Calculator](/matrix-calculator)." },
        { question: "Is data sent online?", answer: "No, calculations happen in-browser." },
      ],
    },
  },
  {
    slug: "matrix-inverse",
    baseToolId: "matrix-calculator",
    label: "Inverse (A⁻¹)",
    toolProps: { mode: "inverse" },
    definition: {
      name: "Matrix Inverse Calculator (A⁻¹)",
      description: "Compute matrix inverse A⁻¹ and determinant check via Gauss-Jordan elimination up to 10×10.",
      seoTitle: "Matrix Inverse Calculator (2x2, 3x3, NxN)",
      seoDescription:
        "Invert invertible 2x2, 3x3 up to 10x10 square matrices using Gauss-Jordan elimination and inspect det(A) in real time. Free.",
      keywords: ["matrix inverse calculator", "invert matrix online", "a^-1 calculator", "3x3 inverse matrix", "gauss jordan inverse"],
      seoH1: "Matrix Inverse Calculator (A⁻¹)",
      introParagraph:
        "Compute A⁻¹ satisfying A × A⁻¹ = I for any non-singular square matrix up to 10×10 directly in the browser using Gauss-Jordan row reduction with partial pivoting. Paste rows cleanly separated by spaces or commas; singular matrices with determinant 0 are detected and explained automatically while valid inverses display cleanly with tab-delimited copy support.",
      howTo: {
        name: "How to Find a Matrix Inverse",
        description: "Compute A⁻¹ with Gauss-Jordan elimination in three steps.",
        steps: [
          { name: "Enter square Matrix A", text: "Type rows with equal counts per row." },
          { name: "Verify invertibility", text: "Confirm determinant det(A) is non-zero." },
          { name: "Copy A⁻¹", text: "Inspect the inverted grid or copy values for spreadsheets/scripts." },
        ],
      },
      faqs: [
        { question: "Which matrices have no inverse?", answer: "Non-square matrices and square matrices whose determinant equals 0 (singular) cannot be inverted." },
        { question: "How can I check my inverse quickly?", answer: "Multiply A × A⁻¹ in A × B mode—the result equals the identity matrix." },
        { question: "Solving Ax = b equations directly?", answer: "Use our [Linear Equation Solver](/linear-equation-solver)." },
        { question: "Is computation fast?", answer: "Yes, Gauss-Jordan reduction executes instantaneously on 10×10 grids." },
      ],
    },
  },
  {
    slug: "square-calculator",
    baseToolId: "rectangle-calculator",
    label: "Square",
    toolProps: { mode: "square" },
    definition: {
      name: "Square Area & Diagonal Calculator",
      description: "Calculate square area (a²), perimeter (4a), and diagonal (a√2) from any single side length.",
      seoTitle: "Square Calculator: Area, Perimeter, Diagonal",
      seoDescription:
        "Calculate the area, perimeter, and exact diagonal a√2 of a square from its side length instantaneously. Free, browser-based.",
      keywords: ["square calculator", "area of square calculator", "perimeter of square", "diagonal of square", "side squared"],
      seoH1: "Square Area, Perimeter & Diagonal Calculator",
      introParagraph:
        "Enter one side length of a square to read Area (a²), Perimeter (4a), and Diagonal (a × √2) simultaneously without writing separate multiplications. Switch seamlessly to Rectangle mode anytime if adjacent sides differ, or download/convert units when working across metric and imperial plans.",
      howTo: {
        name: "How to Calculate Square Metrics",
        description: "Compute area, perimeter, and diagonal from side length in three steps.",
        steps: [
          { name: "Enter side length", text: "Type any positive side dimension a." },
          { name: "Read area & perimeter", text: "See a² area and 4a perimeter updated live." },
          { name: "Check diagonal", text: "Inspect exact diagonal length a√2." },
        ],
      },
      faqs: [
        { question: "How is a square's diagonal computed?", answer: "Diagonal d = side × √2 (~1.4142 × side)." },
        { question: "Need unequal width and height?", answer: "Flip back to [Rectangle Calculator](/rectangle-calculator)." },
        { question: "Need 3D cube volume from side a?", answer: "Use the [Volume Calculator](/volume-calculator) with Cube selected." },
        { question: "Does any measurement unit work?", answer: "Yes—outputs inherit your chosen unit squared for area." },
      ],
    },
  },
  {
    slug: "surface-area-calculator",
    baseToolId: "volume-calculator",
    label: "Surface Area",
    toolProps: { mode: "surface" },
    definition: {
      name: "3D Surface Area Calculator",
      description: "Calculate total and lateral surface area for cubes, boxes, spheres, cylinders, cones, pyramids.",
      seoTitle: "Surface Area Calculator: Cube, Cylinder, Cone",
      seoDescription:
        "Calculate total and lateral surface area (plus volume) for cubes, rectangular boxes, spheres, cylinders, cones, and square pyramids.",
      keywords: ["surface area calculator", "total surface area cylinder", "surface area of sphere", "lateral surface area cone", "3d area calculator"],
      seoH1: "3D Surface Area Calculator",
      introParagraph:
        "Estimate paint, fabric, foil, packaging cardboard, or sheet-metal coverage cleanly across six fundamental 3D shapes. Pick Cube, Rectangular prism, Sphere, Cylinder, Cone, or Square pyramid with Surface Area prioritized as the headline result, alongside lateral surface area (side area excluding bases), full volume, and the exact geometric formula.",
      howTo: {
        name: "How to Calculate Surface Area",
        description: "Measure outer surface coverage across 3D shapes in three steps.",
        steps: [
          { name: "Choose solid", text: "Pick sphere, cylinder, cone, cube, box, or square pyramid." },
          { name: "Enter dimensions", text: "Fill radius, side, height, or depth measurements." },
          { name: "Read surface areas", text: "View total surface area, lateral area, and cubic volume together." },
        ],
      },
      faqs: [
        { question: "What is lateral vs total surface area?", answer: "Lateral area covers curved walls/sides only (such as a soup-can label); total area adds the circular or flat caps too." },
        { question: "Need volume prioritized first?", answer: "Use our [Volume Calculator](/volume-calculator) preset." },
        { question: "What units come out?", answer: "If inputs are cm, surface area is cm² and volume is cm³." },
        { question: "Need 2D flat areas instead?", answer: "Use [Circle Calculator](/circle-calculator) or [Rectangle Calculator](/rectangle-calculator)." },
      ],
    },
  },
  {
    slug: "prime-number-generator",
    baseToolId: "prime-number-checker",
    label: "Generate Primes",
    toolProps: { mode: "sieve" },
    definition: {
      name: "Prime Number Generator (Range Sieve)",
      description: "Generate every prime number between start and end integers up to 1,000,000 and export CSV.",
      seoTitle: "Prime Number Generator (List Primes in Range)",
      seoDescription:
        "Generate all prime numbers between any two integers up to 1,000,000 using the Sieve of Eratosthenes and download as CSV. Free.",
      keywords: ["prime number generator", "list of prime numbers", "primes between two numbers", "sieve of eratosthenes online", "generate prime numbers"],
      seoH1: "Prime Number Generator (Sieve of Eratosthenes)",
      introParagraph:
        "Create a complete, verified list of prime numbers inside any numeric window—such as primes from 1 to 100, 1 to 1,000, or custom cryptographic ranges up to 100,000 values wide—using an optimized Sieve of Eratosthenes running cleanly in browser memory. Inspect total prime count, first and last primes in range, density percentage, and download the numbered list directly as CSV.",
      howTo: {
        name: "How to Generate Primes in a Range",
        description: "Find all primes between two numbers in three steps.",
        steps: [
          { name: "Enter From & To", text: "Set start and end whole numbers (up to 1,000,000)." },
          { name: "Inspect generated primes", text: "See total prime count, list preview, and percentage density." },
          { name: "Export CSV", text: "Download the generated primes table directly as prime-numbers.csv." },
        ],
      },
      faqs: [
        { question: "How many primes sit between 1 and 100?", answer: "Exactly 25 primes: 2, 3, 5, 7, 11, …, 97." },
        { question: "Is 1 included as a prime?", answer: "No. Primes must have two distinct divisors; 1 only has itself." },
        { question: "Need to check one massive 25-digit number instead?", answer: "Switch to Check & factorize or open [Prime Number Checker](/prime-number-checker)." },
        { question: "Why cap span at 100,000?", answer: "Keeping ranges within 100,000 prevents browser UI stalls while displaying huge tables instantaneously." },
      ],
    },
  },
  {
    slug: "prime-factorization",
    baseToolId: "prime-number-checker",
    label: "Factorization",
    toolProps: { mode: "check" },
    definition: {
      name: "Prime Factorization Calculator",
      description: "Break any whole number up to 25 digits into its unique prime factors, exponents, and divisor list.",
      seoTitle: "Prime Factorization Calculator (Exponents)",
      seoDescription:
        "Factorize any whole number up to 10^24 into prime powers with exponents, full divisor list, divisor count and sum. Free.",
      keywords: ["prime factorization calculator", "factor tree calculator", "prime factors of a number", "find prime factors", "divisor factorization"],
      seoH1: "Prime Factorization Calculator",
      introParagraph:
        "Decompose any composite integer up to 25 digits cleanly into its Fundamental Theorem of Arithmetic prime powers (e.g. 360 = 2³ × 3² × 5) using trial division combined with Pollard's rho factorization. Alongside exponential prime form, see every positive divisor listed explicitly for standard numbers, total divisor count, divisor sum, and adjacent primes.",
      howTo: {
        name: "How to Find Prime Factorization",
        description: "Split an integer into prime powers in three steps.",
        steps: [
          { name: "Enter integer", text: "Type any whole number ≥ 2 (up to 25 digits)." },
          { name: "Read prime factorization", text: "See exponential factor string such as 7 × 11 × 13." },
          { name: "Inspect divisors", text: "View divisor count, divisor sum, and full divisor list." },
        ],
      },
      faqs: [
        { question: "Can every integer above 1 be factorized uniquely?", answer: "Yes—by the Fundamental Theorem of Arithmetic, order ignored." },
        { question: "How are huge 20-digit composite numbers split quickly?", answer: "Deterministic Miller–Rabin proves primality first, then Pollard's rho isolates large prime factors." },
        { question: "Need Greatest Common Divisor across multiple numbers?", answer: "Try our [GCD and LCM Calculator](/gcd-lcm-calculator)." },
        { question: "Want to list all divisors without prime exponents?", answer: "Look at the All factors (divisors) line, or visit [Factor Calculator](/factor-calculator)." },
      ],
    },
  },
  {
    slug: "factor-calculator",
    baseToolId: "prime-number-checker",
    label: "All Factors",
    toolProps: { mode: "check" },
    definition: {
      name: "Factor & Divisor Calculator",
      description: "List every positive factor (divisor) of a number along with divisor count, sum, and prime factors.",
      seoTitle: "Factor Calculator (Find All Divisors Online)",
      seoDescription:
        "Find every positive factor and divisor of a whole number instantaneously alongside divisor count, sum, and prime factorization. Free.",
      keywords: ["factor calculator", "find factors of a number", "divisor calculator", "list all factors", "positive divisors calculator"],
      seoH1: "Factor & Divisor Calculator",
      introParagraph:
        "Find every whole number that divides cleanly into your target integer with zero remainder—from classroom homework checks like factors of 36 or 72 to verifying factor pairs and divisor sums. Enter any whole number to list all divisors in ascending order alongside prime power factorization, total divisor count, sum of divisors, and nearest primes.",
      howTo: {
        name: "How to Find All Factors of a Number",
        description: "List every divisor of an integer in three steps.",
        steps: [
          { name: "Type integer", text: "Enter any positive whole number into Number." },
          { name: "Read All factors", text: "Inspect the sorted comma-separated list of positive divisors." },
          { name: "Check divisor sum & primes", text: "Verify total divisor count and prime power breakdown." },
        ],
      },
      faqs: [
        { question: "What are all the factors of 72?", answer: "1, 2, 3, 4, 6, 8, 9, 12, 18, 24, 36, and 72 (12 total divisors)." },
        { question: "How does Prime Factorization differ from All Factors?", answer: "Prime factorization uses only primes multiplied together (2³ × 3²); All Factors lists every divisor including composite products like 6 and 12." },
        { question: "Need common factors across two numbers?", answer: "Use our [GCD Calculator](/gcd-calculator)." },
        { question: "Does it run locally?", answer: "Yes, everything calculates strictly inside your browser." },
      ],
    },
  },
  {
    slug: "percentage-increase-calculator",
    baseToolId: "percentage-calculator",
    label: "% Increase",
    toolProps: { mode: "adjust", dir: "up" },
    definition: {
      name: "Percentage Increase Calculator",
      description: "Add any percentage to a number cleanly and see the increment amount and multiplier factor.",
      seoTitle: "Percentage Increase Calculator Online Free",
      seoDescription:
        "Increase any price, salary, or metric by a percentage cleanly, showing added value, new total, and exact multiplier formula. Free.",
      keywords: ["percentage increase calculator", "add percent to number", "increase by percentage", "price hike calculator", "salary hike calculator"],
      seoH1: "Percentage Increase Calculator",
      introParagraph:
        "Apply markups, salary raises, inflation bumps, or tax surcharges quickly without manual decimal errors. Enter your starting number and desired percentage increase to inspect the final increased result, the exact amount added, and the decimal multiplier (1 + p ÷ 100), along with a reminder on dividing—not subtracting—when reversing percentage increases.",
      howTo: {
        name: "How to Increase a Number by %",
        description: "Add a percentage cleanly in three steps.",
        steps: [
          { name: "Enter base number", text: "Type your initial price, salary, or quantity." },
          { name: "Enter percentage", text: "Type the % boost while Direction stays on Increase." },
          { name: "Read increased total", text: "View final total, added amount, and exact formula." },
        ],
      },
      faqs: [
        { question: "How do I add 18% to 1,500?", answer: "Multiply 1,500 × 1.18 = 1,770 (an increment of +270)." },
        { question: "Can I calculate % growth between two existing numbers instead?", answer: "Switch tabs to % change or open [Percentage Change Calculator](/percentage-change-calculator)." },
        { question: "Want to subtract a discount percentage instead?", answer: "Flip Direction to Decrease or visit [Percentage Decrease Calculator](/percentage-decrease-calculator)." },
        { question: "Calculating tax bills specifically?", answer: "Try our [GST Calculator](/gst-calculator) for slab splits." },
      ],
    },
  },
  {
    slug: "percentage-decrease-calculator",
    baseToolId: "percentage-calculator",
    label: "% Decrease",
    toolProps: { mode: "adjust", dir: "down" },
    definition: {
      name: "Percentage Decrease Calculator",
      description: "Subtract a percentage discount or drop from any value and view savings and multiplier.",
      seoTitle: "Percentage Decrease Calculator (Subtract %)",
      seoDescription:
        "Decrease any price or quantity by a percentage, displaying exact savings subtracted, final value, and multiplier formula. Free.",
      keywords: ["percentage decrease calculator", "subtract percent from number", "decrease by percentage", "discount amount calculator", "reduction calculator"],
      seoH1: "Percentage Decrease Calculator",
      introParagraph:
        "Work out sale markdowns, budget cuts, weight reductions, or efficiency drops accurately in one glance. Enter your initial value and the percentage to subtract—starting with Direction pre-set to Decrease—to calculate the new lower number, exact amount deducted, multiplier (1 − p ÷ 100), and clear step-by-step arithmetic.",
      howTo: {
        name: "How to Decrease a Number by %",
        description: "Subtract any percentage cleanly in three steps.",
        steps: [
          { name: "Enter original number", text: "Type the initial price or starting quantity." },
          { name: "Enter reduction %", text: "Type the percentage to deduct with Decrease active." },
          { name: "Read final value", text: "Inspect final total and exact amount removed." },
        ],
      },
      faqs: [
        { question: "How do I subtract 20% from 250?", answer: "250 × (1 − 0.20) = 250 × 0.80 = 200 (deducting 50)." },
        { question: "Want stacked coupons like 20% then 10%?", answer: "Use our dedicated [Discount Calculator](/discount-calculator)." },
        { question: "Can I add a percentage boost instead?", answer: "Flip Direction to Increase or open [Percentage Increase Calculator](/percentage-increase-calculator)." },
        { question: "Does it compute inverse pre-discount original prices?", answer: "Yes, switch tabs to X is P% of what." },
      ],
    },
  },
  {
    slug: "percentage-difference-calculator",
    baseToolId: "percentage-calculator",
    label: "% Difference",
    toolProps: { mode: "diff" },
    definition: {
      name: "Percentage Difference Calculator",
      description: "Compare two peer values symmetrically using |A − B| ÷ average × 100.",
      seoTitle: "Percentage Difference Calculator Online Free",
      seoDescription:
        "Calculate symmetric percentage difference between two numbers |A − B| ÷ ((A + B)/2) × 100 alongside directional % change. Free.",
      keywords: ["percentage difference calculator", "percent difference formula", "compare two numbers percent", "symmetric percentage difference"],
      seoH1: "Percentage Difference Calculator",
      introParagraph:
        "Whenever you compare two quotes, prices, experimental runs, or measurements where neither value is strictly 'old' or 'new', standard percentage change flips depending on order—whereas symmetric Percentage Difference uses their average as a neutral baseline: |A − B| ÷ ((A + B) ÷ 2) × 100. Enter Values A and B to read symmetric percentage difference right beside absolute delta and directional A→B and B→A changes.",
      howTo: {
        name: "How to Calculate Percentage Difference",
        description: "Compare two values symmetrically in three steps.",
        steps: [
          { name: "Enter First value A", text: "Type the first price or measurement." },
          { name: "Enter Second value B", text: "Type the second value to compare against." },
          { name: "Read % difference", text: "Inspect symmetric percentage difference alongside both directional changes." },
        ],
      },
      faqs: [
        { question: "What is the percent difference between 120 and 150?", answer: "|120 − 150| ÷ 135 × 100 = 30 ÷ 135 × 100 = 22.222% regardless of input order." },
        { question: "When should I use % change instead?", answer: "Use [Percentage Change Calculator](/percentage-change-calculator) whenever one value happened earlier in time." },
        { question: "When should I use experimental % error?", answer: "Use [Percent Error Calculator](/percent-error-calculator) when one value is a known theoretical truth." },
        { question: "Does order of A and B change the answer?", answer: "No, percentage difference is strictly symmetric." },
      ],
    },
  },
  {
    slug: "fraction-simplifier",
    baseToolId: "fraction-calculator",
    label: "Simplify Fraction",
    toolProps: { mode: "simplify" },
    definition: {
      name: "Fraction Simplifier (Lowest Terms)",
      description: "Reduce fractions and mixed numbers to lowest terms automatically and show decimal and percentage.",
      seoTitle: "Fraction Simplifier: Reduce Fractions Online",
      seoDescription:
        "Simplify any proper, improper, or mixed fraction to lowest terms instantaneously with decimal, repeating decimal, and % forms. Free.",
      keywords: ["fraction simplifier", "simplify fractions calculator", "reduce fraction to lowest terms", "fraction reducer online"],
      seoH1: "Fraction Simplifier Calculator",
      introParagraph:
        "Reduce large numerators and denominators (like 42/56 or 144/216) cleanly to simplest integer terms by dividing out their exact Greatest Common Divisor. Type fractions, mixed numbers like 2 4/8, or decimals to view the irreducible ratio, mixed form, percentage equivalent, reciprocal, and exact repeating decimal representation immediately inside your browser.",
      howTo: {
        name: "How to Simplify a Fraction",
        description: "Reduce fractions to lowest terms in three steps.",
        steps: [
          { name: "Enter fraction", text: "Type a fraction like 42/56 or mixed number like 1 6/8." },
          { name: "Read lowest terms", text: "See the reduced numerator and denominator automatically." },
          { name: "Inspect decimal & %", text: "View exact repeating decimal and percentage equivalents alongside." },
        ],
      },
      faqs: [
        { question: "How do you simplify 42/56 by hand?", answer: "Both divide by their GCD 14: 42 ÷ 14 = 3 and 56 ÷ 14 = 4, leaving 3/4." },
        { question: "Does it simplify improper fractions into mixed numbers?", answer: "Yes, improper reduced fractions display their whole-number mixed equivalent too." },
        { question: "Need to see Euclidean GCD division steps?", answer: "Check the working in our [GCD Calculator](/gcd-calculator)." },
        { question: "Can I add or multiply fractions too?", answer: "Switch to the Add / subtract / multiply / divide tab or open [Fraction Calculator](/fraction-calculator)." },
      ],
    },
  },
  {
    slug: "decimal-to-fraction",
    baseToolId: "fraction-calculator",
    label: "Decimal → Fraction",
    toolProps: { mode: "approx" },
    definition: {
      name: "Decimal to Fraction Converter",
      description: "Convert terminating decimals, repeating decimals, or constants like 3.14159 into exact/closest fractions.",
      seoTitle: "Decimal to Fraction Converter (Exact & Closest)",
      seoDescription:
        "Convert terminating or repeating decimals and constants like π to reduced or best-rational fractions with customizable denominator.",
      keywords: ["decimal to fraction converter", "convert decimal to fraction", "0.375 as a fraction", "repeating decimal to fraction", "continued fraction"],
      seoH1: "Decimal to Fraction Converter",
      introParagraph:
        "Turn decimals cleanly into exact simplified fractions or closest practical inch/millimetre fractions for shop drawings. In Decimal to fraction mode, continued fractions solve the closest rational approximation within any maximum denominator limit (turning 3.14159265 neatly into 355/113 with error display)—or switch to Simplify to convert exact terminating and repeating decimals such as 0.1(6) = 1/6.",
      howTo: {
        name: "How to Convert Decimals to Fractions",
        description: "Find exact or closest fractions in three steps.",
        steps: [
          { name: "Enter decimal", text: "Type any decimal like 0.375, 0.4545, or 3.14159265." },
          { name: "Set denominator cap", text: "Adjust Largest denominator (e.g. 16 or 64 for shop fractions, 1000 for high precision)." },
          { name: "Read reduced fraction", text: "View fraction, mixed number, and approximation error." },
        ],
      },
      faqs: [
        { question: "What is 0.375 as a reduced fraction?", answer: "375/1000 divides by 125 down to 3/8." },
        { question: "How do I find inch rulers like nearest 16th?", answer: "Set Largest denominator to 16 or 32." },
        { question: "Can I convert repeating decimals like 0.333...?", answer: "Use Simplify / to decimal tab and type 0.(3) to get exact 1/3." },
        { question: "Want to convert fractions back to decimals?", answer: "Try [Fraction to Decimal Converter](/fraction-to-decimal)." },
      ],
    },
  },
  {
    slug: "fraction-to-decimal",
    baseToolId: "fraction-calculator",
    label: "Fraction → Decimal",
    toolProps: { mode: "simplify" },
    definition: {
      name: "Fraction to Decimal Converter",
      description: "Convert any fraction or mixed number to exact terminating or repeating decimals and percentage.",
      seoTitle: "Fraction to Decimal Converter (Exact Repeating)",
      seoDescription:
        "Convert proper fractions, improper fractions, and mixed numbers into decimals, exact repeating decimal notation, and percentages.",
      keywords: ["fraction to decimal converter", "convert fraction to decimal", "fraction to percent", "repeating decimal calculator", "3/8 as decimal"],
      seoH1: "Fraction to Decimal Converter",
      introParagraph:
        "Convert fractions and mixed numbers into crisp decimal expansions, percentages, and exact simplified fractions simultaneously. Unlike standard calculators that cut off 1/7 or 2/3 silently, exact rational expansion detects repeating cycles and encloses repeating digits clearly in parentheses—such as 1/7 = 0.(142857)—right alongside rounded floating-point and percent forms.",
      howTo: {
        name: "How to Convert Fractions to Decimals",
        description: "Turn fractions into exact decimals and percentages in three steps.",
        steps: [
          { name: "Enter fraction", text: "Type simple fractions like 5/8 or mixed numbers like 2 3/4." },
          { name: "Read exact expansion", text: "Inspect terminating decimals or bracketed repeating cycles." },
          { name: "Check percent & lowest terms", text: "Copy the decimal, percentage, or simplified fraction." },
        ],
      },
      faqs: [
        { question: "What does 0.(142857) notation mean?", answer: "Parentheses mark the infinite repeating cycle 0.142857142857…" },
        { question: "How do I convert 3/8 to a decimal?", answer: "Divide numerator by denominator: 3 ÷ 8 = 0.375 (37.5%)." },
        { question: "Need decimals converted back to fractions?", answer: "Use [Decimal to Fraction Converter](/decimal-to-fraction)." },
        { question: "Are large numerators handled cleanly?", answer: "Yes, arbitrary-precision BigInt division computes exact decimal periods." },
      ],
    },
  },
  {
    slug: "ratio-simplifier",
    baseToolId: "ratio-calculator",
    label: "Simplify Ratio",
    toolProps: { mode: "simplify" },
    definition: {
      name: "Ratio Simplifier Calculator",
      description: "Simplify 2-part and multi-part ratios (e.g. 1920:1080 or 1.5:2.25:3) to lowest whole numbers.",
      seoTitle: "Ratio Simplifier Calculator (Simplify Ratios)",
      seoDescription:
        "Simplify two-part and multi-part ratios—even with decimals—down to lowest whole integers with 1:n unit form and share percentages.",
      keywords: ["ratio simplifier", "simplify ratio calculator", "reduce ratio online", "16 9 ratio simplifier", "simplify 3 part ratio"],
      seoH1: "Ratio Simplifier Calculator",
      introParagraph:
        "Reduce screen resolutions like 1920:1080 (to 16:9), recipe mixtures, gear ratios, or decimal blends like 1.5:2.25:3 cleanly down to smallest whole-number terms. Enter any ratio using colons in Simplify mode to see reduced whole numbers, 1 : n and n : 1 unit forms, percentage shares of each part, and breakdown ratios immediately.",
      howTo: {
        name: "How to Simplify a Ratio",
        description: "Reduce two or more ratio parts in three steps.",
        steps: [
          { name: "Enter ratio", text: "Type numbers separated by colons such as 1920:1080 or 12:18:24." },
          { name: "Read simplest form", text: "Inspect smallest whole-number equivalent instantly." },
          { name: "View unit forms & %", text: "Compare 1:n, n:1, and percentage shares below." },
        ],
      },
      faqs: [
        { question: "Can I simplify decimal ratios like 1.5:2.5?", answer: "Yes—decimals scale automatically up to integers (15:25 → 3:5)." },
        { question: "Can I solve A:B = C:? or split a budget in a ratio?", answer: "Use tabs in [Ratio Calculator](/ratio-calculator) to solve proportions or divide totals." },
        { question: "How does it find the divisor for all parts?", answer: "It divides every scaled part by their exact multi-term Greatest Common Divisor." },
        { question: "Are aspect ratios supported?", answer: "Yes, enter display widths like 2560:1440 to reduce to 16:9." },
      ],
    },
  },
  {
    slug: "gcd-calculator",
    baseToolId: "gcd-lcm-calculator",
    label: "GCD / HCF",
    toolProps: {},
    definition: {
      name: "GCD / HCF Calculator (Greatest Common Divisor)",
      description: "Calculate the Greatest Common Divisor (HCF/GCF) of two or more integers with Euclid's steps.",
      seoTitle: "GCD / HCF Calculator with Euclid Steps",
      seoDescription:
        "Compute the Greatest Common Divisor (GCD / HCF / GCF) for two or more whole numbers up to 30 digits with Euclid's algorithm steps.",
      keywords: ["gcd calculator", "hcf calculator", "gcf calculator", "greatest common divisor", "highest common factor steps"],
      seoH1: "GCD / HCF Calculator",
      introParagraph:
        "Compute the largest positive integer dividing two or more whole numbers without remainder using exact 30-digit BigInt arithmetic. Type comma- or space-separated integers to view GCD (also known as HCF or GCF), coprime check, prime factorizations, accompanying LCM, and every division remainder row of Euclid's algorithm ready for CSV export.",
      howTo: {
        name: "How to Find the GCD / HCF",
        description: "Compute Greatest Common Divisor with steps in three steps.",
        steps: [
          { name: "Enter integers", text: "Type two or more whole numbers separated by commas or spaces." },
          { name: "Read GCD / HCF", text: "View the Greatest Common Divisor at the top alongside coprime check." },
          { name: "Trace Euclid steps", text: "Inspect step-by-step remainders in the downloadable table." },
        ],
      },
      faqs: [
        { question: "Are GCD, HCF, and GCF identical?", answer: "Yes—Greatest Common Divisor, Highest Common Factor, and Greatest Common Factor mean the exact same number." },
        { question: "How does Euclid's algorithm work?", answer: "Repeatedly divide the larger integer by the smaller and replace with remainder until remainder reaches 0." },
        { question: "Need LCM highlighted too?", answer: "Visit [LCM Calculator](/lcm-calculator) or [GCD and LCM Calculator](/gcd-lcm-calculator)." },
        { question: "How big can inputs be?", answer: "Up to 50 whole numbers of up to 30 digits each using exact BigInt." },
      ],
    },
  },
  {
    slug: "lcm-calculator",
    baseToolId: "gcd-lcm-calculator",
    label: "LCM",
    toolProps: {},
    definition: {
      name: "LCM Calculator (Least Common Multiple)",
      description: "Find the Least Common Multiple of two or more integers using exact BigInt GCD reduction and steps.",
      seoTitle: "LCM Calculator: Least Common Multiple Online",
      seoDescription:
        "Calculate the Least Common Multiple (LCM) for two or more numbers up to 30 digits with GCD check, prime factors, and Euclid steps.",
      keywords: ["lcm calculator", "least common multiple calculator", "lowest common multiple", "find lcm of 3 numbers", "common denominator calculator"],
      seoH1: "LCM Calculator (Least Common Multiple)",
      introParagraph:
        "Find the smallest positive multiple shared evenly by two or more integers—essential for lining up repeating maintenance intervals, matching gear rotations, and building lowest common denominators for fractions. Enter 2 to 50 numbers to compute exact BigInt LCM = |a × b| ÷ GCD(a, b) with accompanying GCD, prime factorizations, and Euclid's steps.",
      howTo: {
        name: "How to Find the LCM",
        description: "Calculate Least Common Multiple across numbers in three steps.",
        steps: [
          { name: "Enter whole numbers", text: "Type two or more comma- or space-separated integers." },
          { name: "Read LCM result", text: "See the Least Common Multiple right below the primary GCD banner." },
          { name: "Inspect factorizations", text: "Check each number's prime factors and Euclid steps below." },
        ],
      },
      faqs: [
        { question: "How do you compute LCM for 3 or more numbers?", answer: "Chain pairwise iteratively: LCM(a, b, c) = LCM(LCM(a, b), c)." },
        { question: "Why does LCM equal a × b when numbers are coprime?", answer: "When GCD(a, b) = 1, the only shared factor is 1 so no division shrinks the product." },
        { question: "Want GCD/HCF details?", answer: "Check [GCD / HCF Calculator](/gcd-calculator)." },
        { question: "Adding fractions with unlike denominators?", answer: "Try our [Fraction Calculator](/fraction-calculator)." },
      ],
    },
  },
  {
    slug: "median-calculator",
    baseToolId: "average-calculator",
    label: "Median",
    toolProps: {},
    definition: {
      name: "Median Calculator",
      description: "Find the exact sorted middle value (median) of any list of numbers alongside mean, mode, and range.",
      seoTitle: "Median Calculator (Middle Value of Data Set)",
      seoDescription:
        "Paste comma, space, or spreadsheet lists to compute exact sorted median, mean, mode, range, and standard deviation instantaneously.",
      keywords: ["median calculator", "find median of numbers", "middle number calculator", "sorted median calculator"],
      seoH1: "Median Calculator",
      introParagraph:
        "Compute the exact statistical middle value (median) of any dataset—robust against extreme income, housing, or timing outliers that distort ordinary arithmetic means. Paste comma-, space-, or newline-separated values directly out of Excel or Google Sheets to view the sorted list, middle median (averaging the central pair cleanly for even counts), plus mean, mode, range, and standard deviation in one clear view.",
      howTo: {
        name: "How to Find the Median",
        description: "Sort a dataset and find its central value in three steps.",
        steps: [
          { name: "Paste numbers", text: "Type or paste comma-, space-, or line-separated numbers." },
          { name: "Check Sorted preview", text: "Inspect the sorted ordering automatically arranged beneath." },
          { name: "Read Median", text: "View Median beside Mean, Mode, and Range on the right." },
        ],
      },
      faqs: [
        { question: "How is median computed for an even count of numbers?", answer: "Sort the list ascending and average the two central values." },
        { question: "Why prefer median over average for skewed data?", answer: "One outlier barely moves the middle median, whereas mean pulls sharply toward extremes." },
        { question: "Need quartiles Q1/Q3 and box plots too?", answer: "Use our full [Statistics Calculator](/statistics-calculator)." },
        { question: "Is pasted data uploaded?", answer: "No, all sorting runs client-side." },
      ],
    },
  },
  {
    slug: "mode-calculator",
    baseToolId: "average-calculator",
    label: "Mode",
    toolProps: {},
    definition: {
      name: "Mode Calculator (Most Frequent Value)",
      description: "Find the most frequently occurring value(s) in a dataset—unimodal, multimodal, or none.",
      seoTitle: "Mode Calculator (Most Common Value in Set)",
      seoDescription:
        "Find single or multiple mode values in any pasted dataset with exact repeat counts, plus mean, median, range, and standard deviation.",
      keywords: ["mode calculator", "find mode of numbers", "most frequent number", "bimodal calculator", "statistics mode"],
      seoH1: "Mode Calculator",
      introParagraph:
        "Quickly spot which measurement, shoe size, survey score, or test mark appears most often in a sample without tallying frequency counts manually. Paste numbers separated by spaces, commas, or spreadsheet newlines to detect single modes, multimodal ties (bimodal/trimodal sets), exact repetition counts, or 'None' whenever every number occurs once—displayed alongside median, mean, and range.",
      howTo: {
        name: "How to Find the Mode",
        description: "Identify most frequent values in three steps.",
        steps: [
          { name: "Paste dataset", text: "Enter or paste numbers from lists, CSV, or spreadsheets." },
          { name: "Read Mode card", text: "See the highest-frequency value(s) and exact repeat count." },
          { name: "Check complementary stats", text: "Compare Mode against Mean and Median side by side." },
        ],
      },
      faqs: [
        { question: "What happens if two numbers tie for highest frequency?", answer: "Both values display cleanly together (bimodal or multimodal)." },
        { question: "What does 'None' mode mean?", answer: "Every element in the list occurred only once, so no value repeats." },
        { question: "Need quartiles and histograms?", answer: "Open the [Statistics Calculator](/statistics-calculator)." },
        { question: "Is data processed locally?", answer: "Yes, frequency counting happens inside your browser." },
      ],
    },
  },
  {
    slug: "range-calculator",
    baseToolId: "average-calculator",
    label: "Range",
    toolProps: {},
    definition: {
      name: "Range Calculator (Max − Min Spread)",
      description: "Compute exact numeric range (maximum minus minimum), sorted order, mean, median, and SD.",
      seoTitle: "Range Calculator (Min, Max & Spread Online)",
      seoDescription:
        "Compute the statistical range (max minus min), sorted values, count, sum, mean, median, and standard deviation of any dataset.",
      keywords: ["range calculator", "statistical range calculator", "max minus min calculator", "data spread calculator"],
      seoH1: "Statistical Range Calculator",
      introParagraph:
        "Measure the total spread between highest and lowest observations immediately without manually scanning cluttered lists. Paste numeric data separated by commas, spaces, tabs, or line breaks to inspect Range (Max − Min) with exact minimum and maximum bounds, pre-sorted value ordering, mean, median, mode, and sample/population standard deviations.",
      howTo: {
        name: "How to Calculate Data Range",
        description: "Measure min-to-max spread in three steps.",
        steps: [
          { name: "Paste list", text: "Type or paste comma-, space-, or newline-separated numbers." },
          { name: "Inspect Range card", text: "See Max − Min spread along with explicit Min and Max endpoints." },
          { name: "Review spread stats", text: "Compare full range against sample and population standard deviation." },
        ],
      },
      faqs: [
        { question: "How is statistical range calculated?", answer: "Range = Maximum value − Minimum value." },
        { question: "Want Interquartile Range (IQR = Q3 − Q1) unaffected by outliers?", answer: "Use our [Quartile Calculator](/quartile-calculator) or [Statistics Calculator](/statistics-calculator)." },
        { question: "Does it sort numbers automatically?", answer: "Yes, the sorted sequence displays beneath the input box." },
        { question: "Is data uploaded?", answer: "No, completely browser-local." },
      ],
    },
  },
];

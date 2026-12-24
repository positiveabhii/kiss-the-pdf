import { msg } from "@/i18n/msg";
import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import type { Orientation, PageSize } from "./html-pdf-core";

/**
 * Print-ready document templates for HTML to PDF. Each is a complete HTML
 * document (no scripts) plus the page setup it was designed for. Fonts come
 * from the bundled library (/fonts/library, SIL OFL) with system fallbacks,
 * so a downloaded .html still reads well offline. All names, companies,
 * numbers and addresses are invented sample content.
 *
 * Full-bleed designs use a 0 mm page margin and paint the page with the root
 * background; frames use `position: fixed`, which repeats on every printed
 * page and follows the page size, so they fit A4 and Letter alike.
 */
export type DocTemplate = TemplateMeta & {
  size: PageSize;
  orientation: Orientation;
  marginMm: number;
  html: string;
};

type Face = [family: string, slug: string, file: string, weight?: number, style?: "normal" | "italic"];

const FACES: Record<string, Face[]> = {
  inter: [
    ["Inter", "inter", "Inter-Regular.ttf", 400],
    ["Inter", "inter", "Inter-SemiBold.ttf", 600],
    ["Inter", "inter", "Inter-ExtraBold.ttf", 800],
  ],
  playfair: [
    ["Playfair Display", "playfair-display", "PlayfairDisplay-Regular.ttf", 400],
    ["Playfair Display", "playfair-display", "PlayfairDisplay-Italic.ttf", 400, "italic"],
    ["Playfair Display", "playfair-display", "PlayfairDisplay-Bold.ttf", 700],
  ],
  lora: [
    ["Lora", "lora", "Lora-Regular.ttf", 400],
    ["Lora", "lora", "Lora-Italic.ttf", 400, "italic"],
    ["Lora", "lora", "Lora-Bold.ttf", 700],
  ],
  dmsans: [
    ["DM Sans", "dm-sans", "DMSans-Regular.ttf", 400],
    ["DM Sans", "dm-sans", "DMSans-Bold.ttf", 700],
  ],
  cormorant: [
    ["Cormorant Garamond", "cormorant-garamond", "CormorantGaramond-Regular.ttf", 400],
    ["Cormorant Garamond", "cormorant-garamond", "CormorantGaramond-Italic.ttf", 400, "italic"],
    ["Cormorant Garamond", "cormorant-garamond", "CormorantGaramond-Bold.ttf", 700],
  ],
  vibes: [["Great Vibes", "great-vibes", "GreatVibes-Regular.ttf", 400]],
  montserrat: [
    ["Montserrat", "montserrat", "Montserrat-Regular.ttf", 400],
    ["Montserrat", "montserrat", "Montserrat-Bold.ttf", 700],
    ["Montserrat", "montserrat", "Montserrat-Black.ttf", 900],
  ],
  mono: [
    ["JetBrains Mono", "jetbrains-mono", "JetBrainsMono-Regular.ttf", 400],
    ["JetBrains Mono", "jetbrains-mono", "JetBrainsMono-Bold.ttf", 700],
  ],
  garamond: [
    ["EB Garamond", "eb-garamond", "EBGaramond-Regular.ttf", 400],
    ["EB Garamond", "eb-garamond", "EBGaramond-Italic.ttf", 400, "italic"],
    ["EB Garamond", "eb-garamond", "EBGaramond-Bold.ttf", 700],
  ],
  fraunces: [
    ["Fraunces", "fraunces", "Fraunces-Regular.ttf", 400],
    ["Fraunces", "fraunces", "Fraunces-Bold.ttf", 700],
    ["Fraunces", "fraunces", "Fraunces-Black.ttf", 900],
  ],
  manrope: [
    ["Manrope", "manrope", "Manrope-Regular.ttf", 400],
    ["Manrope", "manrope", "Manrope-Bold.ttf", 700],
    ["Manrope", "manrope", "Manrope-ExtraBold.ttf", 800],
  ],
  poppins: [
    ["Poppins", "poppins", "Poppins-Regular.ttf", 400],
    ["Poppins", "poppins", "Poppins-SemiBold.ttf", 600],
    ["Poppins", "poppins", "Poppins-ExtraBold.ttf", 800],
  ],
  serif4: [
    ["Source Serif 4", "source-serif-4", "SourceSerif4-Regular.ttf", 400],
    ["Source Serif 4", "source-serif-4", "SourceSerif4-Bold.ttf", 700],
  ],
};

/** Noto Sans ships with the site and draws ₹ and other symbols on every system. */
const NOTO = `@font-face{font-family:"Noto Sans";src:url("/fonts/NotoSans-Regular.ttf") format("truetype");font-weight:400}
@font-face{font-family:"Noto Sans";src:url("/fonts/NotoSans-Bold.ttf") format("truetype");font-weight:700}`;

function faces(keys: string[]): string {
  return keys
    .flatMap((k) => FACES[k] ?? [])
    .map(([family, slug, file, weight = 400, style = "normal"]) => `@font-face{font-family:"${family}";src:url("/fonts/library/${slug}/${file}") format("truetype");font-weight:${weight};font-style:${style};font-display:block}`)
    .join("\n");
}

function page(title: string, fonts: string[], css: string, body: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<style>
${faces(fonts)}
${NOTO}
*{box-sizing:border-box}
${css.trim()}
</style>
</head>
<body>
${body.trim()}
</body>
</html>`;
}

const SANS = `"Inter","Noto Sans",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif`;

/* ------------------------------------------------------------------ Career */

const resumeModern = page(
  "Resume - Meera Iyer",
  ["inter"],
  `
body{margin:0;font-family:${SANS};color:#1f2430;font-size:10.5pt;line-height:1.45}
.wrap{display:grid;grid-template-columns:64mm 1fr;min-height:100%}
aside{background:#eef1f8;padding:16mm 8mm 14mm 14mm}
main{padding:16mm 14mm 14mm 10mm}
html{background:linear-gradient(90deg,#eef1f8 64mm,#fff 64mm)}
h1{font-size:24pt;font-weight:800;letter-spacing:-.02em;margin:0;line-height:1.05}
.role{color:#3b5bdb;font-weight:600;margin:4px 0 0}
h2{font-size:9pt;text-transform:uppercase;letter-spacing:.14em;color:#3b5bdb;margin:18px 0 8px;font-weight:800}
aside h2:first-of-type{margin-top:22px}
aside p,aside li{font-size:9.5pt;margin:0 0 4px}
aside ul{list-style:none;padding:0;margin:0}
.bar{height:5px;background:#d5dbec;border-radius:3px;margin:3px 0 8px}
.bar i{display:block;height:100%;background:#3b5bdb;border-radius:3px}
.job{margin-bottom:12px;break-inside:avoid}
.job h3{font-size:11pt;margin:0;font-weight:600}
.meta{color:#667085;font-size:9pt;margin:1px 0 4px}
.job ul{margin:0;padding-left:16px}
.job li{margin:2px 0}
.summary{margin:0}
`,
  `
<div class="wrap">
<aside>
  <h1>Meera<br>Iyer</h1>
  <p class="role">Product Designer</p>
  <h2>Contact</h2>
  <ul><li>meera.iyer@example.com</li><li>+91 98xxx 12345</li><li>Bengaluru, India</li><li>portfolio.example.com</li></ul>
  <h2>Skills</h2>
  <p>User research</p><div class="bar"><i style="width:92%"></i></div>
  <p>Interaction design</p><div class="bar"><i style="width:88%"></i></div>
  <p>Prototyping</p><div class="bar"><i style="width:84%"></i></div>
  <p>Design systems</p><div class="bar"><i style="width:80%"></i></div>
  <p>Front-end basics</p><div class="bar"><i style="width:60%"></i></div>
  <h2>Education</h2>
  <p><strong>B.Des, Communication Design</strong><br>Sample Institute of Design, 2017</p>
  <h2>Languages</h2>
  <p>English, Hindi, Tamil</p>
</aside>
<main>
  <h2 style="margin-top:4px">Profile</h2>
  <p class="summary">Product designer with seven years of experience turning research into simple, measurable product decisions. I lead end-to-end design for web and mobile, partner closely with engineering, and care about accessible, well-documented interfaces.</p>
  <h2>Experience</h2>
  <div class="job"><h3>Senior Product Designer · Bluefinch Analytics</h3><p class="meta">2022 – Present · Bengaluru</p>
  <ul><li>Redesigned the onboarding flow; activation rose from 41% to 58% in two quarters.</li><li>Built and maintain a 120-component design system used by four product teams.</li><li>Run monthly usability sessions and share findings in a searchable research library.</li></ul></div>
  <div class="job"><h3>Product Designer · Lumen &amp; Pine Studio</h3><p class="meta">2019 – 2022 · Pune</p>
  <ul><li>Shipped a booking app for clinics used by 300+ practices.</li><li>Cut support tickets about payments by 35% with clearer error states and receipts.</li></ul></div>
  <div class="job"><h3>UI Designer · Northgate Labs</h3><p class="meta">2017 – 2019 · Chennai</p>
  <ul><li>Designed marketing sites and dashboards for B2B clients in logistics and retail.</li></ul></div>
  <h2>Selected projects</h2>
  <div class="job"><h3>Accessible checkout</h3><p class="meta">WCAG 2.2 AA audit and redesign</p><ul><li>Keyboard-first flows, visible focus, and form errors announced to screen readers.</li></ul></div>
</main>
</div>
`
);

const resumeClassic = page(
  "Resume - Daniel Okafor",
  ["garamond"],
  `
body{margin:0;font-family:"EB Garamond",Georgia,"Times New Roman",serif;color:#1b1b1b;font-size:11.5pt;line-height:1.4}
header{text-align:center;border-bottom:1.5px solid #1b1b1b;padding-bottom:8px;margin-bottom:6px}
h1{font-size:26pt;font-weight:400;letter-spacing:.12em;text-transform:uppercase;margin:0}
.contact{font-size:10.5pt;color:#444;margin:4px 0 0}
h2{font-size:11pt;font-weight:700;letter-spacing:.18em;text-transform:uppercase;border-bottom:.75px solid #999;padding-bottom:2px;margin:16px 0 8px}
.row{display:flex;justify-content:space-between;gap:12px}
.row strong{font-weight:700}
.row span{font-style:italic;color:#444;white-space:nowrap}
ul{margin:3px 0 10px;padding-left:18px}
li{margin:2px 0}
p{margin:0 0 6px}
.entry{break-inside:avoid}
`,
  `
<header>
  <h1>Daniel Okafor</h1>
  <p class="contact">Chartered Accountant · daniel.okafor@example.com · +44 7700 900123 · Manchester</p>
</header>
<h2>Summary</h2>
<p>Finance professional with ten years in audit and financial planning for manufacturing and services companies. Known for clear month-end reporting, dependable controls and calm leadership of small teams.</p>
<h2>Experience</h2>
<div class="entry"><div class="row"><strong>Finance Manager, Harbourline Components Ltd</strong><span>2020 – Present</span></div>
<ul><li>Lead a team of five; closed the books in five working days, down from nine.</li><li>Built a rolling 18-month forecast adopted by the board for capital planning.</li><li>Introduced approval workflows that removed duplicate supplier payments.</li></ul></div>
<div class="entry"><div class="row"><strong>Senior Auditor, Ashby &amp; Rowe LLP</strong><span>2015 – 2020</span></div>
<ul><li>Managed statutory audits for clients with turnover up to £120m.</li><li>Trained twelve graduate auditors in sampling and working-paper standards.</li></ul></div>
<div class="entry"><div class="row"><strong>Audit Associate, Ashby &amp; Rowe LLP</strong><span>2013 – 2015</span></div>
<ul><li>Fieldwork on revenue, inventory and payroll cycles.</li></ul></div>
<h2>Education &amp; Qualifications</h2>
<div class="row"><strong>ACA Chartered Accountant</strong><span>2016</span></div>
<div class="row"><strong>BSc Accounting and Finance, Sample University</strong><span>2013</span></div>
<h2>Skills</h2>
<p>Financial reporting (IFRS) · Budgeting and forecasting · Internal controls · Excel modelling · Power BI · Stakeholder communication</p>
`
);

const resumeFresher = page(
  "Resume - Ananya Rao (Graduate)",
  ["poppins"],
  `
body{margin:0;font-family:"Poppins","Noto Sans",system-ui,sans-serif;color:#222;font-size:10pt;line-height:1.5}
header{background:#0f766e;color:#fff;padding:14px 18px;border-radius:10px;display:flex;justify-content:space-between;align-items:flex-end;gap:12px}
h1{margin:0;font-size:22pt;font-weight:800;line-height:1.1}
header p{margin:2px 0 0;font-size:9.5pt;opacity:.9}
.contact{text-align:right;font-size:9pt}
h2{font-size:10.5pt;font-weight:800;color:#0f766e;margin:16px 0 6px;display:flex;align-items:center;gap:8px}
h2::after{content:"";flex:1;height:1.5px;background:#cde7e4}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:6px 18px}
.item{break-inside:avoid;margin-bottom:6px}
.item b{font-weight:600}
.muted{color:#667;font-size:9pt}
ul{margin:2px 0;padding-left:16px}
.tags span{display:inline-block;border:1px solid #9fd3cd;color:#0f5f58;border-radius:99px;padding:1px 9px;margin:0 4px 5px 0;font-size:9pt}
`,
  `
<header>
  <div><h1>Ananya Rao</h1><p>B.Tech Computer Science · Graduating 2026</p></div>
  <div class="contact">ananya.rao@example.com<br>+91 90xxx 67890<br>Hyderabad</div>
</header>
<h2>Objective</h2>
<p>Final-year computer science student looking for a graduate software engineering role where I can build reliable web services and keep learning from an experienced team.</p>
<h2>Education</h2>
<div class="item"><b>B.Tech, Computer Science</b> — Sample Institute of Technology <span class="muted">· 2022 – 2026 · CGPA 8.7/10</span></div>
<div class="item"><b>Class XII (CBSE)</b> — Greenfield Senior Secondary School <span class="muted">· 2022 · 94%</span></div>
<h2>Projects</h2>
<div class="grid">
<div class="item"><b>Campus lost &amp; found app</b><ul><li>React + Node app with photo uploads and search; used by 1,200 students.</li></ul></div>
<div class="item"><b>Bus arrival predictor</b><ul><li>Regression model on GPS logs; average error under 3 minutes.</li></ul></div>
<div class="item"><b>Library seat booking</b><ul><li>Real-time seat map with WebSockets and a PostgreSQL backend.</li></ul></div>
<div class="item"><b>Open-source contributions</b><ul><li>Docs and bug fixes merged in two student-run projects.</li></ul></div>
</div>
<h2>Internship</h2>
<div class="item"><b>Software Intern, Bluefinch Analytics</b> <span class="muted">· May – July 2025</span><ul><li>Wrote API tests that caught three regressions before release.</li><li>Added CSV export to an internal reporting dashboard.</li></ul></div>
<h2>Skills</h2>
<div class="tags"><span>Java</span><span>Python</span><span>JavaScript</span><span>React</span><span>Node.js</span><span>SQL</span><span>Git</span><span>Linux</span><span>Data structures</span></div>
<h2>Achievements</h2>
<ul><li>Top 5 of 180 teams, inter-college hackathon 2025.</li><li>Coordinator, college coding club (2024 – 2025).</li></ul>
`
);

const coverLetter = page(
  "Cover letter",
  ["lora"],
  `
body{margin:0;font-family:"Lora",Georgia,serif;color:#222;font-size:11pt;line-height:1.6}
.head{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #8a5a44;padding-bottom:10px;margin-bottom:22px}
.name{font-size:20pt;font-weight:700;color:#8a5a44;margin:0}
.head p{margin:0;font-size:9.5pt;color:#555;text-align:right}
.to p{margin:0}
.date{margin:16px 0}
p{margin:0 0 12px}
.sign{margin-top:28px}
.sign .script{font-style:italic;font-size:15pt;color:#8a5a44;margin:0}
`,
  `
<div class="head">
  <p class="name">Kabir Sharma</p>
  <p>kabir.sharma@example.com<br>+91 98xxx 45678<br>New Delhi</p>
</div>
<div class="to">
  <p><strong>Hiring Manager</strong></p>
  <p>Harbourline Components Ltd</p>
  <p>Plot 14, Sample Industrial Area</p>
  <p>Gurugram</p>
</div>
<p class="date">3 December 2026</p>
<p>Dear Hiring Manager,</p>
<p>I am applying for the Operations Analyst role advertised on your careers page. For the past four years I have helped a mid-sized distributor reduce stock-outs and delivery delays by bringing together data from the warehouse, sales and transport teams, and I would like to bring that experience to Harbourline.</p>
<p>In my current role I built a weekly service-level report that the leadership team now uses to plan staffing, and I led a small project that cut order processing time from two days to one. I enjoy work that sits between people and numbers: understanding how a process really runs on the floor, then measuring it well enough to improve it.</p>
<p>Your focus on lean manufacturing and supplier quality is what draws me to this position. I would welcome the chance to discuss how my experience could support your operations team.</p>
<p>Thank you for your time and consideration.</p>
<div class="sign">
  <p>Yours sincerely,</p>
  <p class="script">Kabir Sharma</p>
  <p>Kabir Sharma</p>
</div>
`
);

/* ---------------------------------------------------------------- Business */

const LOGO = `<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" rx="8" fill="#1e3a8a"/><path d="M9 24 17 9l8 15z" fill="#fbbf24"/></svg>`;

const letterhead = page(
  "Letterhead",
  ["manrope"],
  `
html{background:#fff}
body{margin:0;font-family:"Manrope","Noto Sans",system-ui,sans-serif;color:#1f2937;font-size:10.5pt;line-height:1.6}
.top{display:flex;align-items:center;gap:12px;padding:16mm 18mm 8mm;border-bottom:3px solid #1e3a8a}
.brand{font-weight:800;font-size:16pt;color:#1e3a8a;letter-spacing:-.01em}
.tag{font-size:8.5pt;color:#6b7280;letter-spacing:.12em;text-transform:uppercase}
.addr{margin-left:auto;text-align:right;font-size:8.5pt;color:#4b5563;line-height:1.5}
.body{padding:12mm 18mm 30mm}
.foot{position:fixed;left:0;right:0;bottom:0;padding:5mm 18mm;font-size:8pt;color:#6b7280;border-top:1px solid #e5e7eb;display:flex;justify-content:space-between;background:#fff}
.foot b{color:#1e3a8a}
p{margin:0 0 10px}
`,
  `
<div class="top">${LOGO}<div><div class="brand">Northgate Labs</div><div class="tag">Engineering &amp; Consulting</div></div>
<div class="addr">4th Floor, 22 Sample Road<br>Pune 411001, India<br>hello@northgate.example · +91 20 0000 0000</div></div>
<div class="body">
<p>3 December 2026</p>
<p><strong>Ref:</strong> NL/2026/118</p>
<p>Dear Ms Fernandes,</p>
<p>Thank you for meeting us last week. As discussed, we will begin the site assessment on 15 January and share a written report within ten working days of the visit.</p>
<p>Replace this paragraph with your letter. The footer repeats at the bottom of every printed page.</p>
<p>Kind regards,</p>
<p><strong>Priya Nair</strong><br>Project Director</p>
</div>
<div class="foot"><span><b>Northgate Labs Pvt Ltd</b> · CIN U00000PN2020PTC000000 (sample)</span><span>northgate.example</span></div>
`
);

const businessReport = page(
  "Quarterly business report",
  ["inter", "serif4"],
  `
body{margin:0;font-family:"Source Serif 4",Georgia,serif;color:#1f2430;font-size:10.5pt;line-height:1.55}
h1,h2,h3,.kpi b,.eyebrow,th{font-family:${SANS}}
.eyebrow{font-size:8.5pt;letter-spacing:.16em;text-transform:uppercase;color:#7c3aed;font-weight:600;margin:0}
h1{font-size:24pt;line-height:1.1;margin:4px 0 6px;font-weight:800;letter-spacing:-.02em}
.sub{color:#555;margin:0 0 14px}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:14px 0 18px}
.kpi{border:1px solid #e3e0ef;border-radius:8px;padding:8px 10px}
.kpi b{display:block;font-size:16pt;font-weight:800}
.kpi span{font-size:8.5pt;color:#666}
.up{color:#15803d}.down{color:#b91c1c}
h2{font-size:13pt;margin:18px 0 6px;font-weight:600;border-bottom:1px solid #ddd;padding-bottom:3px}
table{width:100%;border-collapse:collapse;font-size:9.5pt;margin:6px 0 10px}
th{background:#f3f0fb;text-align:left;font-weight:600}
th,td{padding:5px 8px;border-bottom:1px solid #e6e6e6}
td.n,th.n{text-align:right;font-variant-numeric:tabular-nums}
.chart{display:flex;align-items:flex-end;gap:10px;height:110px;padding:6px 0;border-bottom:1px solid #bbb}
.chart div{flex:1;background:#7c3aed;border-radius:3px 3px 0 0;position:relative}
.chart div span{position:absolute;bottom:-18px;left:0;right:0;text-align:center;font:8pt ${SANS};color:#555}
.chart-wrap{margin-bottom:24px}
.note{background:#faf7ff;border-left:3px solid #7c3aed;padding:8px 12px;margin:10px 0}
`,
  `
<p class="eyebrow">Q3 2026 · Board report</p>
<h1>Quarterly Business Review</h1>
<p class="sub">Bluefinch Analytics · Prepared by Finance &amp; Strategy · 3 December 2026</p>
<div class="kpis">
<div class="kpi"><b>₹4.8 Cr</b><span>Revenue <em class="up">+14% QoQ</em></span></div>
<div class="kpi"><b>1,284</b><span>Active customers <em class="up">+9%</em></span></div>
<div class="kpi"><b>2.1%</b><span>Monthly churn <em class="down">+0.3 pt</em></span></div>
<div class="kpi"><b>71%</b><span>Gross margin <em class="up">+2 pt</em></span></div>
</div>
<h2>1. Summary</h2>
<p>Revenue grew for the sixth quarter in a row, driven by the new enterprise plan and stronger renewals in the education segment. Churn rose slightly among small accounts after the price change in July; a retention programme starts in Q4.</p>
<h2>2. Revenue by month (₹ lakh)</h2>
<div class="chart-wrap"><div class="chart">
<div style="height:58%"><span>Apr</span></div><div style="height:62%"><span>May</span></div><div style="height:66%"><span>Jun</span></div><div style="height:74%"><span>Jul</span></div><div style="height:83%"><span>Aug</span></div><div style="height:92%"><span>Sep</span></div>
</div></div>
<h2>3. Segment performance</h2>
<table><tr><th>Segment</th><th class="n">Revenue (₹ lakh)</th><th class="n">Growth</th><th class="n">Customers</th></tr>
<tr><td>Enterprise</td><td class="n">212.0</td><td class="n">+22%</td><td class="n">86</td></tr>
<tr><td>Mid-market</td><td class="n">168.5</td><td class="n">+11%</td><td class="n">342</td></tr>
<tr><td>Education</td><td class="n">71.2</td><td class="n">+18%</td><td class="n">205</td></tr>
<tr><td>Small business</td><td class="n">28.3</td><td class="n">−4%</td><td class="n">651</td></tr></table>
<div class="note"><strong>Decision needed:</strong> approve the Q4 retention budget of ₹18 lakh for onboarding support and annual-plan discounts.</div>
<h2>4. Next quarter</h2>
<ul><li>Launch self-serve annual billing.</li><li>Hire two customer success managers for the south region.</li><li>Reduce average support response time to under four hours.</li></ul>
`
);

const meetingMinutes = page(
  "Meeting minutes",
  ["inter"],
  `
body{margin:0;font-family:${SANS};color:#222;font-size:10pt;line-height:1.5}
h1{font-size:18pt;margin:0;font-weight:800}
.meta{display:grid;grid-template-columns:repeat(4,auto);gap:4px 18px;justify-content:start;margin:8px 0 14px;font-size:9pt}
.meta b{display:block;font-size:7.5pt;text-transform:uppercase;letter-spacing:.12em;color:#888;font-weight:600}
h2{font-size:10pt;text-transform:uppercase;letter-spacing:.1em;margin:16px 0 6px;color:#0e7490}
table{width:100%;border-collapse:collapse;font-size:9.5pt}
th,td{border:1px solid #d7dde2;padding:5px 7px;vertical-align:top;text-align:left}
th{background:#ecf7fa;font-weight:600}
ol{padding-left:18px;margin:4px 0}
li{margin:3px 0}
.chip{display:inline-block;font-size:8pt;padding:0 6px;border-radius:99px;background:#e0f2f1;color:#0f766e}
.sig{display:flex;gap:30px;margin-top:30px}
.sig div{flex:1;border-top:1px solid #999;padding-top:4px;font-size:9pt;color:#555}
`,
  `
<h1>Minutes of Meeting</h1>
<div class="meta"><div><b>Meeting</b>Monthly product review</div><div><b>Date</b>3 Dec 2026, 10:00</div><div><b>Venue</b>Room 2 / video call</div><div><b>Chair</b>R. Menon</div></div>
<h2>Attendees</h2>
<p>R. Menon (chair), S. Kulkarni, A. Das, J. Thomas, L. Wong · <em>Apologies:</em> P. Singh</p>
<h2>Agenda</h2>
<ol><li>Review of last month's action items</li><li>Release 4.2 status</li><li>Customer feedback themes</li><li>Any other business</li></ol>
<h2>Discussion &amp; decisions</h2>
<ol><li><strong>Previous actions:</strong> five of six closed; the data-export bug moves to this month.</li>
<li><strong>Release 4.2:</strong> on track for 16 December. <span class="chip">Decision</span> ship without the beta reports module.</li>
<li><strong>Feedback:</strong> the top three requests are bulk edit, dark mode and faster search.</li></ol>
<h2>Action items</h2>
<table><tr><th style="width:52%">Action</th><th>Owner</th><th>Due</th><th>Status</th></tr>
<tr><td>Fix data-export timeout for files over 50 MB</td><td>A. Das</td><td>10 Dec</td><td>Open</td></tr>
<tr><td>Write release notes for 4.2</td><td>L. Wong</td><td>14 Dec</td><td>Open</td></tr>
<tr><td>Size the bulk edit feature</td><td>S. Kulkarni</td><td>20 Dec</td><td>Open</td></tr></table>
<h2>Next meeting</h2>
<p>7 January 2027, 10:00, same venue.</p>
<div class="sig"><div>Minutes taken by</div><div>Approved by (chair)</div></div>
`
);

const proposal = page(
  "Project proposal",
  ["fraunces", "inter"],
  `
body{margin:0;font-family:${SANS};color:#1d2433;font-size:10.5pt;line-height:1.55}
.cover{border-left:6px solid #ea580c;padding:6px 0 6px 16px;margin-bottom:20px}
.cover p{margin:0;color:#ea580c;font-weight:600;font-size:9pt;letter-spacing:.14em;text-transform:uppercase}
h1{font-family:"Fraunces",Georgia,serif;font-size:28pt;line-height:1.05;margin:6px 0;font-weight:900}
.for{color:#555;margin:0}
h2{font-family:"Fraunces",Georgia,serif;font-size:14pt;margin:18px 0 6px;font-weight:700}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.box{background:#fff7ed;border-radius:8px;padding:10px 12px;break-inside:avoid}
.box h3{margin:0 0 4px;font-size:10.5pt}
table{width:100%;border-collapse:collapse;margin-top:6px}
th,td{padding:6px 8px;border-bottom:1px solid #eee;text-align:left}
th{font-size:8.5pt;text-transform:uppercase;letter-spacing:.08em;color:#777}
.r{text-align:right}
.total td{font-weight:800;border-top:2px solid #1d2433}
.timeline{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:6px}
.timeline div{border-top:4px solid #fdba74;padding-top:4px;font-size:9pt}
.timeline b{display:block}
`,
  `
<div class="cover"><p>Proposal · Ref P-2026-031</p><h1>Customer Portal Redesign</h1><p class="for" style="color:#555;letter-spacing:0;text-transform:none;font-weight:400">Prepared for Harbourline Components Ltd by Lumen &amp; Pine Studio · 3 December 2026</p></div>
<h2>The opportunity</h2>
<p>Harbourline's customers place repeat orders through email and phone because the current portal is slow on mobile and hard to search. A faster, clearer portal would move routine orders online, freeing the sales desk for larger accounts.</p>
<h2>What we propose</h2>
<div class="cols">
<div class="box"><h3>Discovery</h3>Interviews with 12 customers and the sales desk; analytics review; success metrics agreed.</div>
<div class="box"><h3>Design</h3>Mobile-first ordering, saved baskets, quick reorder and a searchable catalogue.</div>
<div class="box"><h3>Build</h3>Front end on your existing ERP APIs, with accessibility checks at every sprint.</div>
<div class="box"><h3>Launch</h3>Pilot with 30 customers, training for the sales desk, and a two-month support window.</div>
</div>
<h2>Timeline</h2>
<div class="timeline"><div><b>Weeks 1–3</b>Discovery</div><div><b>Weeks 4–7</b>Design</div><div><b>Weeks 8–15</b>Build</div><div><b>Weeks 16–18</b>Pilot &amp; launch</div></div>
<h2>Investment</h2>
<table><tr><th>Phase</th><th class="r">Fee (₹)</th></tr>
<tr><td>Discovery</td><td class="r">3,60,000</td></tr><tr><td>Design</td><td class="r">6,40,000</td></tr><tr><td>Build</td><td class="r">14,80,000</td></tr><tr><td>Pilot &amp; launch</td><td class="r">2,20,000</td></tr>
<tr class="total"><td>Total (excl. GST)</td><td class="r">27,00,000</td></tr></table>
<p style="font-size:9pt;color:#666">Valid for 30 days. Payment in four milestones at the end of each phase.</p>
`
);

const datasheet = page(
  "Product datasheet",
  ["montserrat", "inter"],
  `
body{margin:0;font-family:${SANS};color:#1a1a1a;font-size:9.5pt;line-height:1.5}
header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #16a34a;padding-bottom:8px}
.brand{font-family:"Montserrat",sans-serif;font-weight:900;font-size:11pt;letter-spacing:.06em}
h1{font-family:"Montserrat",sans-serif;font-size:22pt;margin:10px 0 0;font-weight:900;line-height:1}
.model{color:#16a34a;font-weight:600;margin:4px 0 12px}
.hero{display:grid;grid-template-columns:1fr 70mm;gap:14px}
.img{background:linear-gradient(135deg,#ecfdf3,#d1fadf);border-radius:10px;display:grid;place-items:center;min-height:62mm}
.feat{margin:0;padding-left:16px}.feat li{margin:3px 0}
h2{font-family:"Montserrat",sans-serif;font-size:10pt;text-transform:uppercase;letter-spacing:.12em;margin:16px 0 6px}
table{width:100%;border-collapse:collapse}
td{padding:4px 8px;border-bottom:1px solid #e5e7eb}
td:first-child{color:#555;width:45%}
tr:nth-child(odd) td{background:#f8faf9}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:14px}
footer{margin-top:16px;font-size:8pt;color:#777;border-top:1px solid #ddd;padding-top:6px}
`,
  `
<header><span class="brand">VOLTREE</span><span style="font-size:8.5pt;color:#666">Datasheet · Rev C · Dec 2026</span></header>
<div class="hero">
<div><h1>AirSense 300</h1><p class="model">Indoor air-quality monitor · Model AS-300</p>
<p>A compact sensor that measures PM2.5, CO₂, temperature and humidity every 30 seconds, shows a clear colour status, and logs a year of readings on the device.</p>
<ul class="feat"><li>Laser PM2.5 sensor, ±10 µg/m³</li><li>NDIR CO₂ sensor, 400–5000 ppm</li><li>USB-C power, 8-hour backup battery</li><li>Wall, desk or ceiling mounting</li></ul></div>
<div class="img"><svg width="150" height="150" viewBox="0 0 150 150" aria-hidden="true"><rect x="25" y="15" width="100" height="120" rx="22" fill="#fff" stroke="#16a34a" stroke-width="4"/><circle cx="75" cy="62" r="26" fill="none" stroke="#86efac" stroke-width="8"/><circle cx="75" cy="62" r="26" fill="none" stroke="#16a34a" stroke-width="8" stroke-dasharray="110 200" transform="rotate(-90 75 62)"/><rect x="48" y="102" width="54" height="8" rx="4" fill="#bbf7d0"/></svg></div>
</div>
<div class="cols">
<div><h2>Specifications</h2><table>
<tr><td>Dimensions</td><td>96 × 96 × 32 mm</td></tr><tr><td>Weight</td><td>180 g</td></tr><tr><td>Display</td><td>2.4" colour LCD</td></tr><tr><td>Power</td><td>5 V DC, USB-C</td></tr><tr><td>Connectivity</td><td>Wi-Fi 2.4 GHz, Bluetooth LE</td></tr><tr><td>Storage</td><td>1 year at 1 reading/min</td></tr></table></div>
<div><h2>Environment</h2><table>
<tr><td>Operating temp.</td><td>0 to 40 °C</td></tr><tr><td>Humidity</td><td>10–90% RH, non-condensing</td></tr><tr><td>Certifications</td><td>Sample CE / FCC marks</td></tr><tr><td>Warranty</td><td>2 years</td></tr><tr><td>In the box</td><td>Monitor, cable, wall mount</td></tr><tr><td>Order code</td><td>AS-300-WH</td></tr></table></div>
</div>
<footer>Specifications are typical values and may change without notice. Sample datasheet for illustration.</footer>
`
);

/* ----------------------------------------------------------------- Finance */

const INVOICE_CSS = `
body{margin:0;font-family:${SANS};color:#1f2937;font-size:9.5pt;line-height:1.45}
.head{display:flex;justify-content:space-between;gap:16px;align-items:flex-start}
.seller b{font-size:14pt;display:block;color:#111}
.title{text-align:right}
.title h1{margin:0;font-size:20pt;letter-spacing:.04em;color:#b45309}
.title p{margin:2px 0;color:#555}
.parties{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0}
.parties div{border:1px solid #e5e7eb;border-radius:6px;padding:8px 10px}
.parties h3{margin:0 0 3px;font-size:7.5pt;text-transform:uppercase;letter-spacing:.12em;color:#888}
table{width:100%;border-collapse:collapse}
th{background:#fdf3e1;color:#78350f;font-size:8pt;text-transform:uppercase;letter-spacing:.06em;text-align:left}
th,td{padding:6px 7px;border-bottom:1px solid #eee}
.r{text-align:right;font-variant-numeric:tabular-nums}
.sum{margin-left:auto;width:78mm;margin-top:8px}
.sum td{border:none;padding:3px 7px}
.sum .grand td{font-size:12pt;font-weight:800;border-top:2px solid #111;padding-top:6px}
.words{margin:10px 0;font-style:italic;color:#444}
.foot{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px;font-size:8.5pt}
.sign{text-align:right;padding-top:30px}
.sign span{display:inline-block;border-top:1px solid #777;padding-top:4px;min-width:50mm;text-align:center}
`;

const gstInvoice = page(
  "Tax Invoice INV-2026-0142",
  ["inter"],
  INVOICE_CSS,
  `
<div class="head">
<div class="seller"><b>Saffron Leaf Traders</b>12 Sample Market Road, Indiranagar<br>Bengaluru, Karnataka 560038<br>GSTIN: 29AAAAA0000A1Z5 (sample) · State code 29<br>accounts@saffronleaf.example</div>
<div class="title"><h1>TAX INVOICE</h1><p><b>INV-2026-0142</b></p><p>Date: 03-12-2026</p><p>Due: 17-12-2026</p></div>
</div>
<div class="parties">
<div><h3>Bill to</h3><b>Bluefinch Analytics Pvt Ltd</b><br>88 Sample Tech Park, Whitefield<br>Bengaluru, Karnataka 560066<br>GSTIN: 29BBBBB1111B1Z6 (sample)</div>
<div><h3>Ship to / Place of supply</h3>Same as billing address<br>Place of supply: Karnataka (29)<br>Reverse charge: No</div>
</div>
<table>
<tr><th>#</th><th>Description</th><th>HSN/SAC</th><th class="r">Qty</th><th class="r">Rate (₹)</th><th class="r">Taxable (₹)</th><th class="r">GST</th></tr>
<tr><td>1</td><td>Assam tea, 1 kg pack</td><td>0902</td><td class="r">20</td><td class="r">420.00</td><td class="r">8,400.00</td><td class="r">5%</td></tr>
<tr><td>2</td><td>Stainless steel flask, 1 L</td><td>7323</td><td class="r">10</td><td class="r">650.00</td><td class="r">6,500.00</td><td class="r">18%</td></tr>
<tr><td>3</td><td>Pantry restocking service</td><td>998599</td><td class="r">1</td><td class="r">2,000.00</td><td class="r">2,000.00</td><td class="r">18%</td></tr>
</table>
<table class="sum">
<tr><td>Taxable value</td><td class="r">₹16,900.00</td></tr>
<tr><td>CGST 2.5% on ₹8,400</td><td class="r">₹210.00</td></tr>
<tr><td>SGST 2.5% on ₹8,400</td><td class="r">₹210.00</td></tr>
<tr><td>CGST 9% on ₹8,500</td><td class="r">₹765.00</td></tr>
<tr><td>SGST 9% on ₹8,500</td><td class="r">₹765.00</td></tr>
<tr class="grand"><td>Total</td><td class="r">₹18,850.00</td></tr>
</table>
<p class="words">Amount in words: Rupees Eighteen Thousand Eight Hundred Fifty only.</p>
<div class="foot">
<div><b>Bank details</b><br>Sample Bank · A/c 000012345678<br>IFSC SAMP0001234 · UPI saffronleaf@upi (sample)<br><br><b>Terms</b><br>Payment within 14 days. Goods once sold are returnable within 7 days in original packing.</div>
<div class="sign">For Saffron Leaf Traders<br><span>Authorised signatory</span></div>
</div>
`
);

const quotation = page(
  "Quotation Q-2026-077",
  ["inter"],
  INVOICE_CSS.replace(/#b45309/g, "#1d4ed8").replace(/#fdf3e1/g, "#e8efff").replace(/#78350f/g, "#1e3a8a"),
  `
<div class="head">
<div class="seller"><b>Lumen &amp; Pine Studio</b>5 Sample Lane, Koregaon Park<br>Pune, Maharashtra 411001<br>GSTIN: 27AAAAA0000A1Z5 (sample)</div>
<div class="title"><h1>QUOTATION</h1><p><b>Q-2026-077</b></p><p>Date: 03-12-2026</p><p>Valid until: 02-01-2027</p></div>
</div>
<div class="parties">
<div><h3>Prepared for</h3><b>Greenfield Senior Secondary School</b><br>Attn: The Principal<br>Sample Road, Nashik 422001</div>
<div><h3>Project</h3>School website and admissions portal<br>Estimated start: 15-01-2027<br>Duration: 8 weeks</div>
</div>
<table>
<tr><th>#</th><th>Item</th><th class="r">Qty</th><th class="r">Rate (₹)</th><th class="r">Amount (₹)</th></tr>
<tr><td>1</td><td>Website design, 8 page templates</td><td class="r">1</td><td class="r">85,000</td><td class="r">85,000</td></tr>
<tr><td>2</td><td>Online admissions form with document upload</td><td class="r">1</td><td class="r">60,000</td><td class="r">60,000</td></tr>
<tr><td>3</td><td>Content entry (per page)</td><td class="r">20</td><td class="r">1,500</td><td class="r">30,000</td></tr>
<tr><td>4</td><td>Hosting and maintenance (months)</td><td class="r">12</td><td class="r">2,500</td><td class="r">30,000</td></tr>
</table>
<table class="sum">
<tr><td>Subtotal</td><td class="r">₹2,05,000</td></tr>
<tr><td>GST 18%</td><td class="r">₹36,900</td></tr>
<tr class="grand"><td>Total</td><td class="r">₹2,41,900</td></tr>
</table>
<div class="foot">
<div><b>Terms</b><br>40% advance, 40% on design approval, 20% on launch.<br>Prices exclude third-party licences and domain fees.<br>This quotation is not a tax invoice.</div>
<div class="sign">Accepted by (sign &amp; stamp)<br><span>Name and date</span></div>
</div>
`
);

const receipt = page(
  "Payment receipt",
  ["inter", "mono"],
  `
body{margin:0;font-family:${SANS};color:#222;font-size:10pt}
.card{border:2px solid #111;border-radius:12px;padding:18px 20px;max-width:150mm;margin:0 auto}
.top{display:flex;justify-content:space-between;align-items:center}
h1{margin:0;font-size:18pt;letter-spacing:.06em}
.no{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:9.5pt;color:#555}
.amount{background:#ecfdf5;border:1px dashed #10b981;border-radius:10px;padding:12px;text-align:center;margin:14px 0}
.amount b{display:block;font-size:24pt;color:#047857}
dl{display:grid;grid-template-columns:40mm 1fr;gap:6px 10px;margin:0}
dt{color:#666}
dd{margin:0;font-weight:600}
.paid{display:inline-block;border:2px solid #047857;color:#047857;font-weight:800;padding:2px 10px;border-radius:6px;transform:rotate(-6deg);letter-spacing:.1em}
.foot{display:flex;justify-content:space-between;align-items:flex-end;margin-top:22px;font-size:8.5pt;color:#666}
.foot span{border-top:1px solid #999;padding-top:3px;min-width:45mm;text-align:center}
`,
  `
<div class="card">
<div class="top"><div><h1>RECEIPT</h1><span class="no">No. RCPT-000318</span></div><span class="paid">PAID</span></div>
<div class="amount">Amount received<b>₹12,500.00</b>Rupees Twelve Thousand Five Hundred only</div>
<dl>
<dt>Date</dt><dd>3 December 2026</dd>
<dt>Received from</dt><dd>Kabir Sharma</dd>
<dt>Towards</dt><dd>Annual membership fee, 2027</dd>
<dt>Payment mode</dt><dd>UPI · Ref 6342xxxx9811</dd>
<dt>Received by</dt><dd>Riverbend Sports Club (sample)</dd>
</dl>
<div class="foot"><div>Keep this receipt for your records.<br>Generated on 03-12-2026</div><span>Authorised signature</span></div>
</div>
`
);

const rentReceipt = page(
  "Rent receipt",
  ["inter"],
  `
body{margin:0;font-family:${SANS};color:#222;font-size:10pt;line-height:1.5}
.r{border:1.5px solid #333;padding:12px 16px;margin-bottom:10mm;break-inside:avoid;position:relative}
.r h2{margin:0 0 6px;font-size:12pt;text-align:center;letter-spacing:.2em}
.r p{margin:4px 0}
.blank{display:inline-block;border-bottom:1px dotted #555;min-width:38mm;font-weight:600;padding:0 4px}
.stamp{position:absolute;right:16px;bottom:12px;width:22mm;height:26mm;border:1px dashed #999;font-size:7pt;color:#888;display:grid;place-items:center;text-align:center}
.sign{margin-top:16px;padding-right:30mm;text-align:right}
`,
  [1, 2, 3]
    .map(
      (i) => `<div class="r"><h2>RENT RECEIPT</h2>
<p>Receipt no. <span class="blank">RR-2026-${String(9 + i).padStart(2, "0")}</span> &nbsp; Date <span class="blank">01-${String(9 + i).padStart(2, "0")}-2026</span></p>
<p>Received with thanks from <span class="blank">Mr. Arjun Verma</span> the sum of <span class="blank">₹18,000</span> (Rupees Eighteen Thousand only) by <span class="blank">bank transfer</span> towards rent for the month of <span class="blank">${["October", "November", "December"][i - 1]} 2026</span> for the property at <span class="blank">Flat 4B, Sample Residency, Andheri East, Mumbai 400069</span>.</p>
<p>Landlord: <span class="blank">Mrs. Sunita Joshi</span> &nbsp; PAN: <span class="blank">ABCDE1234F (sample)</span></p>
<p class="sign">Signature of landlord</p>
<div class="stamp">Revenue<br>stamp<br>(if cash<br>over ₹5,000)</div></div>`
    )
    .join("\n")
);

const priceList = page(
  "Price list",
  ["playfair", "inter"],
  `
body{margin:0;font-family:${SANS};color:#2b2118;font-size:10pt}
h1{font-family:"Playfair Display",Georgia,serif;font-size:28pt;margin:0;text-align:center;font-weight:700}
.sub{text-align:center;color:#8b6f47;margin:2px 0 18px;letter-spacing:.2em;text-transform:uppercase;font-size:8.5pt}
h2{font-family:"Playfair Display",Georgia,serif;font-style:italic;font-weight:400;font-size:15pt;margin:16px 0 4px;color:#8b6f47}
.item{display:flex;align-items:baseline;gap:6px;padding:4px 0;break-inside:avoid}
.item span{flex:1;border-bottom:1px dotted #b8a283;transform:translateY(-3px)}
.item em{display:block;font-style:normal;color:#7a6a58;font-size:8.5pt}
.cols{columns:2;column-gap:12mm}
.cols section{break-inside:avoid}
.note{margin-top:18px;text-align:center;font-size:8.5pt;color:#7a6a58}
`,
  `
<h1>Atelier Moss Salon</h1>
<p class="sub">Services &amp; prices · 2027</p>
<div class="cols">
<section><h2>Hair</h2>
<div class="item"><div>Haircut &amp; style<em>Wash, cut and blow-dry</em></div><span></span><b>₹900</b></div>
<div class="item"><div>Kids' haircut<em>Under 12</em></div><span></span><b>₹450</b></div>
<div class="item"><div>Global colour</div><span></span><b>₹3,200</b></div>
<div class="item"><div>Highlights<em>Partial / full</em></div><span></span><b>₹2,800+</b></div>
<div class="item"><div>Keratin treatment</div><span></span><b>₹5,500</b></div></section>
<section><h2>Skin</h2>
<div class="item"><div>Classic facial</div><span></span><b>₹1,500</b></div>
<div class="item"><div>Hydrating facial</div><span></span><b>₹2,200</b></div>
<div class="item"><div>Clean-up</div><span></span><b>₹800</b></div></section>
<section><h2>Hands &amp; feet</h2>
<div class="item"><div>Manicure</div><span></span><b>₹700</b></div>
<div class="item"><div>Pedicure</div><span></span><b>₹900</b></div>
<div class="item"><div>Gel polish</div><span></span><b>₹1,100</b></div></section>
<section><h2>Packages</h2>
<div class="item"><div>Bridal trial<em>Hair and make-up</em></div><span></span><b>₹6,000</b></div>
<div class="item"><div>Weekend refresh<em>Cut, facial, manicure</em></div><span></span><b>₹2,800</b></div></section>
</div>
<p class="note">Prices include GST. Please book 24 hours ahead · 080 0000 0000 · sample address, Bengaluru</p>
`
);

const packingSlip = page(
  "Packing slip",
  ["inter", "mono"],
  `
body{margin:0;font-family:${SANS};color:#111;font-size:10pt}
.top{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #111;padding-bottom:8px}
h1{margin:0;font-size:20pt;font-weight:800}
.mono{font-family:"JetBrains Mono",ui-monospace,monospace}
.bc{display:flex;gap:1.5px;height:34px;align-items:stretch;margin-top:4px}
.bc i{background:#111;display:block}
.addr{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0}
.addr div{border:1px solid #ccc;padding:8px 10px;border-radius:4px}
.addr h3{margin:0 0 4px;font-size:7.5pt;letter-spacing:.14em;text-transform:uppercase;color:#777}
table{width:100%;border-collapse:collapse}
th,td{border-bottom:1px solid #ddd;padding:6px;text-align:left}
th{font-size:8pt;text-transform:uppercase;letter-spacing:.08em;background:#f4f4f5}
.c{text-align:center}
.box{display:inline-block;width:12px;height:12px;border:1.5px solid #111}
.foot{margin-top:16px;font-size:9pt;display:grid;grid-template-columns:1fr 1fr;gap:12px}
`,
  `
<div class="top"><div><h1>Packing Slip</h1><div>Order <b class="mono">#KP-48213</b> · 3 Dec 2026</div></div>
<div><div class="bc">${"2131123121131211231121312112131"
    .split("")
    .map((w, i) => `<i style="width:${w}px${i % 2 ? ";background:transparent" : ""}"></i>`)
    .join("")}</div><div class="mono" style="font-size:8pt;text-align:center">KP48213</div></div></div>
<div class="addr">
<div><h3>Ship from</h3><b>Voltree Devices</b><br>Unit 7, Sample Logistics Park<br>Chennai 600058</div>
<div><h3>Ship to</h3><b>Neha Kulkarni</b><br>21 Sample Society, Baner<br>Pune 411045 · +91 9xxxx xxx12</div>
</div>
<table><tr><th>SKU</th><th>Item</th><th class="c">Ordered</th><th class="c">Packed</th><th class="c">Check</th></tr>
<tr><td class="mono">AS-300-WH</td><td>AirSense 300 monitor, white</td><td class="c">1</td><td class="c">1</td><td class="c"><span class="box"></span></td></tr>
<tr><td class="mono">MT-WALL-01</td><td>Wall mount kit</td><td class="c">1</td><td class="c">1</td><td class="c"><span class="box"></span></td></tr>
<tr><td class="mono">CB-USBC-2M</td><td>USB-C cable, 2 m</td><td class="c">2</td><td class="c">2</td><td class="c"><span class="box"></span></td></tr></table>
<div class="foot"><div><b>Packed by:</b> ______________<br><b>Boxes:</b> 1 of 1 · <b>Weight:</b> 0.9 kg</div><div>Questions about your order? support@voltree.example<br>Returns accepted within 10 days.</div></div>
`
);

/* ------------------------------------------------------------ Certificates */

const certCompletion = page(
  "Certificate of Completion",
  ["cormorant", "vibes", "montserrat"],
  `
html{background:#fbf8f1}
html,body{height:100%}
body{margin:0;font-family:"Cormorant Garamond",Georgia,serif;color:#1f2a44;text-align:center}
.frame{position:fixed;inset:9mm;border:3px solid #1f2a44;outline:1px solid #b08d57;outline-offset:-7px}
.corner{position:fixed;width:18mm;height:18mm;border:2px solid #b08d57}
.c1{top:14mm;left:14mm;border-right:0;border-bottom:0}.c2{top:14mm;right:14mm;border-left:0;border-bottom:0}
.c3{bottom:14mm;left:14mm;border-right:0;border-top:0}.c4{bottom:14mm;right:14mm;border-left:0;border-top:0}
.inner{min-height:100%;display:flex;flex-direction:column;justify-content:center;padding:22mm 34mm}
.org{font-family:"Montserrat",sans-serif;font-weight:700;letter-spacing:.34em;font-size:9pt;color:#b08d57;margin:0}
h1{font-size:40pt;font-weight:700;margin:8px 0 0;letter-spacing:.04em}
.kind{font-family:"Montserrat",sans-serif;letter-spacing:.5em;font-size:9pt;margin:2px 0 18px}
.pre{font-style:italic;font-size:14pt;margin:0}
.name{font-family:"Great Vibes",cursive;font-size:46pt;margin:2px auto 0;line-height:1.2;border-bottom:1px solid #b08d57;display:inline-block;padding:0 24px}
.for{font-size:14pt;max-width:180mm;margin:12px auto 0;line-height:1.4}
.sigs{display:flex;justify-content:space-between;align-items:flex-end;margin:16mm 10mm 0}
.sig{width:60mm;border-top:1px solid #1f2a44;padding-top:4px;font-family:"Montserrat",sans-serif;font-size:8.5pt}
.seal{width:30mm;height:30mm;border-radius:50%;background:radial-gradient(circle,#d4b483 0 55%,#b08d57 56% 62%,#d4b483 63%);display:grid;place-items:center;font-family:"Montserrat",sans-serif;font-weight:700;font-size:7pt;color:#4a3a1f;letter-spacing:.12em}
`,
  `
<div class="frame"></div><div class="corner c1"></div><div class="corner c2"></div><div class="corner c3"></div><div class="corner c4"></div>
<div class="inner">
<p class="org">NORTHGATE LEARNING ACADEMY</p>
<h1>Certificate</h1>
<p class="kind">OF COMPLETION</p>
<p class="pre">This is proudly presented to</p>
<p class="name">Ishaan Malhotra</p>
<p class="for">for successfully completing the 40-hour course <strong>Data Analysis with Python</strong>, including all assignments and the final project, on 3 December 2026.</p>
<div class="sigs"><div class="sig">Course Director</div><div class="seal">CERTIFIED</div><div class="sig">Certificate no. NLA-2026-0418</div></div>
</div>
`
);

const certAppreciation = page(
  "Certificate of Appreciation",
  ["playfair", "dmsans", "vibes"],
  `
html{background:#0f3d3e}
html,body{height:100%}
body{margin:0;font-family:"DM Sans",system-ui,sans-serif;color:#0f3d3e;text-align:center}
.card{position:fixed;inset:12mm;background:#fffdf7;border-radius:4mm}
.band{position:fixed;top:12mm;bottom:12mm;left:12mm;width:22mm;background:repeating-linear-gradient(45deg,#e3b448 0 6px,#f1d58b 6px 12px);border-radius:4mm 0 0 4mm}
.inner{position:relative;min-height:100%;display:flex;flex-direction:column;justify-content:center;padding:20mm 30mm 20mm 52mm}
.eyebrow{letter-spacing:.4em;font-size:9pt;font-weight:700;color:#c28a1b;margin:0}
h1{font-family:"Playfair Display",Georgia,serif;font-size:36pt;margin:6px 0 2px}
h1 i{font-weight:400}
.pre{margin:16px 0 0;font-size:11pt;color:#4b5b5c}
.name{font-family:"Great Vibes",cursive;font-size:44pt;margin:4px 0 0;color:#0f3d3e}
.for{max-width:170mm;margin:8px auto 0;font-size:11.5pt;line-height:1.5;color:#334}
.sigs{display:flex;justify-content:center;gap:40mm;margin-top:16mm}
.sigs div{width:56mm;border-top:1.5px solid #0f3d3e;padding-top:4px;font-size:9pt}
`,
  `
<div class="card"></div><div class="band"></div>
<div class="inner">
<p class="eyebrow">WITH GRATITUDE</p>
<h1>Certificate <i>of</i> Appreciation</h1>
<p class="pre">is awarded to</p>
<p class="name">Fatima Siddiqui</p>
<p class="for">in recognition of outstanding volunteer service at the Riverbend Community Food Drive 2026. Your time, care and energy helped serve over 3,000 families this season.</p>
<div class="sigs"><div>Programme Coordinator</div><div>Date: 3 December 2026</div></div>
</div>
`
);

const certAward = page(
  "Award certificate",
  ["montserrat", "fraunces"],
  `
html{background:#fff}
html,body{height:100%}
body{margin:0;font-family:"Montserrat",system-ui,sans-serif;color:#111;text-align:center}
.bg{position:fixed;inset:0;background:radial-gradient(ellipse at 50% 0%,#fde68a 0,#fff6d5 38%,#fff 72%)}
.rib{position:fixed;top:10mm;width:14mm;height:40mm;background:#b45309;clip-path:polygon(0 0,100% 0,100% 100%,50% 82%,0 100%)}
.rib.l{left:28mm}.rib.r{right:28mm}
.frame{position:fixed;inset:10mm;border:6px double #111}
.inner{position:relative;min-height:100%;display:flex;flex-direction:column;justify-content:center;padding:18mm 30mm}
.medal{width:26mm;height:26mm;margin:0 auto;border-radius:50%;background:#f59e0b;border:4px solid #111;display:grid;place-items:center;font-weight:900;font-size:16pt}
h1{font-family:"Fraunces",Georgia,serif;font-weight:900;font-size:34pt;margin:10px 0 0;text-transform:uppercase;letter-spacing:.06em}
.place{font-weight:700;letter-spacing:.3em;font-size:10pt;margin:2px 0 14px;color:#b45309}
.name{font-family:"Fraunces",Georgia,serif;font-size:30pt;margin:6px 0;font-weight:700}
.for{max-width:170mm;margin:0 auto;font-size:11pt;line-height:1.5}
.sigs{display:flex;justify-content:space-between;margin:14mm 20mm 0}
.sigs div{width:56mm;border-top:2px solid #111;padding-top:4px;font-size:8.5pt;font-weight:700;letter-spacing:.08em}
`,
  `
<div class="bg"></div><div class="frame"></div><div class="rib l"></div><div class="rib r"></div>
<div class="inner">
<div class="medal">1st</div>
<h1>Award of Excellence</h1>
<p class="place">FIRST PLACE · SCIENCE FAIR 2026</p>
<p>This certificate is presented to</p>
<p class="name">Team Kestrel</p>
<p class="for">for the project <strong>“Low-cost water purity tester”</strong>, judged first among 64 entries for originality, method and clear presentation.</p>
<div class="sigs"><div>HEAD OF SCIENCE</div><div>PRINCIPAL</div></div>
</div>
`
);

/* ------------------------------------------------------------------ Events */

const ticket = page(
  "Event ticket",
  ["montserrat", "mono"],
  `
body{margin:0;font-family:"Montserrat",system-ui,sans-serif;color:#fff}
.t{display:grid;grid-template-columns:1fr 52mm;border-radius:10px;overflow:hidden;margin-bottom:8mm;break-inside:avoid;height:68mm}
.main{background:linear-gradient(120deg,#4c1d95,#7c3aed 60%,#db2777);padding:12px 16px;position:relative}
.stub{background:#fff;color:#111;padding:12px 12px;border-left:2px dashed #7c3aed;display:flex;flex-direction:column;justify-content:space-between}
.k{font-size:7.5pt;letter-spacing:.2em;opacity:.8;margin:0}
h1{margin:2px 0 0;font-size:22pt;font-weight:900;line-height:1}
.grid{display:grid;grid-template-columns:repeat(3,auto);gap:4px 16px;justify-content:start;margin-top:10px;font-size:9pt}
.grid b{display:block;font-size:11pt}
.mono{font-family:"JetBrains Mono",ui-monospace,monospace}
.qr{width:26mm;height:26mm;border:1.5px dashed #7c3aed;border-radius:6px;display:grid;place-items:center;text-align:center;font-size:7pt;color:#7c3aed;letter-spacing:.08em}
.stub b{font-size:12pt}
`,
  [
    ["GA-0412", "General admission", "—"],
    ["VIP-0031", "VIP · Front zone", "A-12"],
  ]
    .map(
      ([no, kind, seat]) => `<div class="t"><div class="main"><p class="k">LIVE · ONE NIGHT ONLY</p><h1>Monsoon Sessions</h1><p style="margin:4px 0 0;font-size:10pt">Indie music festival · Sample Arena, Bengaluru</p>
<div class="grid"><div>Date<b>20 Dec 2026</b></div><div>Gates<b>5:00 PM</b></div><div>Seat<b>${seat}</b></div><div>Ticket<b>${kind}</b></div><div>Price<b>${no.startsWith("VIP") ? "₹3,500" : "₹1,200"}</b></div></div></div>
<div class="stub"><div><p class="k" style="color:#7c3aed">ADMIT ONE</p><b class="mono">${no}</b></div><div class="qr">PASTE QR<br>OR BARCODE</div><div style="font-size:7pt;color:#555">Non-transferable. Sample ticket.</div></div></div>`
    )
    .join("\n")
);

const invitation = page(
  "Invitation",
  ["cormorant", "vibes"],
  `
html{background:#f7f1ea}
html,body{height:100%}
body{margin:0;font-family:"Cormorant Garamond",Georgia,serif;color:#3d2f2a;text-align:center}
.frame{position:fixed;inset:14mm;border:1px solid #b9895f}
.frame2{position:fixed;inset:17mm;border:1px solid #b9895f}
.inner{min-height:100%;display:flex;flex-direction:column;justify-content:center;padding:22mm 24mm}
.leaf{font-size:16pt;color:#b9895f;letter-spacing:.5em;margin:0}
.pre{letter-spacing:.24em;font-size:8.5pt;text-transform:uppercase;margin:10px 0 2px;line-height:1.5}
.names{font-family:"Great Vibes",cursive;font-size:40pt;line-height:1;margin:6px 0}
.amp{font-size:22pt;color:#b9895f}
.when{font-size:12pt;margin:12px 0 0;line-height:1.4}
.when b{display:block;font-size:15pt;letter-spacing:.1em}
.where{font-size:11.5pt;margin:8px 0 0;font-style:italic}
.rsvp{margin-top:12mm;letter-spacing:.18em;font-size:8pt;text-transform:uppercase}
`,
  `
<div class="frame"></div><div class="frame2"></div>
<div class="inner">
<div class="leaf">✦ ✦ ✦</div>
<p class="pre">Together with their families</p>
<p class="names">Aditi<br><span class="amp">&amp;</span><br>Rohan</p>
<p class="pre">request the pleasure of your company<br>at the celebration of their marriage</p>
<p class="when"><b>SATURDAY, 13 FEBRUARY 2027</b>at half past six in the evening</p>
<p class="where">The Banyan Courtyard, Sample Road, Jaipur</p>
<p class="rsvp">Kindly reply by 20 January · +91 9xxxx xxx45</p>
</div>
`
);

const menu = page(
  "Restaurant menu",
  ["playfair", "dmsans"],
  `
html{background:#1c1917}
body{margin:0;font-family:"DM Sans",system-ui,sans-serif;color:#f5f0e6;font-size:10pt}
.inner{padding:16mm 18mm}
header{text-align:center;border-bottom:1px solid #a8875b;padding-bottom:10px;margin-bottom:6px}
h1{font-family:"Playfair Display",Georgia,serif;font-size:34pt;margin:0;font-weight:700;letter-spacing:.04em}
header p{margin:2px 0 0;color:#d6b98c;letter-spacing:.3em;font-size:8.5pt;text-transform:uppercase}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:0 14mm}
h2{font-family:"Playfair Display",Georgia,serif;font-style:italic;font-weight:400;color:#d6b98c;font-size:16pt;margin:14px 0 6px}
.dish{margin-bottom:9px;break-inside:avoid}
.dish div{display:flex;justify-content:space-between;gap:8px;font-weight:700}
.dish p{margin:1px 0 0;color:#c8bfae;font-size:8.8pt;line-height:1.4}
.veg{display:inline-block;width:9px;height:9px;border:1.5px solid #4ade80;position:relative;margin-right:5px;vertical-align:0}
.veg::after{content:"";position:absolute;inset:1.5px;border-radius:50%;background:#4ade80}
.nv{border-color:#f87171}.nv::after{background:#f87171}
footer{text-align:center;color:#a8a29e;font-size:8pt;margin-top:12px;border-top:1px solid #44403c;padding-top:8px}
`,
  `
<div class="inner">
<header><h1>The Copper Pot</h1><p>Kitchen · Bar · Since 2019</p></header>
<div class="cols">
<div>
<h2>Small plates</h2>
<div class="dish"><div><span><i class="veg"></i>Charred corn chaat</span><span>₹320</span></div><p>Sweet corn, lime, chilli butter, crisp sev</p></div>
<div class="dish"><div><span><i class="veg"></i>Beetroot tikki</span><span>₹290</span></div><p>Hung curd, mint chutney, pickled onion</p></div>
<div class="dish"><div><span><i class="veg nv"></i>Pepper chicken skewers</span><span>₹420</span></div><p>Black pepper, curry leaf, garlic yoghurt</p></div>
<div class="dish"><div><span><i class="veg nv"></i>Goan prawn toast</span><span>₹460</span></div><p>Recheado spice, sesame, herb salad</p></div>
<h2>Soups &amp; salads</h2>
<div class="dish"><div><span><i class="veg"></i>Tomato rasam</span><span>₹220</span></div><p>Slow-cooked, with ghee-roasted garlic</p></div>
<div class="dish"><div><span><i class="veg"></i>Millet &amp; citrus salad</span><span>₹340</span></div><p>Foxtail millet, orange, toasted seeds</p></div>
</div>
<div>
<h2>Mains</h2>
<div class="dish"><div><span><i class="veg"></i>Paneer butter masala</span><span>₹480</span></div><p>Smoked tomato gravy, fenugreek, cream</p></div>
<div class="dish"><div><span><i class="veg nv"></i>Kerala fish curry</span><span>₹620</span></div><p>Kokum, coconut milk, steamed rice</p></div>
<div class="dish"><div><span><i class="veg nv"></i>Slow-cooked mutton</span><span>₹690</span></div><p>Twelve-hour braise, onion, whole spices</p></div>
<div class="dish"><div><span><i class="veg"></i>Wild mushroom pulao</span><span>₹450</span></div><p>Basmati, saffron, fried shallots</p></div>
<h2>Desserts</h2>
<div class="dish"><div><span><i class="veg"></i>Jaggery crème brûlée</span><span>₹280</span></div><p>Cardamom, burnt jaggery crust</p></div>
<div class="dish"><div><span><i class="veg"></i>Filter-coffee tiramisu</span><span>₹310</span></div><p>Chicory coffee, mascarpone, cocoa</p></div>
</div>
</div>
<footer>Prices include GST. Please tell us about any allergies. Sample menu for illustration.</footer>
</div>
`
);

const newsletter = page(
  "Newsletter",
  ["fraunces", "inter"],
  `
body{margin:0;font-family:${SANS};color:#1c1c1c;font-size:9.8pt;line-height:1.5}
.mast{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:4px solid #111;padding-bottom:4px}
.mast h1{font-family:"Fraunces",Georgia,serif;font-weight:900;font-size:34pt;margin:0;line-height:.95;letter-spacing:-.02em}
.mast p{margin:0;font-size:8.5pt;text-align:right;color:#555}
.strip{display:flex;justify-content:space-between;font-size:8pt;letter-spacing:.14em;text-transform:uppercase;border-bottom:1px solid #111;padding:3px 0;margin-bottom:10px}
.lead{display:grid;grid-template-columns:1.3fr 1fr;gap:14px;border-bottom:1px solid #ccc;padding-bottom:10px}
.lead h2{font-family:"Fraunces",Georgia,serif;font-size:20pt;line-height:1.1;margin:0 0 6px}
.pic{background:repeating-linear-gradient(135deg,#fde68a 0 10px,#fcd34d 10px 20px);border-radius:4px;min-height:45mm;display:grid;place-items:center;font-weight:800;color:#78350f}
.cols{columns:3;column-gap:8mm;margin-top:10px}
.cols article{break-inside:avoid;margin-bottom:10px}
.cols h3{font-family:"Fraunces",Georgia,serif;font-size:12pt;margin:0 0 3px;line-height:1.2}
.k{font-size:7.5pt;font-weight:600;color:#b45309;letter-spacing:.12em;text-transform:uppercase;margin:0}
p{margin:0 0 6px}
.box{background:#f4f4f5;padding:8px 10px;border-left:3px solid #111}
`,
  `
<div class="mast"><h1>The Courtyard<br>Bulletin</h1><p>Sample Residency Welfare Association<br>Issue 12 · December 2026</p></div>
<div class="strip"><span>Community news</span><span>Events</span><span>Notices</span><span>Free for residents</span></div>
<div class="lead"><div><p class="k">Cover story</p><h2>Rooftop garden yields its first winter harvest</h2><p>Twenty volunteers, forty planters and one very determined compost bin: the rooftop garden that started as a weekend idea in June produced 60 kg of vegetables this month. Everything was shared at the Sunday market, and seeds are now available at the clubhouse for anyone who wants to start a balcony pot.</p><p>Next season the group plans a drip-watering line and a small herb corner for the senior citizens' club.</p></div><div class="pic">Photo placeholder</div></div>
<div class="cols">
<article><p class="k">Events</p><h3>Winter fair on 20 December</h3><p>Food stalls, a book swap and a talent show for children under 14. Stalls are free for residents; register at the office by 15 December.</p></article>
<article><p class="k">Notice</p><h3>Water tank cleaning</h3><p>Tanks in towers A and B will be cleaned on 9 December between 10 am and 4 pm. Please store water the night before.</p></article>
<article><p class="k">Sports</p><h3>Badminton league results</h3><p>Tower C won the doubles final 21–18, 19–21, 21–16. Thanks to everyone who came to cheer.</p></article>
<article><p class="k">Safety</p><h3>New visitor passes</h3><p>From January, visitors will receive a printed pass at the gate. Regular helpers can be pre-registered.</p></article>
<article class="box"><h3>Contact the committee</h3><p>committee@courtyard.example<br>Office hours: Mon–Sat, 9–11 am</p></article>
<article><p class="k">Green corner</p><h3>Segregate at source</h3><p>Wet waste in green bins, dry waste in blue. E-waste collection is on the first Sunday of every month.</p></article>
</div>
`
);

/* --------------------------------------------------------------- Education */

const lessonPlan = page(
  "Lesson plan",
  ["inter"],
  `
body{margin:0;font-family:${SANS};color:#1f2937;font-size:9.8pt;line-height:1.45}
h1{margin:0;font-size:17pt;color:#1d4ed8}
.meta{display:grid;grid-template-columns:repeat(4,1fr);border:1px solid #bfdbfe;border-radius:6px;margin:8px 0 12px;overflow:hidden}
.meta div{padding:5px 8px;border-right:1px solid #bfdbfe}
.meta div:last-child{border-right:0}
.meta b{display:block;font-size:7.5pt;text-transform:uppercase;letter-spacing:.1em;color:#64748b}
h2{font-size:10.5pt;margin:12px 0 4px;color:#1d4ed8}
table{width:100%;border-collapse:collapse}
th,td{border:1px solid #cbd5e1;padding:5px 7px;vertical-align:top;text-align:left}
th{background:#eff6ff;font-size:8.5pt}
td:first-child{white-space:nowrap;font-weight:600}
ul{margin:2px 0;padding-left:16px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
`,
  `
<h1>Lesson Plan: Photosynthesis</h1>
<div class="meta"><div><b>Subject</b>Science</div><div><b>Class</b>VII-B</div><div><b>Duration</b>40 minutes</div><div><b>Teacher</b>Ms. K. Pillai</div></div>
<div class="two"><div><h2>Learning objectives</h2><ul><li>Explain how plants make food using sunlight.</li><li>Name the inputs and outputs of photosynthesis.</li><li>Describe a simple test for starch in a leaf.</li></ul></div>
<div><h2>Materials</h2><ul><li>Potted plant, leaf kept in dark for 48 h</li><li>Iodine solution, spirit, test tubes</li><li>Chart of a leaf cross-section</li></ul></div></div>
<h2>Lesson flow</h2>
<table><tr><th>Time</th><th>Activity</th><th>Teacher</th><th>Students</th></tr>
<tr><td>0–5 min</td><td>Warm-up question</td><td>“Where does a plant get its food?”</td><td>Share ideas in pairs</td></tr>
<tr><td>5–15 min</td><td>Explanation</td><td>Introduce the word equation with the chart</td><td>Copy the equation, ask questions</td></tr>
<tr><td>15–30 min</td><td>Starch test demo</td><td>Show the iodine test on both leaves</td><td>Observe and record colours</td></tr>
<tr><td>30–37 min</td><td>Check for understanding</td><td>Five quick-fire questions</td><td>Answer on mini whiteboards</td></tr>
<tr><td>37–40 min</td><td>Wrap-up</td><td>Set homework</td><td>Note homework</td></tr></table>
<div class="two"><div><h2>Assessment</h2><p>Exit ticket: draw and label the inputs and outputs of photosynthesis.</p></div><div><h2>Homework</h2><p>Write five lines on why forests matter for the air we breathe.</p></div></div>
`
);

const timetable = page(
  "Class timetable",
  ["poppins"],
  `
body{margin:0;font-family:"Poppins","Noto Sans",system-ui,sans-serif;color:#1f2937;font-size:9pt}
.top{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:8px}
h1{margin:0;font-size:20pt;font-weight:800}
.top p{margin:0;color:#666}
table{width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed}
th{background:#1f2937;color:#fff;padding:6px;border-radius:5px;font-weight:600}
td{padding:7px 4px;text-align:center;border-radius:5px;font-weight:600;height:19mm}
td small{display:block;font-weight:400;font-size:7.5pt;opacity:.8}
.time{background:#f3f4f6;font-weight:600;font-size:8pt}
.m{background:#dbeafe}.s{background:#dcfce7}.e{background:#fef3c7}.h{background:#fce7f3}.c{background:#ede9fe}.p{background:#ffedd5}.g{background:#e0f2fe}
.brk{background:#f3f4f6;color:#888;letter-spacing:.3em;height:9mm}
`,
  `
<div class="top"><div><h1>Class VII-B Timetable</h1><p>Greenfield Senior Secondary School · Term 2, 2026–27</p></div><p>Class teacher: Ms. K. Pillai · Room 204</p></div>
<table>
<tr><th style="width:16mm">Time</th><th>Monday</th><th>Tuesday</th><th>Wednesday</th><th>Thursday</th><th>Friday</th><th>Saturday</th></tr>
<tr><td class="time">8:00</td><td class="m">Maths<small>Mr. Rao</small></td><td class="e">English<small>Ms. Das</small></td><td class="m">Maths<small>Mr. Rao</small></td><td class="s">Science<small>Ms. Pillai</small></td><td class="m">Maths<small>Mr. Rao</small></td><td class="c">Computers<small>Mr. Khan</small></td></tr>
<tr><td class="time">8:45</td><td class="s">Science<small>Ms. Pillai</small></td><td class="m">Maths<small>Mr. Rao</small></td><td class="h">Hindi<small>Mrs. Jain</small></td><td class="e">English<small>Ms. Das</small></td><td class="s">Science<small>Ms. Pillai</small></td><td class="p">Art<small>Mr. Bose</small></td></tr>
<tr><td class="time">9:30</td><td class="e">English<small>Ms. Das</small></td><td class="g">Social Sci.<small>Mr. Iyer</small></td><td class="s">Science lab<small>Ms. Pillai</small></td><td class="m">Maths<small>Mr. Rao</small></td><td class="h">Hindi<small>Mrs. Jain</small></td><td class="p">Art<small>Mr. Bose</small></td></tr>
<tr><td class="time">10:15</td><td class="brk" colspan="6">BREAK</td></tr>
<tr><td class="time">10:35</td><td class="h">Hindi<small>Mrs. Jain</small></td><td class="s">Science<small>Ms. Pillai</small></td><td class="g">Social Sci.<small>Mr. Iyer</small></td><td class="c">Computers<small>Mr. Khan</small></td><td class="e">English<small>Ms. Das</small></td><td class="g">Library</td></tr>
<tr><td class="time">11:20</td><td class="g">Social Sci.<small>Mr. Iyer</small></td><td class="h">Hindi<small>Mrs. Jain</small></td><td class="e">English<small>Ms. Das</small></td><td class="g">Social Sci.<small>Mr. Iyer</small></td><td class="p">Games<small>Coach Paul</small></td><td class="p">Clubs</td></tr>
<tr><td class="time">12:05</td><td class="p">Games<small>Coach Paul</small></td><td class="c">Computers<small>Mr. Khan</small></td><td class="p">Music<small>Ms. Roy</small></td><td class="h">Hindi<small>Mrs. Jain</small></td><td class="g">Social Sci.<small>Mr. Iyer</small></td><td class="time">Dispersal</td></tr>
</table>
`
);

const recipe = page(
  "Recipe card",
  ["playfair", "dmsans"],
  `
body{margin:0;font-family:"DM Sans",system-ui,sans-serif;color:#3a2e26;font-size:10pt;line-height:1.5}
.card{border:2px solid #3a2e26;border-radius:12px;overflow:hidden}
.head{background:#fdecd2;padding:14px 18px;border-bottom:2px solid #3a2e26}
.k{margin:0;font-size:8pt;letter-spacing:.2em;text-transform:uppercase;color:#c2410c;font-weight:700}
h1{font-family:"Playfair Display",Georgia,serif;font-size:26pt;margin:2px 0;line-height:1.05}
.stats{display:flex;gap:18px;font-size:9pt;margin-top:6px}
.stats b{display:block;font-size:11pt}
.body{display:grid;grid-template-columns:62mm 1fr}
.ing{background:#fffaf2;padding:12px 16px;border-right:2px dashed #e7c9a0}
.steps{padding:12px 18px}
h2{font-family:"Playfair Display",Georgia,serif;font-size:14pt;margin:0 0 6px}
.ing ul{list-style:none;padding:0;margin:0}
.ing li{padding:3px 0;border-bottom:1px dotted #e7c9a0}
.steps ol{margin:0;padding-left:0;list-style:none;counter-reset:s}
.steps li{counter-increment:s;position:relative;padding-left:28px;margin-bottom:8px}
.steps li::before{content:counter(s);position:absolute;left:0;top:1px;width:20px;height:20px;border-radius:50%;background:#c2410c;color:#fff;font-size:9pt;font-weight:700;display:grid;place-items:center}
.tip{margin-top:8px;background:#fdecd2;border-radius:8px;padding:8px 10px;font-size:9pt}
`,
  `
<div class="card">
<div class="head"><p class="k">Family favourites · Main course</p><h1>Masoor Dal Tadka</h1>
<div class="stats"><div>Prep<b>10 min</b></div><div>Cook<b>25 min</b></div><div>Serves<b>4</b></div><div>Level<b>Easy</b></div></div></div>
<div class="body">
<div class="ing"><h2>Ingredients</h2><ul><li>1 cup red lentils, rinsed</li><li>3 cups water</li><li>½ tsp turmeric</li><li>1 tsp salt</li><li>2 tbsp ghee or oil</li><li>1 tsp cumin seeds</li><li>1 onion, finely chopped</li><li>2 tomatoes, chopped</li><li>1 tbsp ginger-garlic paste</li><li>1 green chilli, slit</li><li>½ tsp red chilli powder</li><li>Coriander and lemon to finish</li></ul></div>
<div class="steps"><h2>Method</h2><ol>
<li>Simmer the lentils with water, turmeric and salt for 15 minutes until soft, then whisk lightly.</li>
<li>Heat the ghee, add cumin seeds and let them sizzle for a few seconds.</li>
<li>Add the onion and cook until golden, about 6 minutes. Stir in ginger-garlic paste and chilli.</li>
<li>Add tomatoes and chilli powder; cook until the tomatoes break down.</li>
<li>Pour the tadka over the dal, simmer for 3 minutes and adjust salt.</li>
<li>Finish with coriander and a squeeze of lemon. Serve with rice or rotis.</li></ol>
<div class="tip"><b>Tip:</b> for a smoky finish, add a pinch of asafoetida and one dried red chilli to the ghee before the cumin.</div></div>
</div></div>
`
);

const visitingCards = page(
  "Visiting cards (10 per sheet)",
  ["montserrat", "inter"],
  `
body{margin:0;font-family:${SANS}}
.sheet{display:grid;grid-template-columns:repeat(2,85mm);grid-auto-rows:55mm;gap:0;justify-content:center}
.c{border:.2mm dashed #bbb;padding:6mm 6mm;display:flex;flex-direction:column;justify-content:space-between;position:relative;overflow:hidden;color:#111}
.c::before{content:"";position:absolute;right:-14mm;top:-14mm;width:36mm;height:36mm;border-radius:50%;background:#14b8a6;opacity:.9}
.c::after{content:"";position:absolute;right:6mm;top:6mm;width:9mm;height:9mm;border-radius:2mm;background:#0f172a}
.n{font-family:"Montserrat",sans-serif;font-weight:700;font-size:13pt;margin:0}
.r{color:#0f766e;font-size:8pt;font-weight:600;letter-spacing:.14em;text-transform:uppercase;margin:1px 0 0}
.d{font-size:7.5pt;line-height:1.55;color:#333}
.co{font-family:"Montserrat",sans-serif;font-weight:900;font-size:8pt;letter-spacing:.2em}
`,
  `<div class="sheet">${Array.from(
    { length: 10 },
    () => `<div class="c"><div><p class="n">Priya Nair</p><p class="r">Project Director</p></div><div class="d">+91 98xxx 00000<br>priya@northgate.example<br>22 Sample Road, Pune 411001</div><div class="co">NORTHGATE LABS</div></div>`
  ).join("")}</div>`
);

const notice = page(
  "Notice",
  ["inter"],
  `
body{margin:0;font-family:${SANS};color:#111;font-size:11pt;line-height:1.6}
.org{text-align:center;border-bottom:2px solid #111;padding-bottom:6px}
.org b{font-size:15pt;display:block}
h1{text-align:center;letter-spacing:.4em;font-size:16pt;margin:16px 0 4px}
.ref{display:flex;justify-content:space-between;font-size:10pt;margin-bottom:14px}
.subject{font-weight:700;margin-bottom:12px}
.box{border:1.5px solid #111;padding:10px 14px;margin:12px 0}
.sign{margin-top:30px;text-align:right}
`,
  `
<div class="org"><b>Sample Residency Welfare Association</b>Andheri East, Mumbai 400069 · Reg. No. SAMPLE/0000/2015</div>
<h1>NOTICE</h1>
<div class="ref"><span>Ref: SRWA/2026/47</span><span>Date: 3 December 2026</span></div>
<p class="subject">Subject: Annual General Meeting 2026</p>
<p>All members are informed that the Annual General Meeting of the association will be held as follows:</p>
<div class="box"><b>Date:</b> Sunday, 20 December 2026<br><b>Time:</b> 11:00 am<br><b>Venue:</b> Clubhouse, ground floor</div>
<p><b>Agenda</b></p>
<ol><li>Approval of the minutes of the last AGM.</li><li>Accounts for 2025–26 and budget for 2026–27.</li><li>Election of the managing committee.</li><li>Any other matter with the permission of the chair.</li></ol>
<p>Members who cannot attend may send a written authorisation for a family member. Please bring your membership card.</p>
<div class="sign">By order of the committee<br><br><b>Hon. Secretary</b></div>
`
);

export const DOC_TEMPLATES: DocTemplate[] = [
  { id: "resume-modern", name: "Modern resume", group: msg("Career"), description: "Two-column CV with a skills sidebar, for design and tech roles.", tags: ["cv", "resume", "sidebar"], size: "A4", orientation: "portrait", marginMm: 0, html: resumeModern },
  { id: "resume-classic", name: "Classic resume", group: msg("Career"), description: "Single-column serif CV that reads well for finance, law and academia.", tags: ["cv", "resume", "serif", "ats"], size: "A4", orientation: "portrait", marginMm: 16, html: resumeClassic },
  { id: "resume-graduate", name: "Graduate resume", group: msg("Career"), description: "Fresher CV with projects, internship and skills chips.", tags: ["cv", "fresher", "student", "campus"], size: "A4", orientation: "portrait", marginMm: 14, html: resumeFresher },
  { id: "cover-letter", name: "Cover letter", group: msg("Career"), description: "One-page job application letter matching a warm serif CV.", tags: ["job", "application", "letter"], size: "A4", orientation: "portrait", marginMm: 20, html: coverLetter },
  { id: "letterhead", name: "Company letterhead", group: msg("Business"), description: "Letter with logo header and a footer that repeats on every page.", tags: ["letter", "official", "company"], size: "A4", orientation: "portrait", marginMm: 0, html: letterhead },
  { id: "business-report", name: "Quarterly report", group: msg("Business"), description: "Board report with KPI tiles, a bar chart and a segment table.", tags: ["report", "kpi", "board", "review"], size: "A4", orientation: "portrait", marginMm: 16, html: businessReport },
  { id: "meeting-minutes", name: "Meeting minutes", group: msg("Business"), description: "Agenda, decisions and an action-item table with owners and dates.", tags: ["mom", "minutes", "actions"], size: "A4", orientation: "portrait", marginMm: 16, html: meetingMinutes },
  { id: "project-proposal", name: "Project proposal", group: msg("Business"), description: "Client proposal with scope, timeline and a fee table.", tags: ["proposal", "pitch", "scope", "estimate"], size: "A4", orientation: "portrait", marginMm: 16, html: proposal },
  { id: "product-datasheet", name: "Product datasheet", group: msg("Business"), description: "Spec sheet with features, illustration and two spec tables.", tags: ["spec", "product", "datasheet"], size: "A4", orientation: "portrait", marginMm: 14, html: datasheet },
  { id: "official-notice", name: "Official notice", group: msg("Business"), description: "Society, school or office notice with reference number and agenda.", tags: ["notice", "circular", "agm", "society"], size: "A4", orientation: "portrait", marginMm: 18, html: notice },
  { id: "gst-invoice", name: "GST tax invoice", group: msg("Finance"), description: "Indian tax invoice with GSTIN, HSN/SAC, CGST/SGST split and ₹ totals.", tags: ["invoice", "gst", "india", "bill", "rupee"], size: "A4", orientation: "portrait", marginMm: 14, html: gstInvoice },
  { id: "quotation", name: "Quotation", group: msg("Finance"), description: "Price quote with validity date, terms and an acceptance line.", tags: ["quote", "estimate", "proforma"], size: "A4", orientation: "portrait", marginMm: 14, html: quotation },
  { id: "payment-receipt", name: "Payment receipt", group: msg("Finance"), description: "Single receipt with amount in words, payment mode and a PAID mark.", tags: ["receipt", "payment", "fees"], size: "A5", orientation: "landscape", marginMm: 10, html: receipt },
  { id: "rent-receipt", name: "Rent receipts (3 months)", group: msg("Finance"), description: "Three monthly rent receipts on one page, with landlord PAN for HRA claims.", tags: ["rent", "hra", "receipt", "landlord"], size: "A4", orientation: "portrait", marginMm: 12, html: rentReceipt },
  { id: "price-list", name: "Service price list", group: msg("Finance"), description: "Elegant two-column rate card for salons, studios and clinics.", tags: ["rate card", "pricing", "services"], size: "A4", orientation: "portrait", marginMm: 16, html: priceList },
  { id: "packing-slip", name: "Packing slip", group: msg("Finance"), description: "Order packing slip with SKUs, tick boxes and ship-from/ship-to.", tags: ["shipping", "order", "ecommerce", "dispatch"], size: "A4", orientation: "portrait", marginMm: 14, html: packingSlip },
  { id: "certificate-completion", name: "Certificate of completion", group: msg("Certificates"), description: "Course certificate with double frame, script name and seal.", tags: ["certificate", "course", "training"], size: "A4", orientation: "landscape", marginMm: 0, html: certCompletion },
  { id: "certificate-appreciation", name: "Certificate of appreciation", group: msg("Certificates"), description: "Thank-you certificate for volunteers, staff and speakers.", tags: ["certificate", "volunteer", "thanks"], size: "A4", orientation: "landscape", marginMm: 0, html: certAppreciation },
  { id: "certificate-award", name: "Award certificate", group: msg("Certificates"), description: "Bold first-place award for competitions, fairs and sports days.", tags: ["award", "winner", "competition", "school"], size: "A4", orientation: "landscape", marginMm: 0, html: certAward },
  { id: "event-ticket", name: "Event tickets", group: msg("Events"), description: "Two tear-off tickets per page with stub, seat and code area.", tags: ["ticket", "concert", "pass", "entry"], size: "A4", orientation: "portrait", marginMm: 12, html: ticket },
  { id: "invitation", name: "Wedding invitation", group: msg("Events"), description: "Formal invitation with fine double frame and script names.", tags: ["wedding", "invite", "card"], size: "A5", orientation: "portrait", marginMm: 0, html: invitation },
  { id: "restaurant-menu", name: "Restaurant menu", group: msg("Events"), description: "Dark two-column menu with veg/non-veg marks and ₹ prices.", tags: ["menu", "cafe", "food"], size: "A4", orientation: "portrait", marginMm: 0, html: menu },
  { id: "newsletter", name: "Community newsletter", group: msg("Events"), description: "Masthead, cover story and three-column news briefs.", tags: ["newsletter", "bulletin", "society", "magazine"], size: "A4", orientation: "portrait", marginMm: 12, html: newsletter },
  { id: "lesson-plan", name: "Lesson plan", group: msg("Education"), description: "Objectives, materials and a timed lesson-flow table for teachers.", tags: ["teacher", "school", "class"], size: "A4", orientation: "portrait", marginMm: 14, html: lessonPlan },
  { id: "class-timetable", name: "Class timetable", group: msg("Education"), description: "Colour-coded weekly timetable with a break row.", tags: ["schedule", "school", "weekly"], size: "A4", orientation: "landscape", marginMm: 10, html: timetable },
  { id: "recipe-card", name: "Recipe card", group: msg("Education"), description: "Recipe with ingredients column, numbered steps and a tip.", tags: ["recipe", "cooking", "food"], size: "A4", orientation: "portrait", marginMm: 14, html: recipe },
  { id: "visiting-cards", name: "Visiting cards sheet", group: msg("Business"), description: "Ten 85 × 55 mm business cards on A4 with cut guides.", tags: ["business card", "visiting card", "print"], size: "A4", orientation: "portrait", marginMm: 10, html: visitingCards },
];

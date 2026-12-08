// Copied from kissthepdf-web/src/features/tools/resume/examples.ts by scripts/sync-from-web.mjs (source sha256 82c006672b20).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { DEFAULT_SETTINGS, newEntry, newSection, type Entry, type Resume, type Section, type SectionKind, type Settings } from "./model";

/**
 * Complete example resumes. Every person, company project and number here is
 * fictional; employers are generic or invented. Each example is paired with a
 * template it looks good in and fits its target length.
 */

export type Example = {
  id: string;
  role: string;
  name: string;
  region: string;
  level: string;
  template: string;
  build: () => Resume;
};

const job = (title: string, subtitle: string, location: string, start: string, end: string, bullets: string[] = [], extra: Partial<Entry> = {}): Entry =>
  newEntry({ title, subtitle, location, start, end: end === "now" ? "" : end, current: end === "now", bullets, ...extra });
const item = (title: string, subtitle = "", extra: Partial<Entry> = {}): Entry => newEntry({ title, subtitle, ...extra });
const sec = (kind: SectionKind, items: Entry[] = [], extra: Partial<Section> = {}): Section => newSection(kind, { items, ...extra });
const text = (kind: "summary" | "text", body: string, title?: string): Section => newSection(kind, { text: body, ...(title ? { title } : {}) });

function resume(contact: Resume["contact"], sections: Section[], settings: Partial<Settings>, origin: string): Resume {
  return { version: 1, contact, sections, settings: { ...DEFAULT_SETTINGS, ...settings }, origin };
}

const c = (p: Partial<Resume["contact"]>): Resume["contact"] => ({ name: "", title: "", email: "", phone: "", location: "", linkedin: "", github: "", website: "", other: "", photo: "", ...p });

export const EXAMPLES: Example[] = [
  {
    id: "software-engineer",
    role: "Software Engineer",
    name: "Ishaan Kulkarni",
    region: "Bengaluru, India",
    level: "Senior · 6 years",
    template: "ats-sharp",
    build: () =>
      resume(
        c({ name: "Ishaan Kulkarni", title: "Senior Software Engineer · Backend and Distributed Systems", email: "ishaan.kulkarni@example.com", phone: "+91 98450 12345", location: "Bengaluru, India", linkedin: "linkedin.com/in/ishaan-kulkarni-dev", github: "github.com/ishaank-dev" }),
        [
          text("summary", "Backend engineer with 6 years of experience building payment and order systems that handle millions of requests a day. I design services in Go and Java, run them on Kubernetes, and care about latency budgets, clean on-call and mentoring. Looking for a staff-track role on a platform or infrastructure team."),
          sec("experience", [
            job("Senior Software Engineer", "Kestrel Commerce (B2C marketplace)", "Bengaluru", "2022-04", "now", [
              "Re-architected checkout pricing into a cached Go service, cutting p95 latency from 820 ms to 190 ms during sale events with 4x normal traffic",
              "Led a team of 4 engineers to move order processing from a monolith to event-driven services on Kafka, reducing failed orders by 37%",
              "Introduced contract tests and canary releases, taking deployment frequency from weekly to 25 times a week with zero Sev-1 incidents in 2025",
              "Mentored 6 engineers through promotion; 3 now lead their own services",
            ]),
            job("Software Engineer II", "Finlo Payments", "Pune", "2020-01", "2022-03", [
              "Built the UPI reconciliation pipeline in Java and PostgreSQL that matches 2.1 million transactions a day with 99.98% accuracy",
              "Cut monthly AWS spend by ₹14 lakh by right-sizing EC2 fleets and moving batch jobs to spot instances",
              "Wrote the incident runbooks and alerting that brought mean time to recovery from 47 to 12 minutes",
            ]),
            job("Software Engineer", "Tessellate Labs", "Pune", "2018-07", "2019-12", [
              "Shipped REST APIs for a logistics dashboard used by 300+ fleet operators",
              "Raised unit-test coverage of the core billing module from 41% to 86%",
            ]),
          ]),
          sec("skills", [
            item("Languages", "Go, Java, Python, SQL, TypeScript"),
            item("Systems", "Kafka, PostgreSQL, Redis, gRPC, REST, Elasticsearch"),
            item("Cloud and DevOps", "AWS (EC2, RDS, SQS, Lambda), Kubernetes, Terraform, GitHub Actions, Prometheus, Grafana"),
            item("Practices", "System design, event-driven architecture, observability, code review, mentoring"),
          ]),
          sec("projects", [
            newEntry({ title: "ratelimit-go", subtitle: "Open-source library", meta: "Go · 1.2k GitHub stars", link: "github.com/ishaank-dev/ratelimit-go", bullets: ["Sliding-window rate limiter with Redis and in-memory back ends, used in production by 40+ teams"] }),
          ]),
          sec("education", [job("B.E., Computer Engineering", "Pune Institute of Engineering", "Pune", "2014-08", "2018-05", [], { meta: "CGPA 8.6/10" })]),
          sec("certifications", [item("AWS Certified Solutions Architect – Associate", "Amazon Web Services", { end: "2023-02" })]),
        ],
        { template: "ats-sharp", font: "inter", accent: "#3a3f9e" },
        "software-engineer"
      ),
  },
  {
    id: "data-analyst",
    role: "Data Analyst",
    name: "Meera Iyer",
    region: "Hyderabad, India",
    level: "Mid-level · 4 years",
    template: "two-rail",
    build: () =>
      resume(
        c({ name: "Meera Iyer", title: "Data Analyst · SQL, Python and Power BI", email: "meera.iyer@example.com", phone: "+91 90000 45678", location: "Hyderabad, India", linkedin: "linkedin.com/in/meera-iyer-data", website: "meeraiyer.example.com" }),
        [
          text("summary", "Data analyst with 4 years in retail and fintech analytics. I turn messy operational data into dashboards and experiments that change decisions: pricing, inventory and customer retention. Comfortable owning a metric end to end, from SQL model to the slide the leadership team sees."),
          sec("experience", [
            job("Data Analyst", "Brightcart Retail", "Hyderabad", "2023-01", "now", [
              "Built a Power BI inventory dashboard used daily by 120 store managers, cutting stock-outs on top-500 products by 22%",
              "Designed and analysed 14 pricing A/B tests; two winners added an estimated ₹3.8 crore in annual gross margin",
              "Automated weekly sales reporting with Python and dbt, saving the finance team 11 hours a week",
              "Defined the company's single source of truth for 'active customer', ending three conflicting versions across teams",
              "Present a monthly insights review to the COO and category heads; 8 of 12 recommendations in 2025 were adopted",
            ]),
            job("Junior Data Analyst", "Paystream Fintech", "Bengaluru", "2021-06", "2022-12", [
              "Wrote SQL cohort models that identified a 9% drop-off in KYC completion; the redesigned flow recovered 6,000 sign-ups a month",
              "Built churn-risk scoring in Python (logistic regression) with 0.81 AUC, used to target retention offers",
              "Answered 300+ ad-hoc data requests with a self-serve Metabase library that cut repeat questions by half",
            ]),
            job("Analytics Intern", "Grainline Agritech", "Hyderabad", "2021-01", "2021-05", [
              "Cleaned and merged 3 years of mandi price data (1.8 million rows) for a crop-price forecasting pilot",
              "Built the first Excel-to-Tableau sales report, adopted by the 5-person sales team",
            ]),
          ]),
          sec("projects", [
            newEntry({ title: "Hyderabad Air Quality Explorer", meta: "Python, pandas, Streamlit", link: "github.com/meera-data/aqi-explorer", bullets: ["Interactive app combining 5 years of public sensor data; featured in a local newspaper's data story"] }),
          ]),
          sec("skills", [
            item("Analysis", "SQL, Python (pandas, scikit-learn), Excel, statistics, A/B testing"),
            item("BI tools", "Power BI, Tableau, Metabase, Looker Studio"),
            item("Data stack", "BigQuery, PostgreSQL, dbt, Airflow, Git"),
          ]),
          sec("education", [job("B.Sc. Statistics", "St. Ann's College for Women", "Hyderabad", "2018-06", "2021-05", [], { meta: "First Class with Distinction, 82%" })]),
          sec("certifications", [item("Microsoft Certified: Power BI Data Analyst Associate", "Microsoft", { end: "2023-08" }), item("Google Data Analytics Certificate", "Google", { end: "2021-03" })]),
          sec("languages", [item("English", "Professional"), item("Tamil", "Native"), item("Telugu", "Fluent"), item("Hindi", "Conversational")]),
        ],
        { template: "two-rail", font: "ibm-plex-sans", accent: "#0f766e" },
        "data-analyst"
      ),
  },
  {
    id: "product-manager",
    role: "Product Manager",
    name: "Daniel Okafor",
    region: "London, UK",
    level: "Senior · 8 years",
    template: "modern-minimal",
    build: () =>
      resume(
        c({ name: "Daniel Okafor", title: "Senior Product Manager · B2B SaaS", email: "daniel.okafor@example.com", phone: "+44 7700 900123", location: "London, United Kingdom", linkedin: "linkedin.com/in/danielokafor-pm" }),
        [
          text("summary", "Product manager with 8 years in B2B SaaS, the last 4 leading growth and onboarding for a workflow platform. I run discovery with customers every week, write crisp specs, and measure outcomes rather than output. Known for getting design, engineering and sales to agree on what to build next."),
          sec("experience", [
            job("Senior Product Manager, Growth", "Ledgerline", "London", "2022-09", "now", [
              "Own self-serve onboarding for 18,000 new teams a month; redesigned setup raised week-one activation from 31% to 46%",
              "Launched usage-based pricing with finance and sales, growing net revenue retention from 104% to 117% in a year",
              "Run a squad of 7 engineers, 2 designers and an analyst using dual-track discovery and quarterly outcome goals",
            ]),
            job("Product Manager", "Ledgerline", "London", "2020-03", "2022-08", [
              "Shipped the integrations marketplace (40 partners at launch), now influencing 28% of new enterprise deals",
              "Cut onboarding support tickets by 35% by turning the top 20 questions into in-product guidance",
            ]),
            job("Associate Product Manager", "Quillio", "Manchester", "2018-01", "2020-02", [
              "Delivered the mobile approval flow that became the second most used feature within 6 months",
              "Set up the first product analytics plan (Amplitude) and weekly metrics review",
            ]),
            job("Business Analyst", "Northbridge Consulting", "Manchester", "2016-09", "2017-12", [
              "Mapped processes and requirements for CRM roll-outs at 3 retail clients",
            ]),
          ]),
          sec("skills", [
            item("Product", "Discovery interviews, roadmapping, pricing and packaging, experimentation, PRDs"),
            item("Data", "SQL, Amplitude, Looker, funnel and cohort analysis"),
            item("Tools", "Jira, Linear, Figma, Notion, Miro"),
          ]),
          sec("education", [job("BSc Economics", "University of Leeds", "Leeds", "2013-09", "2016-06", [], { meta: "First-class honours" })]),
          sec("certifications", [item("Certified Scrum Product Owner (CSPO)", "Scrum Alliance", { end: "2019-05" })]),
        ],
        { template: "modern-minimal", font: "work-sans", accent: "#111827", pageSize: "A4" },
        "product-manager"
      ),
  },
  {
    id: "ux-designer",
    role: "UI/UX Designer",
    name: "Lena Hoffmann",
    region: "Berlin, Germany",
    level: "Mid-level · 5 years",
    template: "creative-monogram",
    build: () =>
      resume(
        c({ name: "Lena Hoffmann", title: "Product Designer · UI/UX and Design Systems", email: "lena.hoffmann@example.com", phone: "+49 151 2345 6789", location: "Berlin, Germany", website: "lenahoffmann.example.com", linkedin: "linkedin.com/in/lena-hoffmann-design", other: "dribbble.com/lenahdesign" }),
        [
          text("summary", "Product designer with 5 years in consumer apps and design systems. I prototype early, test with real users weekly, and hand engineers specs they can build without guessing. Strong in interaction design, accessibility (WCAG 2.2) and turning research into simple flows."),
          sec("experience", [
            job("Product Designer", "Wanderly (travel booking app)", "Berlin", "2022-02", "now", [
              "Redesigned search and booking for 2.4 million monthly users; conversion rose 18% and booking time fell from 6 to 3.5 minutes",
              "Built and maintain the Figma design system (140 components, light and dark themes) used by 5 product squads",
              "Ran 60+ usability sessions and introduced a shared research repository that product managers now use for every brief",
              "Led an accessibility audit that fixed 230 issues and brought the app to WCAG 2.2 AA",
            ]),
            job("UI/UX Designer", "Studio Nordlicht", "Hamburg", "2020-01", "2022-01", [
              "Designed web and mobile products for 12 clients in fintech, health and mobility",
              "Created a workshop format for discovery that shortened project kick-off from 3 weeks to 1",
            ]),
            job("Junior Designer", "Pixelhaus", "Hamburg", "2019-03", "2019-12", ["Produced UI kits, icons and marketing pages for SaaS clients"]),
          ]),
          sec("projects", [
            newEntry({ title: "Calm Transit", subtitle: "Concept app, finalist in a public-transport design challenge", link: "lenahoffmann.example.com/calm-transit", bullets: ["Journey planner for anxious travellers with step-by-step guidance and crowd levels"] }),
          ]),
          sec("skills", [item("Design", "Figma, Prototyping, Design systems, Interaction design, Visual design, Accessibility"), item("Research", "Usability testing, Interviews, Card sorting, Journey mapping"), item("Build", "HTML, CSS, Framer, Lottie")]),
          sec("languages", [item("German", "Native"), item("English", "Fluent (C2)"), item("Spanish", "Intermediate (B1)")]),
          sec("education", [job("B.A. Communication Design", "Hochschule für Gestaltung Hamburg", "Hamburg", "2015-10", "2019-02")]),
        ],
        { template: "creative-monogram", font: "poppins", accent: "#e11d48" },
        "ux-designer"
      ),
  },
  {
    id: "digital-marketer",
    role: "Digital Marketing Manager",
    name: "Kavya Nair",
    region: "Mumbai, India",
    level: "Mid-level · 5 years",
    template: "two-sidebar",
    build: () =>
      resume(
        c({ name: "Kavya Nair", title: "Digital Marketing Manager", email: "kavya.nair@example.com", phone: "+91 98200 67890", location: "Mumbai, India", linkedin: "linkedin.com/in/kavyanair-marketing" }),
        [
          text("summary", "Performance and content marketer with 5 years growing D2C and edtech brands. I plan full-funnel campaigns across Google, Meta and email, and I'm happiest when creative ideas are backed by clean attribution. Managed annual budgets up to ₹6 crore."),
          sec("experience", [
            job("Digital Marketing Manager", "Saffron & Sage (D2C wellness)", "Mumbai", "2023-05", "now", [
              "Grew online revenue from ₹9 crore to ₹21 crore in two years while holding blended CAC flat",
              "Rebuilt Google and Meta account structure; ROAS improved from 2.1x to 3.4x on ₹4.5 crore annual spend",
              "Launched a WhatsApp and email lifecycle programme that now drives 19% of repeat orders",
              "Lead a team of 3 executives and 2 agencies; introduced weekly creative testing (30+ ads a month)",
            ]),
            job("Performance Marketing Executive", "LearnLeap Edtech", "Bengaluru", "2021-04", "2023-04", [
              "Cut cost per qualified lead by 41% through landing-page tests and audience exclusions",
              "Set up GA4, server-side tagging and UTM conventions across 6 product lines",
              "Scaled YouTube pre-roll from a ₹5 lakh test to ₹60 lakh a quarter at a 22% lower cost per enrolment than search",
              "Built Looker Studio dashboards that replaced 4 weekly agency reports",
            ]),
            job("Content Marketing Associate", "Brewhaus Media", "Mumbai", "2020-01", "2021-03", [
              "Wrote and optimised 120+ blog posts; organic traffic grew from 40k to 210k monthly visits",
              "Ran keyword research and internal-linking audits that moved 35 articles onto Google's first page",
            ]),
          ]),
          sec("education", [job("MBA, Marketing", "Narsee School of Business", "Mumbai", "2018-06", "2020-04", [], { meta: "CGPA 3.4/4" }), job("B.Com", "Sophia College", "Mumbai", "2015-06", "2018-04")]),
          sec("skills", [item("Google Ads", "", { level: 5 }), item("Meta Ads", "", { level: 5 }), item("GA4 and GTM", "", { level: 4 }), item("SEO and content", "", { level: 4 }), item("Email and CRM", "", { level: 4 }), item("Looker Studio", "", { level: 3 })]),
          sec("certifications", [item("Google Ads Search Certification", "Google", { end: "2025-01" }), item("Meta Certified Media Buying Professional", "Meta", { end: "2024-06" })]),
          sec("languages", [item("English", "", { level: 5 }), item("Hindi", "", { level: 5 }), item("Malayalam", "", { level: 4 }), item("Marathi", "", { level: 3 })]),
        ],
        { template: "two-sidebar", font: "source-sans-3", accent: "#1e40af" },
        "digital-marketer"
      ),
  },
  {
    id: "sales-executive",
    role: "Sales Manager",
    name: "Arjun Malhotra",
    region: "Gurugram, India",
    level: "Mid-senior · 9 years",
    template: "ats-standard",
    build: () =>
      resume(
        c({ name: "Arjun Malhotra", title: "Area Sales Manager · FMCG and Modern Trade", email: "arjun.malhotra@example.com", phone: "+91 98110 23456", location: "Gurugram, Haryana", linkedin: "linkedin.com/in/arjun-malhotra-sales" }),
        [
          text("summary", "Sales leader with 9 years in FMCG across general and modern trade in North India. Consistently over target, strong with distributors and key accounts, and hands-on with data: beat plans, secondary sales and range selling. Ready for a regional sales manager role."),
          sec("experience", [
            job("Area Sales Manager", "Harvest Foods Ltd.", "Gurugram", "2021-07", "now", [
              "Manage ₹78 crore annual business across 14 distributors and 9,500 retail outlets in Haryana and West Delhi",
              "Delivered 118% of target in FY2024-25 and 112% in FY2023-24; ranked #2 of 31 area managers nationally",
              "Added 2,100 new outlets in 18 months by redesigning beat plans with the sales-force app's route data",
              "Coach a team of 6 sales officers and 40 distributor salesmen; two officers promoted to territory manager",
            ]),
            job("Key Account Executive, Modern Trade", "Crestline Consumer Products", "New Delhi", "2018-04", "2021-06", [
              "Grew modern-trade sales with 4 national chains from ₹11 crore to ₹19 crore a year",
              "Negotiated planogram and promotion calendars that lifted category share in partner stores from 14% to 19%",
            ]),
            job("Sales Officer", "Crestline Consumer Products", "Jaipur", "2016-06", "2018-03", [
              "Expanded rural distribution to 340 villages through 6 new sub-stockists",
              "Achieved 100%+ of monthly target in 20 of 22 months",
            ]),
          ]),
          sec("skills", [
            item("Sales", "Distributor management, key account management, trade marketing, beat planning, negotiation"),
            item("Tools", "Salesforce, SAP SD, Bizom, Excel (pivot tables, dashboards)"),
          ]),
          sec("education", [job("MBA, Sales and Marketing", "Institute of Management Studies, Ghaziabad", "Ghaziabad", "2014-07", "2016-05"), job("B.B.A.", "University of Rajasthan", "Jaipur", "2011-07", "2014-05")]),
          sec("awards", [item("Best Area Sales Manager, North Zone", "Harvest Foods Ltd.", { end: "2025-04" }), item("Star Performer, Modern Trade", "Crestline Consumer Products", { end: "2020-03" })]),
          sec("languages", [item("English", "Fluent"), item("Hindi", "Native"), item("Punjabi", "Fluent")]),
        ],
        { template: "ats-standard", font: "lato", accent: "#0f5c4d" },
        "sales-executive"
      ),
  },
  {
    id: "chartered-accountant",
    role: "Chartered Accountant",
    name: "Priya Venkatesh",
    region: "Chennai, India",
    level: "Mid-level · 5 years",
    template: "india-corporate",
    build: () =>
      resume(
        c({ name: "Priya Venkatesh", title: "Chartered Accountant (ACA) · Audit, Tax and Financial Reporting", email: "priya.venkatesh@example.com", phone: "+91 94440 56789", location: "Chennai, Tamil Nadu", linkedin: "linkedin.com/in/priya-venkatesh-ca" }),
        [
          text("summary", "Chartered Accountant with 5 years of post-qualification experience in statutory audit, Ind AS reporting and direct and indirect tax. Seeking a financial controller or senior finance manager role in a growing manufacturing or technology company.", "Career Objective"),
          sec("experience", [
            job("Assistant Manager, Finance and Accounts", "Velan Auto Components Pvt. Ltd.", "Chennai", "2023-06", "now", [
              "Own monthly close for a ₹640 crore manufacturer; reduced close from 9 to 5 working days",
              "Prepared Ind AS financial statements and led the statutory audit with zero qualifications for 2 years",
              "Handle GST compliance across 3 states (GSTR-1, 3B, 9 and 9C) and reconciled ₹2.3 crore of unclaimed input tax credit",
              "Built a cash-flow forecast in Excel that saved ₹38 lakh a year in working-capital interest",
            ]),
            job("Senior Associate, Assurance", "Ramesh & Iyer Chartered Accountants", "Chennai", "2021-02", "2023-05", [
              "Led audit teams of 4 on 15 clients in manufacturing, IT services and NBFCs (revenue ₹50–900 crore)",
              "Performed tax audits under Section 44AB and reviewed transfer-pricing documentation",
            ]),
            job("Articled Assistant", "Ramesh & Iyer Chartered Accountants", "Chennai", "2017-08", "2020-08", [
              "Completed 3-year articleship in statutory audit, internal audit and income-tax assessments",
            ]),
          ]),
          sec("education", [
            job("Chartered Accountant (CA Final)", "The Institute of Chartered Accountants of India", "", "", "2020-11", [], { meta: "Cleared both groups in first attempt" }),
            job("B.Com (Accounting and Finance)", "Madras Christian College", "Chennai", "2015-06", "2018-04", [], { meta: "87%" }),
            job("Class XII (CBSE)", "Kendriya Vidyalaya, Adyar", "Chennai", "", "2015-05", [], { meta: "94%" }),
          ]),
          sec("skills", [item("Technical", "Ind AS, Companies Act 2013, GST, Income Tax, TDS, internal controls (IFC)"), item("Software", "SAP FICO, Tally Prime, Zoho Books, Advanced Excel, Power BI")]),
          sec("details", [item("Date of birth", "14 March 1996"), item("Nationality", "Indian"), item("Languages known", "English, Tamil, Hindi"), item("Notice period", "60 days")], { title: "Personal Details" }),
          text("text", "I hereby declare that the information given above is true to the best of my knowledge and belief.\nPlace: Chennai          Priya Venkatesh", "Declaration"),
        ],
        { template: "india-corporate", font: "open-sans", accent: "#1f3a68" },
        "chartered-accountant"
      ),
  },
  {
    id: "teacher",
    role: "Teacher",
    name: "Hannah Brooks",
    region: "Toronto, Canada",
    level: "Experienced · 7 years",
    template: "ats-classic",
    build: () =>
      resume(
        c({ name: "Hannah Brooks", title: "Elementary Teacher (Grades 4–6) · OCT Certified", email: "hannah.brooks@example.com", phone: "+1 416 555 0142", location: "Toronto, ON", linkedin: "linkedin.com/in/hannahbrooks-teacher" }),
        [
          text("summary", "Ontario Certified Teacher with 7 years in junior classrooms in diverse urban schools. I plan inquiry-based lessons, use assessment data to differentiate for English language learners and students with IEPs, and build strong partnerships with families."),
          sec("experience", [
            job("Grade 5 Homeroom Teacher", "Maplewood Public School", "Toronto, ON", "2021-09", "now", [
              "Teach all subjects to classes of 26–29 students, 40% of whom are English language learners",
              "Raised the share of students meeting the provincial reading standard from 58% to 74% in two years through guided reading groups",
              "Co-led the school's math coaching cycle with 8 teachers; school-wide EQAO math results rose 11 points",
              "Run the after-school robotics club (30 students), which placed 3rd in the regional competition",
            ]),
            job("Grade 4 Teacher", "Riverside Elementary School", "Mississauga, ON", "2019-09", "2021-06", [
              "Moved a full class to remote learning in a week in 2020 and kept attendance above 93%",
              "Wrote 12 individual education plans with the special education team and families",
            ]),
            job("Occasional Teacher", "Peel District School Board", "Peel Region, ON", "2018-01", "2019-06", ["Taught short and long-term placements in Grades 1–8 across 14 schools"]),
          ]),
          sec("education", [
            job("Bachelor of Education (Primary/Junior)", "York University", "Toronto, ON", "2016-09", "2018-04"),
            job("Bachelor of Arts, Psychology", "University of Guelph", "Guelph, ON", "2012-09", "2016-04"),
          ]),
          sec("certifications", [item("Ontario College of Teachers, Certificate of Qualification", "OCT", { end: "2018-06" }), item("Additional Qualification: English as a Second Language, Part 1", "OCT", { end: "2020-08" }), item("Standard First Aid and CPR-C", "Canadian Red Cross", { end: "2025-09" })]),
          sec("skills", [item("Teaching", "Differentiated instruction, guided reading, inquiry-based learning, classroom management, assessment for learning"), item("Technology", "Google Classroom, Brightspace, Seesaw, Micro:bit, SMART Board")]),
        ],
        { template: "ats-classic", font: "pt-serif", accent: "#1d2733", pageSize: "Letter", dateFormat: "month-yyyy" },
        "teacher"
      ),
  },
  {
    id: "nurse",
    role: "Registered Nurse",
    name: "Jincy Mathew",
    region: "Kochi, India (applying to the UAE)",
    level: "Experienced · 6 years",
    template: "ats-clean",
    build: () =>
      resume(
        c({ name: "Jincy Mathew", title: "Registered Nurse · Critical Care (ICU)", email: "jincy.mathew@example.com", phone: "+91 94470 11223", location: "Kochi, Kerala · Open to relocation to the UAE", linkedin: "linkedin.com/in/jincy-mathew-rn" }),
        [
          text("summary", "Registered nurse with 6 years of critical-care experience in a 40-bed multi-speciality ICU. Skilled in ventilator care, haemodynamic monitoring and post-cardiac-surgery recovery. DHA eligibility letter received; BLS and ACLS certified."),
          sec("experience", [
            job("Staff Nurse, Medical-Surgical ICU", "Sacred Heart Multispeciality Hospital", "Kochi", "2021-03", "now", [
              "Care for 2–3 ventilated patients per shift in a 40-bed ICU, including post-CABG and neuro-trauma cases",
              "Cut central-line infections in my unit from 3.1 to 0.9 per 1,000 line days by leading a bundle-compliance audit",
              "Precept new nurses: trained 14 graduates on ICU protocols, documentation and safe medication practice",
              "Member of the rapid response team; attended 120+ code blue calls",
            ]),
            job("Staff Nurse, Cardiology Ward", "St. Gregorios Medical Mission Hospital", "Thiruvalla", "2019-01", "2021-02", [
              "Managed a 24-bed ward caseload including telemetry and pre- and post-angioplasty care",
              "Introduced a discharge-teaching checklist that reduced 30-day readmissions for heart failure by 15%",
            ]),
          ]),
          sec("education", [job("B.Sc. Nursing", "College of Nursing, Kottayam", "Kottayam", "2014-08", "2018-09", [], { meta: "First Class, 78%" })]),
          sec("certifications", [
            item("Registered Nurse and Registered Midwife", "Kerala Nurses and Midwives Council", { end: "2018-12" }),
            item("DHA Eligibility Letter (Registered Nurse)", "Dubai Health Authority", { end: "2026-08" }),
            item("Advanced Cardiovascular Life Support (ACLS)", "American Heart Association", { end: "2025-11" }),
            item("Basic Life Support (BLS)", "American Heart Association", { end: "2025-11" }),
          ]),
          sec("skills", [item("Clinical", "Mechanical ventilation, ABG interpretation, arterial and central lines, infusion pumps, wound care, infection control"), item("Systems", "Electronic health records (HIS), NEWS2 early-warning scoring")]),
          sec("languages", [item("English", "Fluent (IELTS 7.5)"), item("Malayalam", "Native"), item("Hindi", "Conversational")]),
        ],
        { template: "ats-clean", font: "source-sans-3", accent: "#1f4e79" },
        "nurse"
      ),
  },
  {
    id: "mechanical-engineer",
    role: "Mechanical Engineer",
    name: "Karthik Subramanian",
    region: "Chennai, India",
    level: "Mid-level · 5 years",
    template: "two-split",
    build: () =>
      resume(
        c({ name: "Karthik Subramanian", title: "Mechanical Design Engineer · Automotive", email: "karthik.s@example.com", phone: "+91 98840 77889", location: "Chennai, India", linkedin: "linkedin.com/in/karthik-subramanian-mech" }),
        [
          text("summary", "Mechanical design engineer with 5 years in automotive chassis and EV battery enclosures. I take parts from concept to production: CAD, FEA, DFMEA, supplier trials and PPAP. Comfortable working between design, manufacturing and quality teams."),
          sec("experience", [
            job("Design Engineer II", "Voltaris Mobility (EV two-wheelers)", "Chennai", "2022-08", "now", [
              "Designed the aluminium battery enclosure for a 3.2 kWh pack; passed IP67 and drop tests first time and saved 1.4 kg per vehicle",
              "Ran FEA (ANSYS) on 30+ chassis parts, removing 11% of mass while meeting fatigue targets",
              "Led DFMEA for the rear-suspension sub-assembly and closed 42 actions before tooling release",
              "Cut part cost by ₹380 per vehicle through supplier co-design on die-cast brackets",
              "Supported 3 supplier trials and pilot builds of 200 vehicles, closing 95% of issues before start of production",
            ]),
            job("Graduate Engineer Trainee → Design Engineer", "Pioneer Axles Ltd.", "Hosur", "2021-07", "2022-07", [
              "Created 3D models and GD&T drawings for 60+ axle components in CATIA V5",
              "Supported PPAP for 8 parts with two tier-1 customers",
              "Resolved a recurring weld-distortion issue with a revised fixture, cutting rework from 6% to 1.5%",
            ]),
            job("Manufacturing Intern", "Pioneer Axles Ltd.", "Hosur", "2020-05", "2020-07", [
              "Time-studied the gear-hobbing cell and proposed a layout change that raised output by 9%",
            ]),
          ]),
          sec("projects", [newEntry({ title: "Formula Student car, suspension lead", subtitle: "Team Kinetic, final year", meta: "SolidWorks, Lotus Shark, MATLAB", bullets: ["Designed double-wishbone suspension; team finished 4th of 42 at the national event"] })]),
          sec("education", [job("B.E., Mechanical Engineering", "Coimbatore Institute of Engineering", "Coimbatore", "2017-08", "2021-05", [], { meta: "CGPA 8.4/10" })]),
          sec("skills", [item("CATIA V5", "", { level: 5 }), item("SolidWorks", "", { level: 5 }), item("ANSYS (FEA)", "", { level: 4 }), item("GD&T", "", { level: 4 }), item("DFMEA / PPAP", "", { level: 4 }), item("MATLAB", "", { level: 3 })]),
          sec("certifications", [item("Certified SolidWorks Professional (CSWP)", "Dassault Systèmes", { end: "2022-02" }), item("Six Sigma Green Belt", "Indian Statistical Institute", { end: "2023-09" })]),
          sec("languages", [item("English", "", { level: 5 }), item("Tamil", "", { level: 5 }), item("Hindi", "", { level: 3 })]),
        ],
        { template: "two-split", font: "manrope", accent: "#9f1239" },
        "mechanical-engineer"
      ),
  },
  {
    id: "hr-generalist",
    role: "HR Generalist",
    name: "Marisol Vega",
    region: "Austin, Texas, USA",
    level: "Experienced · 7 years",
    template: "ats-compact",
    build: () =>
      resume(
        c({ name: "Marisol Vega", title: "HR Generalist · SHRM-CP", email: "marisol.vega@example.com", phone: "(512) 555-0187", location: "Austin, TX", linkedin: "linkedin.com/in/marisolvega-hr" }),
        [
          text("summary", "HR generalist with 7 years supporting 300–900 person companies in technology and healthcare. Full-cycle employee relations, onboarding, benefits and HRIS administration, with a habit of turning recurring problems into simple processes. Bilingual in English and Spanish."),
          sec("experience", [
            job("HR Generalist", "Bluebonnet Health Partners", "Austin, TX", "2022-03", "now", [
              "HR partner for 850 employees across 6 clinics; resolve 25–30 employee relations cases a quarter",
              "Rebuilt onboarding in Workday, cutting time-to-productive for clinical staff from 6 weeks to 4",
              "Led open enrollment for 3 years with 97% on-time elections and a 40% drop in benefits tickets",
              "Reduced first-year turnover from 31% to 22% with stay interviews and a manager check-in program",
              "Wrote the employee handbook update for Texas and remote employees, approved by counsel in one review cycle",
              "Trained 60 managers on documentation and performance conversations; formal grievances fell 28%",
            ]),
            job("HR Coordinator", "Trailhead Software", "Austin, TX", "2019-06", "2022-02", [
              "Coordinated hiring for 140 roles in 2021 while the company doubled in size",
              "Migrated employee records from spreadsheets to BambooHR with zero data loss",
              "Ran I-9 and E-Verify compliance; passed an external audit with no findings",
            ]),
            job("HR Assistant", "Lone Star Staffing", "San Antonio, TX", "2017-06", "2019-05", ["Processed payroll changes for 1,200 contractors each week", "Answered 40+ employee questions a day on pay, time off and benefits with a 95% satisfaction score"]),
          ]),
          sec("education", [job("B.B.A., Human Resource Management", "Texas State University", "San Marcos, TX", "2013-08", "2017-05")]),
          sec("certifications", [item("SHRM Certified Professional (SHRM-CP)", "Society for Human Resource Management", { end: "2021-07" }), item("Mental Health First Aid", "National Council for Mental Wellbeing", { end: "2024-03" })]),
          sec("volunteering", [job("Career Coach (volunteer)", "Austin Workforce Pathways", "Austin, TX", "2021-01", "now", ["Run monthly resume and interview workshops for 20–30 adults returning to work"])]),
          sec("skills", [
            item("HR", "Employee relations, onboarding, benefits administration, FMLA and ADA, investigations, policy writing"),
            item("Systems", "Workday, BambooHR, ADP Workforce Now, Greenhouse, Excel"),
            item("Languages", "English, Spanish (native)"),
          ]),
        ],
        { template: "ats-compact", font: "ibm-plex-sans", accent: "#2d3748", pageSize: "Letter" },
        "hr-generalist"
      ),
  },
  {
    id: "fresher",
    role: "Fresher (B.Tech student)",
    name: "Aditi Sharma",
    region: "Jaipur, India",
    level: "Fresher · Class of 2026",
    template: "fresher-campus",
    build: () =>
      resume(
        c({ name: "Aditi Sharma", title: "B.Tech Computer Science · Graduating 2026", email: "aditi.sharma@example.com", phone: "+91 94140 33445", location: "Jaipur, Rajasthan", linkedin: "linkedin.com/in/aditi-sharma-cse", github: "github.com/aditi-codes" }),
        [
          text("summary", "Final-year computer science student looking for a software developer role. I enjoy building full-stack web apps and solving problems in Java and Python (450+ problems on coding platforms). Completed a summer internship building internal tools at a logistics company.", "Objective"),
          sec("education", [
            job("B.Tech, Computer Science and Engineering", "Rajputana Institute of Technology", "Jaipur", "2022-08", "2026-06", ["Coursework: Data Structures, Algorithms, DBMS, Operating Systems, Computer Networks, Machine Learning"], { meta: "CGPA 8.9/10 (till 7th semester)" }),
            job("Class XII (RBSE), Science with Mathematics", "Sanskriti Senior Secondary School", "Jaipur", "", "2022-05", [], { meta: "92.4%" }),
            job("Class X (RBSE)", "Sanskriti Senior Secondary School", "Jaipur", "", "2020-05", [], { meta: "95.2%" }),
          ]),
          sec("experience", [
            job("Software Development Intern", "Swiftroute Logistics", "Jaipur (on-site)", "2025-05", "2025-07", [
              "Built a React and Node.js dashboard for tracking 1,500 daily deliveries, replacing three Excel sheets",
              "Wrote SQL queries and REST endpoints that cut report generation time from 20 minutes to under 1 minute",
            ]),
          ], { title: "Internship" }),
          sec("projects", [
            newEntry({ title: "CampusCart", subtitle: "Second-hand marketplace for students", meta: "React, Node.js, Express, MongoDB", link: "github.com/aditi-codes/campuscart", bullets: ["Used by 600+ students in the first semester; includes chat, image upload and UPI deep links"] }),
            newEntry({ title: "Crop Disease Detector", subtitle: "Minor project", meta: "Python, TensorFlow, Flask", bullets: ["CNN model with 93% accuracy on 38 leaf-disease classes; web app for farmers to upload photos"] }),
          ]),
          sec("skills", [item("Languages", "Java, Python, JavaScript, SQL, C"), item("Web", "React, Node.js, Express, HTML, CSS, Tailwind"), item("Tools", "Git, GitHub, Postman, MySQL, MongoDB, Linux")]),
          sec("awards", [item("Winner, Smart Campus Hackathon", "Rajputana Institute of Technology", { end: "2024-03" }), item("4-star coder (max rating 1,842)", "CodeChef", { end: "2025-10" })]),
          sec("custom", [job("Technical Head", "Coding Club, RIT Jaipur", "", "2024-08", "2025-07", ["Organised 12 workshops and a 24-hour hackathon with 300 participants"])], { title: "Positions of Responsibility" }),
        ],
        { template: "fresher-campus", font: "nunito-sans", accent: "#0369a1", density: "compact" },
        "fresher"
      ),
  },
  {
    id: "career-changer",
    role: "Career Changer (Retail to Project Coordination)",
    name: "Tomás Rivera",
    region: "Chicago, USA",
    level: "Career change · 9 years",
    template: "modern-timeline",
    build: () =>
      resume(
        c({ name: "Tomás Rivera", title: "Project Coordinator · Operations and Retail Leadership", email: "tomas.rivera@example.com", phone: "(312) 555-0164", location: "Chicago, IL", linkedin: "linkedin.com/in/tomas-rivera-pm" }),
        [
          text("summary", "Former retail store manager moving into project coordination, with 9 years of running budgets, schedules and teams of up to 45 people. Google Project Management certified (2025) and currently coordinating a volunteer-led renovation project. I bring calm under pressure and a habit of tracking every commitment."),
          sec("experience", [
            job("Store Manager", "Lakeshore Home & Garden", "Chicago, IL", "2020-02", "now", [
              "Ran a $14M-revenue store with 45 staff; finished 2025 at 108% of sales plan",
              "Planned and delivered a 10-week store remodel on schedule and $60K under the $800K budget",
              "Coordinated 4 vendors and 3 internal teams for a new click-and-collect process, live in 6 weeks",
              "Cut staff turnover from 64% to 38% with structured onboarding and published schedules 3 weeks ahead",
            ]),
            job("Assistant Store Manager", "Lakeshore Home & Garden", "Evanston, IL", "2017-05", "2020-01", [
              "Managed inventory of 18,000 SKUs; shrink fell from 2.1% to 1.3% of sales",
              "Led seasonal hiring of 25+ associates each spring",
            ]),
            job("Department Supervisor", "Midway Outfitters", "Chicago, IL", "2016-03", "2017-04", ["Supervised 8 associates and owned weekly merchandising plans"]),
          ]),
          sec("volunteering", [job("Volunteer Project Coordinator", "Westside Community Builders", "Chicago, IL", "2025-03", "now", ["Coordinate 30 volunteers, a $45K budget and permits for a community-center renovation using Asana and weekly status reports"])]),
          sec("education", [job("B.A., Business Administration", "Northeastern Illinois University", "Chicago, IL", "2011-09", "2015-05")]),
          sec("certifications", [item("Google Project Management Professional Certificate", "Google", { end: "2025-02" }), item("CAPM (in progress, exam booked)", "Project Management Institute", { end: "2026-02" })]),
          sec("skills", [item("Project", "Scheduling, budgeting, risk logs, vendor coordination, status reporting, stakeholder communication"), item("Tools", "Asana, Smartsheet, Microsoft Project, Excel, Jira (basic)"), item("Languages", "English, Spanish (native)")]),
        ],
        { template: "modern-timeline", font: "figtree", accent: "#7c3aed", pageSize: "Letter" },
        "career-changer"
      ),
  },
  {
    id: "academic",
    role: "Postdoctoral Researcher",
    name: "Dr. Nandini Rao",
    region: "Bengaluru, India",
    level: "Academic CV · 2 pages",
    template: "academic-cv",
    build: () =>
      resume(
        c({ name: "Dr. Nandini Rao", title: "Postdoctoral Fellow · Computational Biology", email: "nandini.rao@example.com", phone: "+91 80 5555 0199", location: "Bengaluru, India", website: "nandinirao.example.org", other: "orcid.org/0000-0002-0000-0000" }),
        [
          text("summary", "Computational biologist working on single-cell transcriptomics of plant stress responses. I develop open-source tools for clustering noisy single-cell data and collaborate closely with wet-lab groups. Seeking an assistant professor position from 2027.", "Research Interests"),
          sec("education", [
            job("Ph.D., Biological Sciences", "National Centre for Life Sciences", "Bengaluru", "2017-08", "2023-03", [], { meta: "Thesis: Cell-type resolved drought responses in rice roots" }),
            job("M.Sc., Biotechnology", "University of Hyderabad", "Hyderabad", "2015-07", "2017-05", [], { meta: "CGPA 9.1/10, Gold medal" }),
            job("B.Sc., Botany, Chemistry and Zoology", "Mount Carmel College", "Bengaluru", "2012-06", "2015-04"),
          ]),
          sec("experience", [
            job("Postdoctoral Fellow", "Institute for Plant Genomics", "Bengaluru", "2023-04", "now", [
              "Lead single-cell RNA-seq analysis for a 3-lab consortium on heat and drought tolerance in millets",
              "Developed scCluster-Lite, a Python package now used by 9 labs (450 monthly downloads)",
              "Co-supervise 2 Ph.D. students and 3 M.Sc. project students",
            ]),
            job("Visiting Researcher", "Centre for Plant Systems Biology", "Ghent, Belgium", "2021-09", "2021-12", ["Trained in spatial transcriptomics; generated pilot data for a joint grant"]),
          ], { title: "Research Positions" }),
          sec("publications", [
            newEntry({ title: "Root cell-type atlas reveals early drought sensing in rice", subtitle: "The Plant Cell", meta: "Rao N., Menon A., Kulkarni S., Bose P.", end: "2024", link: "doi.org/10.0000/example.2024.001" }),
            newEntry({ title: "scCluster-Lite: fast consensus clustering for sparse single-cell data", subtitle: "Bioinformatics", meta: "Rao N., D'Souza R., Bose P.", end: "2023", link: "doi.org/10.0000/example.2023.014" }),
            newEntry({ title: "Heat-responsive transcription factors in finger millet", subtitle: "Plant Physiology", meta: "Iyer K., Rao N., Thomas J., Bose P.", end: "2022" }),
            newEntry({ title: "A reproducible workflow for root single-cell isolation", subtitle: "Plant Methods", meta: "Rao N., Bose P.", end: "2021" }),
          ], { title: "Selected Publications" }),
          sec("awards", [
            item("Early Career Research Grant (₹42 lakh, 3 years)", "Science and Engineering Research Board", { end: "2024-06" }),
            item("Best Poster Award", "International Plant Molecular Biology Congress", { end: "2022-10" }),
            item("Senior Research Fellowship", "Council of Scientific and Industrial Research", { end: "2019-08" }),
          ], { title: "Grants and Awards" }),
          sec("custom", [
            job("Guest Lecturer, Introduction to Bioinformatics (M.Sc.)", "Institute for Plant Genomics", "", "2024-01", "2025-04", ["Designed and taught 20 lectures and hands-on labs for 35 students"]),
            job("Teaching Assistant, Genetics", "National Centre for Life Sciences", "", "2018-08", "2020-04"),
          ], { title: "Teaching" }),
          sec("skills", [item("Computational", "Python, R, Seurat, Scanpy, Snakemake, Linux/HPC, Git"), item("Laboratory", "Single-cell isolation, RNA-seq library prep, confocal microscopy")]),
          sec("list", [item("Peer reviewer: Plant Physiology, BMC Genomics"), item("Member, Plant Biology Society of India"), item("Organiser, Bengaluru Single-Cell Meetup")], { title: "Service" }),
        ],
        { template: "academic-cv", font: "spectral", accent: "#7a1f2b", targetPages: 2 },
        "academic"
      ),
  },
  {
    id: "operations-director",
    role: "Operations Director",
    name: "Rohan Desai",
    region: "Pune, India",
    level: "Executive · 18 years",
    template: "exec-serif",
    build: () =>
      resume(
        c({ name: "Rohan Desai", title: "Director of Operations · Manufacturing and Supply Chain", email: "rohan.desai@example.com", phone: "+91 98220 90011", location: "Pune, India", linkedin: "linkedin.com/in/rohan-desai-ops" }),
        [
          text("summary", "Operations leader with 18 years in industrial manufacturing, the last 7 running multi-plant operations with P&L accountability up to ₹1,800 crore. Known for lean transformations that stick, building strong plant leadership teams and steady safety records. Board-facing; comfortable with M&A integration."),
          sec("experience", [
            job("Director of Operations", "Sahyadri Industrial Pumps Ltd.", "Pune", "2019-04", "now", [
              "Lead 4 plants, 2,600 people and a ₹1,800 crore cost base; improved EBITDA margin from 11.2% to 15.8% in five years",
              "Ran a lean programme across all sites: on-time delivery from 78% to 96%, inventory days from 92 to 58",
              "Integrated an acquired Coimbatore plant within 9 months, retaining 95% of its key staff",
              "Achieved 4 million safe person-hours and a 70% drop in lost-time injuries",
            ]),
            job("Plant Head", "Sahyadri Industrial Pumps Ltd.", "Chakan", "2014-06", "2019-03", [
              "Ran the flagship plant (₹650 crore output, 900 people); cut conversion cost by 14%",
              "Commissioned a ₹120 crore machining line on time and 6% under budget",
            ]),
            job("Production Manager", "Deccan Valves Pvt. Ltd.", "Pune", "2010-01", "2014-05", ["Led 3 shops and introduced TPM, raising OEE from 61% to 78%"]),
            job("Graduate Engineer to Senior Engineer", "Western Forge Ltd.", "Satara", "2007-07", "2009-12", ["Process engineering for forging and heat-treatment lines"]),
          ]),
          sec("education", [job("Executive MBA", "Symbiosis Institute of Management", "Pune", "2012-06", "2014-04"), job("B.E., Production Engineering", "Government College of Engineering, Karad", "Karad", "2003-08", "2007-06")]),
          sec("skills", [item("Leadership", "Multi-plant P&L, lean and TPM, capex planning, M&A integration, safety culture, S&OP"), item("Certifications", "Lean Six Sigma Black Belt, ISO 9001 and 45001 lead auditor")]),
          sec("awards", [item("CII Excellence Award in Manufacturing (Gold)", "Confederation of Indian Industry", { end: "2023-11" })]),
        ],
        { template: "exec-serif", font: "eb-garamond", accent: "#5a4632" },
        "operations-director"
      ),
  },
];

export const EXAMPLE_BY_ID = new Map(EXAMPLES.map((e) => [e.id, e]));

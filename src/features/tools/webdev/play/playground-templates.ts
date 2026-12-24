import { msg } from "@/i18n/msg";
import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import type { Lang } from "./playground-core";

/**
 * Starter templates for the HTML, CSS & JS playground: common UI pieces and
 * small apps, each a working, accessible example built from plain HTML, CSS
 * and JavaScript with no libraries, images or network requests. Content and
 * brand names are invented. Every template renders meaningful HTML before its
 * script runs, so gallery thumbnails (scripts off) show the real design.
 */
export type PlayTemplate = TemplateMeta & Record<Lang, string>;

const BASE = `*, *::before, *::after { box-sizing: border-box; }
body {
  margin: 0;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: #1d1d1f;
  line-height: 1.5;
}`;

export const PLAY_TEMPLATES: PlayTemplate[] = [
  {
    id: "landing-hero",
    name: "Landing page hero",
    group: msg("Pages"),
    description: "Headline, sub-copy, two calls to action and a product mock-up.",
    tags: ["hero", "marketing", "saas", "homepage"],
    html: `<header class="nav">
  <strong class="logo">Tidewell</strong>
  <nav><a href="#">Features</a><a href="#">Pricing</a><a href="#">Docs</a></nav>
  <a class="btn small" href="#">Sign in</a>
</header>
<section class="hero">
  <div class="copy">
    <p class="eyebrow">New · Shared inboxes</p>
    <h1>Answer every customer from one calm inbox.</h1>
    <p class="lead">Tidewell brings email, chat and forms together so your team replies faster and nothing slips through.</p>
    <div class="actions">
      <a class="btn" href="#">Start free trial</a>
      <a class="btn ghost" href="#">Watch a 2-min demo</a>
    </div>
    <p class="fine">Free for 14 days · No card needed</p>
  </div>
  <div class="mock" aria-hidden="true">
    <div class="bar"><i></i><i></i><i></i></div>
    <div class="row"><b></b><span></span></div>
    <div class="row active"><b></b><span></span></div>
    <div class="row"><b></b><span></span></div>
    <div class="row"><b></b><span></span></div>
  </div>
</section>`,
    css: `${BASE}
body { background: #f6f7fb; }
.nav { display: flex; align-items: center; gap: 24px; padding: 18px 6vw; }
.logo { font-size: 20px; letter-spacing: -0.02em; }
.nav nav { display: flex; gap: 18px; margin-right: auto; }
.nav nav a { color: #444; text-decoration: none; font-size: 14px; }
.hero { display: grid; grid-template-columns: 1.1fr 1fr; gap: 48px; align-items: center; padding: 48px 6vw 72px; }
.eyebrow { display: inline-block; background: #e7e3ff; color: #4b2fd6; font-weight: 700; font-size: 12px; padding: 4px 10px; border-radius: 99px; margin: 0; }
h1 { font-size: clamp(32px, 5vw, 54px); line-height: 1.05; letter-spacing: -0.03em; margin: 14px 0; }
.lead { font-size: 18px; color: #555; max-width: 34ch; }
.actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px; }
.btn { background: #4b2fd6; color: white; text-decoration: none; font-weight: 700; padding: 12px 20px; border-radius: 10px; }
.btn.small { padding: 8px 14px; font-size: 14px; }
.btn.ghost { background: white; color: #1d1d1f; border: 1px solid #d6d6e0; }
.fine { color: #888; font-size: 13px; }
.mock { background: white; border-radius: 16px; box-shadow: 0 30px 60px -20px rgba(40, 30, 120, 0.35); padding: 14px; }
.bar { display: flex; gap: 6px; margin-bottom: 12px; }
.bar i { width: 10px; height: 10px; border-radius: 50%; background: #e4e4ec; }
.row { display: flex; gap: 12px; align-items: center; padding: 12px; border-radius: 10px; }
.row b { width: 34px; height: 34px; border-radius: 50%; background: #dcd6ff; }
.row span { flex: 1; height: 10px; border-radius: 5px; background: #ececf3; }
.row.active { background: #f1eeff; }
@media (max-width: 720px) { .hero { grid-template-columns: 1fr; } .nav nav { display: none; } .nav .btn { margin-left: auto; } }`,
    js: `document.querySelectorAll("a[href='#']").forEach((a) =>
  a.addEventListener("click", (e) => {
    e.preventDefault();
    console.log("Clicked:", a.textContent.trim());
  })
);`,
  },
  {
    id: "responsive-navbar",
    name: "Responsive navbar",
    group: msg("Pages"),
    description: "Top navigation that collapses into an accessible menu button on phones.",
    tags: ["menu", "hamburger", "header", "mobile"],
    html: `<header class="site">
  <a class="brand" href="#">Orchard<span>&amp;</span>Oak</a>
  <button class="toggle" aria-expanded="false" aria-controls="menu">Menu</button>
  <nav id="menu" class="menu">
    <a href="#" aria-current="page">Home</a>
    <a href="#">Shop</a>
    <a href="#">Journal</a>
    <a href="#">About</a>
    <a class="cta" href="#">Book a visit</a>
  </nav>
</header>
<main><h1>Resize the preview</h1><p>Below 680 px the links fold into a menu button.</p></main>`,
    css: `${BASE}
.site { display: flex; align-items: center; justify-content: space-between; padding: 14px 24px; border-bottom: 1px solid #eee; position: relative; }
.brand { font-weight: 800; font-size: 20px; color: #234; text-decoration: none; }
.brand span { color: #c2410c; margin: 0 2px; }
.menu { display: flex; gap: 6px; align-items: center; }
.menu a { color: #333; text-decoration: none; padding: 8px 12px; border-radius: 8px; }
.menu a:hover, .menu a[aria-current] { background: #fef3e7; color: #c2410c; }
.menu .cta { background: #234; color: white; }
.toggle { display: none; font: inherit; font-weight: 700; border: 1px solid #ccc; background: white; border-radius: 8px; padding: 6px 12px; }
main { padding: 32px 24px; }
@media (max-width: 680px) {
  .toggle { display: block; }
  .menu { display: none; position: absolute; top: 100%; left: 0; right: 0; flex-direction: column; align-items: stretch; background: white; padding: 8px 16px 16px; border-bottom: 1px solid #eee; }
  .menu.open { display: flex; }
}`,
    js: `const toggle = document.querySelector(".toggle");
const menu = document.getElementById("menu");
toggle.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
  toggle.textContent = open ? "Close" : "Menu";
});`,
  },
  {
    id: "pricing-table",
    name: "Pricing table",
    group: msg("Pages"),
    description: "Three plans with a monthly/yearly switch and a highlighted plan.",
    tags: ["plans", "saas", "billing", "toggle"],
    html: `<section class="pricing">
  <h1>Simple pricing</h1>
  <div class="switch" role="group" aria-label="Billing period">
    <button aria-pressed="true" data-period="month">Monthly</button>
    <button aria-pressed="false" data-period="year">Yearly <em>save 20%</em></button>
  </div>
  <div class="plans">
    <article class="plan"><h2>Starter</h2><p class="price"><b data-month="0" data-year="0">₹0</b>/mo</p><ul><li>1 project</li><li>Community support</li><li>Basic analytics</li></ul><button>Get started</button></article>
    <article class="plan pop"><span class="badge">Most popular</span><h2>Team</h2><p class="price"><b data-month="499" data-year="399">₹499</b>/mo</p><ul><li>Unlimited projects</li><li>Priority email support</li><li>Advanced analytics</li><li>Team roles</li></ul><button>Start trial</button></article>
    <article class="plan"><h2>Business</h2><p class="price"><b data-month="1499" data-year="1199">₹1,499</b>/mo</p><ul><li>Everything in Team</li><li>Single sign-on</li><li>Audit log</li><li>Dedicated manager</li></ul><button>Contact sales</button></article>
  </div>
</section>`,
    css: `${BASE}
body { background: #0f172a; color: #e2e8f0; }
.pricing { max-width: 980px; margin: 0 auto; padding: 40px 20px; text-align: center; }
h1 { font-size: 36px; margin: 0 0 16px; color: white; }
.switch { display: inline-flex; background: #1e293b; border-radius: 99px; padding: 4px; }
.switch button { font: inherit; border: 0; background: none; color: #cbd5e1; padding: 8px 16px; border-radius: 99px; cursor: pointer; }
.switch button[aria-pressed="true"] { background: white; color: #0f172a; font-weight: 700; }
.switch em { font-style: normal; color: #22c55e; font-size: 12px; }
.plans { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-top: 32px; text-align: left; }
.plan { background: #1e293b; border-radius: 16px; padding: 24px; position: relative; border: 1px solid #334155; display: flex; flex-direction: column; }
.plan h2 { margin: 0; font-size: 18px; color: white; }
.price b { font-size: 40px; color: white; }
.plan ul { padding-left: 18px; flex: 1; }
.plan button { font: inherit; font-weight: 700; padding: 10px; border-radius: 10px; border: 1px solid #475569; background: transparent; color: white; cursor: pointer; }
.pop { border-color: #a78bfa; box-shadow: 0 0 0 1px #a78bfa, 0 20px 40px -20px #7c3aed; }
.pop button { background: #7c3aed; border-color: #7c3aed; }
.badge { position: absolute; top: -12px; right: 16px; background: #a78bfa; color: #1e1b4b; font-weight: 700; font-size: 12px; padding: 3px 10px; border-radius: 99px; }`,
    js: `const fmt = new Intl.NumberFormat("en-IN");
document.querySelectorAll(".switch button").forEach((btn) =>
  btn.addEventListener("click", () => {
    document.querySelectorAll(".switch button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    const period = btn.dataset.period;
    document.querySelectorAll(".price b").forEach((b) => (b.textContent = "₹" + fmt.format(Number(b.dataset[period]))));
    console.log("Billing period:", period);
  })
);`,
  },
  {
    id: "card-grid",
    name: "Card grid",
    group: msg("Components"),
    description: "Responsive auto-fit grid of article cards with tags and hover lift.",
    tags: ["grid", "cards", "blog", "responsive"],
    html: `<main class="wrap">
  <h1>From the journal</h1>
  <div class="grid">
    <article class="card"><div class="art a1"></div><span class="tag">Design</span><h2>Choosing a type scale that works</h2><p>Five steps from body text to display sizes, with real examples.</p></article>
    <article class="card"><div class="art a2"></div><span class="tag">Engineering</span><h2>Caching without surprises</h2><p>What to cache, for how long, and how to invalidate it safely.</p></article>
    <article class="card"><div class="art a3"></div><span class="tag">Product</span><h2>Writing release notes people read</h2><p>Lead with the benefit, show the change, link the details.</p></article>
    <article class="card"><div class="art a4"></div><span class="tag">Research</span><h2>Five-user tests, revisited</h2><p>When small usability studies are enough, and when they are not.</p></article>
    <article class="card"><div class="art a5"></div><span class="tag">Design</span><h2>Accessible colour in charts</h2><p>Contrast, patterns and labels that survive greyscale printing.</p></article>
    <article class="card"><div class="art a6"></div><span class="tag">Culture</span><h2>Running calmer stand-ups</h2><p>Fifteen minutes, three questions, and a parking lot.</p></article>
  </div>
</main>`,
    css: `${BASE}
body { background: #fafaf7; }
.wrap { max-width: 1040px; margin: 0 auto; padding: 32px 20px; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; }
.card { background: white; border-radius: 14px; overflow: hidden; border: 1px solid #eceae3; transition: transform .2s, box-shadow .2s; padding-bottom: 16px; }
.card:hover { transform: translateY(-4px); box-shadow: 0 16px 30px -18px rgba(0, 0, 0, .35); }
.art { height: 130px; }
.a1 { background: linear-gradient(135deg, #fde68a, #f97316); }
.a2 { background: linear-gradient(135deg, #a5f3fc, #2563eb); }
.a3 { background: radial-gradient(circle at 30% 30%, #fbcfe8, #db2777); }
.a4 { background: repeating-linear-gradient(45deg, #bbf7d0 0 12px, #4ade80 12px 24px); }
.a5 { background: conic-gradient(from 90deg, #c4b5fd, #7c3aed, #c4b5fd); }
.a6 { background: linear-gradient(160deg, #e7e5e4, #78716c); }
.tag { display: inline-block; margin: 14px 16px 0; font-size: 12px; font-weight: 700; color: #7c3aed; }
.card h2 { font-size: 18px; margin: 4px 16px; line-height: 1.25; }
.card p { margin: 6px 16px 0; color: #666; font-size: 14px; }`,
    js: "",
  },
  {
    id: "portfolio",
    name: "Portfolio page",
    group: msg("Pages"),
    description: "One-page personal portfolio with intro, selected work and contact.",
    tags: ["personal", "cv", "freelancer", "showcase"],
    html: `<header class="intro">
  <div class="avatar" aria-hidden="true">NS</div>
  <h1>Hi, I'm Nisha. I design and build friendly web apps.</h1>
  <p>Freelance front-end developer in Kochi. Currently taking projects for early 2027.</p>
  <a class="btn" href="#contact">Get in touch</a>
</header>
<section class="work">
  <h2>Selected work</h2>
  <div class="items">
    <a class="item" href="#"><div class="shot s1"></div><b>Clinic booking app</b><span>React · Accessibility audit</span></a>
    <a class="item" href="#"><div class="shot s2"></div><b>Farmers' market site</b><span>Static site · Payments</span></a>
    <a class="item" href="#"><div class="shot s3"></div><b>Fitness tracker</b><span>PWA · Offline sync</span></a>
  </div>
</section>
<footer id="contact"><h2>Let's work together</h2><p>nisha@example.com · Kochi, India</p></footer>`,
    css: `${BASE}
body { background: #fffdf8; }
.intro, .work, footer { max-width: 860px; margin: 0 auto; padding: 40px 24px; }
.avatar { width: 64px; height: 64px; border-radius: 50%; background: #1f2937; color: #fde68a; display: grid; place-items: center; font-weight: 800; font-size: 22px; }
h1 { font-size: clamp(28px, 4.4vw, 44px); line-height: 1.1; letter-spacing: -0.02em; max-width: 20ch; }
.intro p { color: #555; font-size: 18px; }
.btn { display: inline-block; background: #1f2937; color: white; padding: 10px 18px; border-radius: 99px; text-decoration: none; font-weight: 700; }
.items { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 18px; }
.item { color: inherit; text-decoration: none; }
.shot { height: 150px; border-radius: 12px; margin-bottom: 8px; }
.s1 { background: linear-gradient(135deg, #bfdbfe, #6366f1); }
.s2 { background: linear-gradient(135deg, #fef08a, #65a30d); }
.s3 { background: linear-gradient(135deg, #fecaca, #e11d48); }
.item b { display: block; }
.item span { color: #777; font-size: 14px; }
footer { border-top: 1px solid #eee; }`,
    js: "",
  },
  {
    id: "blog-article",
    name: "Blog article",
    group: msg("Pages"),
    description: "Readable long-form layout with byline, pull quote, code and figure.",
    tags: ["article", "typography", "reading", "post"],
    html: `<article class="post">
  <p class="kicker">Engineering · 6 min read</p>
  <h1>How we cut our page load time in half</h1>
  <p class="byline">By Arjun Menon · 3 December 2026</p>
  <p>Our product page took 4.2 seconds to become usable on a mid-range phone. Here is what we changed, in order of impact, and what we would do differently next time.</p>
  <h2>1. Ship less JavaScript</h2>
  <p>The biggest win was removing a date library we used in exactly one place. Native <code>Intl.DateTimeFormat</code> did the same job.</p>
  <pre><code>const fmt = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" });
fmt.format(new Date()); // "3 Dec 2026"</code></pre>
  <blockquote>Measure on the slowest device your customers actually use, not on your laptop.</blockquote>
  <h2>2. Size images for the screen</h2>
  <p>Serving images at the width they are displayed, in a modern format, saved 900 KB on the first view.</p>
  <figure><div class="fig"></div><figcaption>Load time before and after, median of 50 runs.</figcaption></figure>
</article>`,
    css: `${BASE}
body { background: white; }
.post { max-width: 680px; margin: 0 auto; padding: 40px 22px; font-family: Georgia, "Times New Roman", serif; font-size: 19px; line-height: 1.7; color: #222; }
.kicker, .byline, h1, h2, figcaption { font-family: system-ui, sans-serif; }
.kicker { color: #0e7490; font-weight: 700; font-size: 13px; text-transform: uppercase; letter-spacing: .1em; margin: 0; }
h1 { font-size: 40px; line-height: 1.1; margin: 8px 0; letter-spacing: -0.02em; }
.byline { color: #777; font-size: 14px; }
h2 { font-size: 22px; margin-top: 32px; }
code { font-family: ui-monospace, Menlo, monospace; font-size: .85em; background: #f1f5f9; padding: 1px 5px; border-radius: 4px; }
pre { background: #0f172a; color: #e2e8f0; padding: 16px; border-radius: 10px; overflow-x: auto; font-size: 14px; line-height: 1.5; }
pre code { background: none; padding: 0; color: inherit; }
blockquote { margin: 28px 0; padding-left: 18px; border-left: 4px solid #0e7490; font-size: 23px; font-style: italic; color: #0e7490; }
.fig { height: 180px; border-radius: 10px; background: linear-gradient(90deg, #fca5a5 0 70%, #f1f5f9 70%) top / 100% 40% no-repeat, linear-gradient(90deg, #86efac 0 35%, #f1f5f9 35%) bottom / 100% 40% no-repeat; }
figcaption { font-size: 13px; color: #777; margin-top: 6px; }`,
    js: "",
  },
  {
    id: "not-found-404",
    name: "404 page",
    group: msg("Pages"),
    description: "Friendly not-found page with search and helpful links.",
    tags: ["error", "404", "not found"],
    html: `<main class="nf">
  <p class="code" aria-hidden="true">4<span>0</span>4</p>
  <h1>This page wandered off</h1>
  <p>The link may be broken, or the page may have moved. Try a search or head back home.</p>
  <form class="search" role="search"><label class="sr" for="q">Search</label><input id="q" placeholder="Search the site"><button>Search</button></form>
  <nav><a href="#">Home</a> · <a href="#">Help centre</a> · <a href="#">Contact us</a></nav>
</main>`,
    css: `${BASE}
body { min-height: 100vh; display: grid; place-items: center; background: #fef9ec; }
.nf { text-align: center; padding: 24px; max-width: 520px; }
.code { font-size: 120px; font-weight: 900; margin: 0; line-height: 1; color: #1f2937; letter-spacing: -0.05em; }
.code span { display: inline-block; color: #f59e0b; animation: spin 6s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
h1 { margin: 8px 0; }
p { color: #555; }
.search { display: flex; gap: 8px; margin: 20px 0; }
.search input { flex: 1; font: inherit; padding: 10px 12px; border: 1px solid #ccc; border-radius: 10px; }
.search button { font: inherit; font-weight: 700; padding: 10px 16px; border: 0; border-radius: 10px; background: #1f2937; color: white; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
nav a { color: #b45309; }
@media (prefers-reduced-motion: reduce) { .code span { animation: none; } }`,
    js: `document.querySelector(".search").addEventListener("submit", (e) => {
  e.preventDefault();
  console.log("Search for:", document.getElementById("q").value);
});`,
  },
  {
    id: "dashboard-stats",
    name: "Dashboard stat cards",
    group: msg("Components"),
    description: "KPI tiles with trends and a small CSS bar chart, built from data in JS.",
    tags: ["admin", "kpi", "analytics", "chart"],
    html: `<main class="dash">
  <h1>Overview <small>Last 30 days</small></h1>
  <div class="stats" id="stats">
    <div class="stat"><span>Revenue</span><b>₹8,42,000</b><em class="up">▲ 12.4%</em></div>
    <div class="stat"><span>Orders</span><b>1,926</b><em class="up">▲ 6.1%</em></div>
    <div class="stat"><span>Refunds</span><b>38</b><em class="down">▼ 2.0%</em></div>
    <div class="stat"><span>Avg. order</span><b>₹437</b><em class="up">▲ 5.8%</em></div>
  </div>
  <section class="panel"><h2>Orders per week</h2><div class="bars" id="bars"><div style="--h:55%"><span>W1</span></div><div style="--h:68%"><span>W2</span></div><div style="--h:61%"><span>W3</span></div><div style="--h:84%"><span>W4</span></div></div></section>
</main>`,
    css: `${BASE}
body { background: #f1f5f9; }
.dash { max-width: 980px; margin: 0 auto; padding: 24px 20px; }
h1 small { font-size: 14px; color: #64748b; font-weight: 500; }
.stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; }
.stat { background: white; border-radius: 12px; padding: 16px; border: 1px solid #e2e8f0; }
.stat span { color: #64748b; font-size: 13px; }
.stat b { display: block; font-size: 26px; margin: 4px 0; }
.stat em { font-style: normal; font-size: 13px; font-weight: 700; }
.up { color: #16a34a; } .down { color: #dc2626; }
.panel { background: white; border-radius: 12px; padding: 16px; margin-top: 14px; border: 1px solid #e2e8f0; }
.panel h2 { font-size: 15px; margin: 0 0 12px; }
.bars { display: flex; align-items: flex-end; gap: 14px; height: 160px; border-bottom: 1px solid #cbd5e1; padding-bottom: 2px; margin-bottom: 22px; }
.bars div { flex: 1; height: var(--h); background: linear-gradient(#60a5fa, #2563eb); border-radius: 6px 6px 0 0; position: relative; }
.bars span { position: absolute; bottom: -20px; left: 0; right: 0; text-align: center; font-size: 12px; color: #64748b; }`,
    js: `// Swap in your own numbers: the bars are rebuilt from this array.
const weekly = [412, 505, 451, 558];
const max = Math.max(...weekly);
document.getElementById("bars").innerHTML = weekly
  .map((v, i) => \`<div style="--h:\${(v / max) * 100}%" title="\${v} orders"><span>W\${i + 1}</span></div>\`)
  .join("");
console.table(weekly.map((orders, i) => ({ week: i + 1, orders })));`,
  },
  {
    id: "login-form",
    name: "Login form",
    group: msg("Forms"),
    description: "Centred sign-in card with show-password toggle and remember me.",
    tags: ["sign in", "auth", "password", "form"],
    html: `<main class="auth">
  <form class="card" id="login" novalidate>
    <h1>Welcome back</h1>
    <p class="sub">Sign in to continue to Tidewell.</p>
    <label for="email">Email</label>
    <input id="email" type="email" autocomplete="email" placeholder="you@example.com" required>
    <label for="pw">Password</label>
    <div class="pw"><input id="pw" type="password" autocomplete="current-password" required><button type="button" id="show" aria-pressed="false">Show</button></div>
    <div class="row"><label class="check"><input type="checkbox"> Remember me</label><a href="#">Forgot password?</a></div>
    <button class="primary">Sign in</button>
    <p class="msg" role="status" id="msg"></p>
  </form>
</main>`,
    css: `${BASE}
body { min-height: 100vh; display: grid; place-items: center; background: linear-gradient(135deg, #e0e7ff, #fae8ff); }
.card { width: min(380px, 92vw); background: white; padding: 28px; border-radius: 18px; box-shadow: 0 20px 50px -20px rgba(60, 40, 140, .4); }
h1 { margin: 0; font-size: 24px; }
.sub { color: #666; margin: 4px 0 18px; }
label { display: block; font-weight: 600; font-size: 14px; margin: 12px 0 6px; }
input[type=email], .pw input { width: 100%; font: inherit; padding: 10px 12px; border: 1px solid #ccc; border-radius: 10px; }
input:focus { outline: 2px solid #6d28d9; outline-offset: 1px; }
.pw { display: flex; gap: 6px; }
.pw button { font: inherit; font-size: 13px; border: 1px solid #ccc; background: white; border-radius: 10px; padding: 0 12px; }
.row { display: flex; justify-content: space-between; align-items: center; margin: 14px 0; font-size: 14px; }
.check { display: flex; gap: 6px; align-items: center; margin: 0; font-weight: 400; }
.row a { color: #6d28d9; }
.primary { width: 100%; font: inherit; font-weight: 700; padding: 11px; border: 0; border-radius: 10px; background: #6d28d9; color: white; cursor: pointer; }
.msg { min-height: 1.5em; font-size: 14px; color: #b91c1c; margin: 10px 0 0; }`,
    js: `const show = document.getElementById("show");
const pw = document.getElementById("pw");
show.addEventListener("click", () => {
  const visible = pw.type === "password";
  pw.type = visible ? "text" : "password";
  show.textContent = visible ? "Hide" : "Show";
  show.setAttribute("aria-pressed", String(visible));
});
document.getElementById("login").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("email");
  const msg = document.getElementById("msg");
  if (!email.validity.valid) msg.textContent = "Enter a valid email address.";
  else if (pw.value.length < 8) msg.textContent = "Passwords are at least 8 characters.";
  else { msg.style.color = "#15803d"; msg.textContent = "Signed in (demo only, nothing is sent)."; }
  console.log("Login attempt for", email.value);
});`,
  },
  {
    id: "signup-validation",
    name: "Sign-up with validation",
    group: msg("Forms"),
    description: "Registration form with live field checks and a password strength meter.",
    tags: ["register", "validation", "password strength", "form"],
    html: `<form class="signup" id="form" novalidate>
  <h1>Create your account</h1>
  <div class="field"><label for="name">Full name</label><input id="name" required minlength="2"><small></small></div>
  <div class="field"><label for="email">Email</label><input id="email" type="email" required><small></small></div>
  <div class="field"><label for="phone">Mobile (10 digits)</label><input id="phone" inputmode="numeric" pattern="[6-9][0-9]{9}" required><small></small></div>
  <div class="field"><label for="pw">Password</label><input id="pw" type="password" required minlength="8"><div class="meter"><i id="bar"></i></div><small id="pwhint">Use 8+ characters with a number and a symbol.</small></div>
  <label class="check"><input type="checkbox" id="terms" required> I agree to the terms</label>
  <button>Create account</button>
</form>`,
    css: `${BASE}
body { background: #f8fafc; padding: 24px; }
.signup { max-width: 420px; margin: 0 auto; background: white; padding: 24px; border-radius: 16px; border: 1px solid #e2e8f0; }
h1 { margin-top: 0; font-size: 22px; }
.field { margin-bottom: 14px; }
label { display: block; font-weight: 600; font-size: 14px; margin-bottom: 4px; }
input:not([type=checkbox]) { width: 100%; font: inherit; padding: 9px 11px; border: 1px solid #cbd5e1; border-radius: 9px; }
.field.bad input { border-color: #dc2626; }
.field.ok input { border-color: #16a34a; }
small { display: block; min-height: 1.3em; font-size: 12.5px; color: #64748b; }
.field.bad small { color: #dc2626; }
.meter { height: 6px; background: #e2e8f0; border-radius: 3px; margin-top: 6px; overflow: hidden; }
.meter i { display: block; height: 100%; width: 0; transition: width .2s, background .2s; }
.check { display: flex; gap: 8px; font-weight: 400; margin: 6px 0 16px; }
button { width: 100%; font: inherit; font-weight: 700; padding: 11px; border: 0; border-radius: 10px; background: #0f766e; color: white; }`,
    js: `const messages = {
  name: "Enter your full name.",
  email: "Enter an email like name@example.com.",
  phone: "Enter a 10-digit mobile number starting 6-9.",
  pw: "At least 8 characters.",
};
function check(input) {
  const field = input.closest(".field");
  if (!field) return input.checkValidity();
  const ok = input.checkValidity();
  field.classList.toggle("bad", !ok && input.value !== "");
  field.classList.toggle("ok", ok);
  if (input.id !== "pw") field.querySelector("small").textContent = ok || !input.value ? "" : messages[input.id];
  return ok;
}
function strength(pw) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  return score;
}
const bar = document.getElementById("bar");
document.getElementById("pw").addEventListener("input", (e) => {
  const s = strength(e.target.value);
  bar.style.width = s * 20 + "%";
  bar.style.background = ["#dc2626", "#dc2626", "#f59e0b", "#f59e0b", "#16a34a", "#16a34a"][s];
  document.getElementById("pwhint").textContent = ["Too short", "Weak", "Fair", "Good", "Strong", "Very strong"][s];
});
document.querySelectorAll(".field input").forEach((i) => i.addEventListener("input", () => check(i)));
document.getElementById("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const all = [...document.querySelectorAll(".field input")].map(check).every(Boolean);
  const terms = document.getElementById("terms").checked;
  console.log(all && terms ? "Valid: ready to submit" : "Fix the highlighted fields", { terms });
});`,
  },
  {
    id: "contact-form",
    name: "Contact form",
    group: msg("Forms"),
    description: "Two-column contact section with details, topic select and character count.",
    tags: ["contact", "enquiry", "message", "form"],
    html: `<section class="contact">
  <div class="info">
    <h1>Talk to us</h1>
    <p>Questions about an order, a partnership or press? We reply within one working day.</p>
    <ul><li><b>Email</b> hello@example.com</li><li><b>Phone</b> +91 80 0000 0000</li><li><b>Hours</b> Mon–Fri, 9:30–6:30</li></ul>
  </div>
  <form id="f">
    <div class="two"><label>Name<input name="name" required></label><label>Email<input name="email" type="email" required></label></div>
    <label>Topic<select name="topic"><option>Order help</option><option>Partnership</option><option>Press</option><option>Something else</option></select></label>
    <label>Message<textarea id="m" name="message" rows="5" maxlength="500" required></textarea></label>
    <div class="foot"><span id="count">0 / 500</span><button>Send message</button></div>
  </form>
</section>`,
    css: `${BASE}
body { background: #fdf8f3; }
.contact { max-width: 940px; margin: 0 auto; padding: 32px 20px; display: grid; grid-template-columns: 1fr 1.4fr; gap: 32px; }
h1 { margin-top: 0; font-size: 32px; }
.info ul { list-style: none; padding: 0; }
.info li { padding: 8px 0; border-bottom: 1px solid #eadfd3; }
.info b { display: inline-block; width: 60px; color: #9a3412; }
form { background: white; padding: 20px; border-radius: 16px; border: 1px solid #eadfd3; }
label { display: block; font-weight: 600; font-size: 14px; margin-bottom: 12px; }
input, select, textarea { display: block; width: 100%; margin-top: 4px; font: inherit; padding: 9px 11px; border: 1px solid #d6c7b8; border-radius: 9px; background: white; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.foot { display: flex; justify-content: space-between; align-items: center; }
#count { color: #888; font-size: 13px; }
button { font: inherit; font-weight: 700; padding: 10px 18px; border: 0; border-radius: 10px; background: #9a3412; color: white; }
@media (max-width: 680px) { .contact, .two { grid-template-columns: 1fr; } }`,
    js: `const m = document.getElementById("m");
m.addEventListener("input", () => (document.getElementById("count").textContent = m.value.length + " / 500"));
document.getElementById("f").addEventListener("submit", (e) => {
  e.preventDefault();
  console.log("Form data:", Object.fromEntries(new FormData(e.target)));
});`,
  },
  {
    id: "faq-accordion",
    name: "FAQ accordion",
    group: msg("Components"),
    description: "Accessible accordion built on details/summary with one-open-at-a-time.",
    tags: ["accordion", "faq", "details", "collapse"],
    html: `<section class="faq">
  <h1>Frequently asked questions</h1>
  <details open><summary>How long does delivery take?</summary><p>Orders inside city limits arrive in 1–2 days; elsewhere in 3–5 working days. You get a tracking link by SMS.</p></details>
  <details><summary>Can I return an item?</summary><p>Yes, within 10 days of delivery if it is unused and in its original packing. Refunds reach your account in 5–7 days.</p></details>
  <details><summary>Do you offer cash on delivery?</summary><p>Cash on delivery is available on orders up to ₹5,000.</p></details>
  <details><summary>How do I change my address?</summary><p>Open Orders, choose the order and tap Change address before it is dispatched.</p></details>
</section>`,
    css: `${BASE}
body { background: #f0fdf4; padding: 24px; }
.faq { max-width: 680px; margin: 0 auto; }
details { background: white; border: 1px solid #bbf7d0; border-radius: 12px; margin-bottom: 10px; padding: 0 16px; }
summary { cursor: pointer; font-weight: 700; padding: 14px 0; list-style: none; display: flex; justify-content: space-between; gap: 12px; }
summary::-webkit-details-marker { display: none; }
summary::after { content: "+"; font-size: 22px; line-height: 1; color: #15803d; transition: transform .2s; }
details[open] summary::after { transform: rotate(45deg); }
details p { margin: 0 0 14px; color: #444; }`,
    js: `// Keep only one answer open at a time.
const items = document.querySelectorAll("details");
items.forEach((d) =>
  d.addEventListener("toggle", () => {
    if (d.open) items.forEach((other) => other !== d && (other.open = false));
  })
);`,
  },
  {
    id: "modal-dialog",
    name: "Modal dialog",
    group: msg("Components"),
    description: "Native <dialog> confirmation with backdrop, Esc to close and focus return.",
    tags: ["modal", "dialog", "popup", "confirm"],
    html: `<main class="page">
  <h1>Project settings</h1>
  <p>Deleting a project removes its files for everyone.</p>
  <button id="open" class="danger">Delete project…</button>
  <p id="result" role="status"></p>
</main>
<dialog id="dlg" aria-labelledby="dlg-title">
  <form method="dialog">
    <h2 id="dlg-title">Delete “Website redesign”?</h2>
    <p>This can't be undone. 42 files and 3 boards will be removed.</p>
    <div class="actions"><button value="cancel" autofocus>Cancel</button><button value="delete" class="danger">Delete</button></div>
  </form>
</dialog>`,
    css: `${BASE}
.page { padding: 32px; }
button { font: inherit; font-weight: 600; padding: 9px 16px; border-radius: 9px; border: 1px solid #ccc; background: white; cursor: pointer; }
.danger { background: #dc2626; color: white; border-color: #dc2626; }
dialog { border: 0; border-radius: 16px; padding: 24px; width: min(420px, 92vw); box-shadow: 0 30px 60px -20px rgba(0, 0, 0, .4); }
dialog::backdrop { background: rgba(15, 23, 42, .55); backdrop-filter: blur(2px); }
dialog h2 { margin-top: 0; font-size: 20px; }
.actions { display: flex; justify-content: flex-end; gap: 8px; }`,
    js: `const dlg = document.getElementById("dlg");
document.getElementById("open").addEventListener("click", () => dlg.showModal());
dlg.addEventListener("close", () => {
  document.getElementById("result").textContent = dlg.returnValue === "delete" ? "Project deleted (demo)." : "Cancelled.";
  console.log("Dialog closed with:", dlg.returnValue);
});`,
  },
  {
    id: "tabs",
    name: "Tabs",
    group: msg("Components"),
    description: "ARIA tabs with arrow-key navigation, following the WAI-ARIA pattern.",
    tags: ["tabs", "tablist", "aria", "keyboard"],
    html: `<div class="tabs">
  <div role="tablist" aria-label="Plan details">
    <button role="tab" id="t1" aria-selected="true" aria-controls="p1">Overview</button>
    <button role="tab" id="t2" aria-selected="false" aria-controls="p2" tabindex="-1">Features</button>
    <button role="tab" id="t3" aria-selected="false" aria-controls="p3" tabindex="-1">Reviews</button>
  </div>
  <section role="tabpanel" id="p1" aria-labelledby="t1"><h2>Overview</h2><p>A planner for small teams: tasks, calendars and notes in one place.</p></section>
  <section role="tabpanel" id="p2" aria-labelledby="t2" hidden><h2>Features</h2><ul><li>Recurring tasks</li><li>Shared calendars</li><li>Offline mode</li></ul></section>
  <section role="tabpanel" id="p3" aria-labelledby="t3" hidden><h2>Reviews</h2><p>“Finally, one app instead of four.” · 4.7 out of 5 from 1,200 ratings</p></section>
</div>`,
    css: `${BASE}
body { padding: 28px; background: #fafafa; }
.tabs { max-width: 620px; margin: 0 auto; }
[role=tablist] { display: flex; gap: 4px; border-bottom: 2px solid #e5e5e5; }
[role=tab] { font: inherit; font-weight: 600; background: none; border: 0; padding: 10px 16px; border-bottom: 3px solid transparent; margin-bottom: -2px; color: #666; cursor: pointer; }
[role=tab][aria-selected=true] { color: #0f172a; border-bottom-color: #f97316; }
[role=tab]:focus-visible { outline: 2px solid #f97316; outline-offset: 2px; }
[role=tabpanel] { background: white; padding: 18px 20px; border-radius: 0 0 12px 12px; }`,
    js: `const tabs = [...document.querySelectorAll("[role=tab]")];
function select(tab) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  });
  tab.focus();
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => select(t));
  t.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") select(tabs[(i + 1) % tabs.length]);
    if (e.key === "ArrowLeft") select(tabs[(i - 1 + tabs.length) % tabs.length]);
    if (e.key === "Home") select(tabs[0]);
    if (e.key === "End") select(tabs[tabs.length - 1]);
  });
});`,
  },
  {
    id: "toast-notifications",
    name: "Toast notifications",
    group: msg("Components"),
    description: "Stacked success, warning and error toasts that dismiss themselves.",
    tags: ["toast", "snackbar", "alert", "notification"],
    html: `<main class="page">
  <h1>Toasts</h1>
  <div class="buttons">
    <button data-kind="success">Save changes</button>
    <button data-kind="warning">Low storage</button>
    <button data-kind="error">Upload failed</button>
  </div>
</main>
<div class="toasts" aria-live="polite">
  <div class="toast success"><b>Saved</b><span>Your changes are live.</span></div>
</div>`,
    css: `${BASE}
.page { padding: 32px; }
.buttons { display: flex; flex-wrap: wrap; gap: 8px; }
button { font: inherit; font-weight: 600; padding: 9px 14px; border-radius: 9px; border: 1px solid #ccc; background: white; cursor: pointer; }
.toasts { position: fixed; right: 16px; bottom: 16px; display: flex; flex-direction: column; gap: 8px; width: min(320px, calc(100vw - 32px)); }
.toast { background: #111827; color: white; border-radius: 12px; padding: 12px 14px; border-left: 5px solid; display: flex; flex-direction: column; animation: in .25s ease-out; box-shadow: 0 12px 24px -12px rgba(0, 0, 0, .5); }
.toast span { color: #cbd5e1; font-size: 14px; }
.success { border-color: #22c55e; } .warning { border-color: #f59e0b; } .error { border-color: #ef4444; }
.toast.out { animation: out .2s ease-in forwards; }
@keyframes in { from { transform: translateY(12px); opacity: 0; } }
@keyframes out { to { transform: translateX(30px); opacity: 0; } }`,
    js: `const text = {
  success: ["Saved", "Your changes are live."],
  warning: ["Almost full", "You have used 92% of your storage."],
  error: ["Upload failed", "The file is larger than 25 MB."],
};
const box = document.querySelector(".toasts");
function toast(kind) {
  const el = document.createElement("div");
  el.className = "toast " + kind;
  el.innerHTML = "<b>" + text[kind][0] + "</b><span>" + text[kind][1] + "</span>";
  box.append(el);
  setTimeout(() => {
    el.classList.add("out");
    el.addEventListener("animationend", () => el.remove());
  }, 3000);
}
document.querySelectorAll("button[data-kind]").forEach((b) => b.addEventListener("click", () => toast(b.dataset.kind)));
setTimeout(() => box.firstElementChild?.remove(), 3000);`,
  },
  {
    id: "timeline",
    name: "Timeline",
    group: msg("Components"),
    description: "Vertical timeline for company history, roadmaps or order tracking.",
    tags: ["history", "roadmap", "steps", "tracking"],
    html: `<section class="tl">
  <h1>Our story</h1>
  <ol>
    <li><time>2019</time><h2>Started in a garage</h2><p>Two friends, one 3D printer and a lot of broken prototypes.</p></li>
    <li><time>2021</time><h2>First 1,000 customers</h2><p>Word of mouth from maker communities carried us to four cities.</p></li>
    <li><time>2023</time><h2>Opened our workshop</h2><p>A 4,000 sq ft space with a public maker evening every Thursday.</p></li>
    <li class="now"><time>2026</time><h2>Going national</h2><p>Same-week delivery to 120 cities, and a repair programme for every product.</p></li>
  </ol>
</section>`,
    css: `${BASE}
body { background: #fffbeb; padding: 24px; }
.tl { max-width: 620px; margin: 0 auto; }
ol { list-style: none; padding: 0; margin: 0; position: relative; }
ol::before { content: ""; position: absolute; left: 11px; top: 6px; bottom: 6px; width: 2px; background: #fcd34d; }
li { position: relative; padding: 0 0 22px 40px; }
li::before { content: ""; position: absolute; left: 4px; top: 4px; width: 16px; height: 16px; border-radius: 50%; background: white; border: 3px solid #f59e0b; }
li.now::before { background: #f59e0b; box-shadow: 0 0 0 5px #fde68a; }
time { font-weight: 800; color: #b45309; font-size: 14px; }
h2 { margin: 2px 0; font-size: 18px; }
p { margin: 0; color: #555; }`,
    js: "",
  },
  {
    id: "image-gallery-lightbox",
    name: "Gallery with lightbox",
    group: msg("Components"),
    description: "Masonry-style gallery that opens a keyboard-friendly lightbox.",
    tags: ["gallery", "lightbox", "photos", "grid"],
    html: `<main class="g">
  <h1>Gallery</h1>
  <div class="grid">
    <button class="tile t1" aria-label="Sunrise">Sunrise</button>
    <button class="tile t2 tall" aria-label="Forest">Forest</button>
    <button class="tile t3" aria-label="Lagoon">Lagoon</button>
    <button class="tile t4" aria-label="Dunes">Dunes</button>
    <button class="tile t5 wide" aria-label="Aurora">Aurora</button>
    <button class="tile t6" aria-label="Harbour">Harbour</button>
  </div>
</main>
<div class="lb" hidden role="dialog" aria-modal="true" aria-label="Image viewer">
  <button class="close" aria-label="Close">×</button>
  <button class="prev" aria-label="Previous">‹</button>
  <div class="big"></div>
  <button class="next" aria-label="Next">›</button>
</div>`,
    css: `${BASE}
body { background: #111; color: white; }
.g { max-width: 960px; margin: 0 auto; padding: 24px 16px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); grid-auto-rows: 140px; gap: 10px; }
.tile { border: 0; border-radius: 10px; color: white; font: inherit; font-weight: 700; display: flex; align-items: flex-end; padding: 10px; cursor: zoom-in; text-shadow: 0 1px 3px rgba(0, 0, 0, .5); }
.tall { grid-row: span 2; } .wide { grid-column: span 2; }
.t1 { background: linear-gradient(160deg, #fde68a, #f97316 60%, #7c2d12); }
.t2 { background: linear-gradient(180deg, #86efac, #166534); }
.t3 { background: radial-gradient(circle at 30% 70%, #67e8f9, #0e7490); }
.t4 { background: linear-gradient(170deg, #fef3c7 30%, #d97706); }
.t5 { background: linear-gradient(120deg, #0f172a, #22c55e, #a855f7, #0f172a); }
.t6 { background: linear-gradient(180deg, #bae6fd 45%, #1e3a8a 45%); }
.lb { position: fixed; inset: 0; background: rgba(0, 0, 0, .9); display: grid; grid-template-columns: 60px 1fr 60px; align-items: center; }
.lb[hidden] { display: none; }
.big { height: 70vh; border-radius: 12px; display: flex; align-items: flex-end; padding: 16px; font-size: 24px; font-weight: 800; }
.lb button { background: none; border: 0; color: white; font-size: 40px; cursor: pointer; }
.close { position: absolute; top: 8px; right: 16px; }`,
    js: `const tiles = [...document.querySelectorAll(".tile")];
const lb = document.querySelector(".lb");
const big = lb.querySelector(".big");
let index = 0;
let opener = null;
function show(i) {
  index = (i + tiles.length) % tiles.length;
  big.style.background = getComputedStyle(tiles[index]).backgroundImage;
  big.textContent = tiles[index].textContent;
}
tiles.forEach((t, i) => t.addEventListener("click", () => { opener = t; show(i); lb.hidden = false; lb.querySelector(".close").focus(); }));
function close() { lb.hidden = true; opener?.focus(); }
lb.querySelector(".close").onclick = close;
lb.querySelector(".prev").onclick = () => show(index - 1);
lb.querySelector(".next").onclick = () => show(index + 1);
document.addEventListener("keydown", (e) => {
  if (lb.hidden) return;
  if (e.key === "Escape") close();
  if (e.key === "ArrowLeft") show(index - 1);
  if (e.key === "ArrowRight") show(index + 1);
});`,
  },
  {
    id: "dark-mode-toggle",
    name: "Dark mode toggle",
    group: msg("Components"),
    description: "Theme switch with CSS variables that follows the system setting by default.",
    tags: ["theme", "dark mode", "css variables", "switch"],
    html: `<main class="page">
  <header><h1>Settings</h1>
    <label class="switch"><input type="checkbox" id="dark" role="switch"><span></span> Dark mode</label>
  </header>
  <div class="card"><h2>Notifications</h2><p>Choose what we email you about. You can change this at any time.</p></div>
  <div class="card"><h2>Privacy</h2><p>Your profile is visible to your team only.</p></div>
</main>`,
    css: `${BASE}
:root { --bg: #f8fafc; --card: #ffffff; --text: #0f172a; --muted: #64748b; --accent: #2563eb; }
:root.dark { --bg: #0b1120; --card: #111827; --text: #e5e7eb; --muted: #94a3b8; --accent: #60a5fa; }
body { background: var(--bg); color: var(--text); transition: background .25s, color .25s; }
.page { max-width: 640px; margin: 0 auto; padding: 28px 20px; }
header { display: flex; justify-content: space-between; align-items: center; }
.card { background: var(--card); border-radius: 14px; padding: 16px 18px; margin-bottom: 12px; border: 1px solid color-mix(in srgb, var(--muted) 25%, transparent); }
.card p { color: var(--muted); margin-bottom: 0; }
.switch { display: flex; align-items: center; gap: 8px; cursor: pointer; font-weight: 600; }
.switch input { position: absolute; opacity: 0; }
.switch span { width: 44px; height: 24px; border-radius: 99px; background: #cbd5e1; position: relative; transition: background .2s; }
.switch span::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: white; transition: transform .2s; }
.switch input:checked + span { background: var(--accent); }
.switch input:checked + span::after { transform: translateX(20px); }
.switch input:focus-visible + span { outline: 2px solid var(--accent); outline-offset: 2px; }`,
    js: `const box = document.getElementById("dark");
const prefersDark = matchMedia("(prefers-color-scheme: dark)").matches;
function apply(dark) {
  document.documentElement.classList.toggle("dark", dark);
  box.checked = dark;
}
apply(prefersDark);
box.addEventListener("change", () => {
  apply(box.checked);
  console.log("Theme:", box.checked ? "dark" : "light");
});`,
  },
  {
    id: "todo-app",
    name: "To-do app",
    group: msg("Apps"),
    description: "Add, complete, filter and delete tasks, with a live remaining count.",
    tags: ["todo", "tasks", "list", "crud"],
    html: `<main class="todo">
  <h1>Today</h1>
  <form id="add"><label class="sr" for="new">New task</label><input id="new" placeholder="Add a task and press Enter" autocomplete="off"><button>Add</button></form>
  <ul id="list">
    <li><label><input type="checkbox" checked> Reply to the landlord</label><button aria-label="Delete">×</button></li>
    <li><label><input type="checkbox"> Book train tickets</label><button aria-label="Delete">×</button></li>
    <li><label><input type="checkbox"> Buy groceries</label><button aria-label="Delete">×</button></li>
  </ul>
  <footer><span id="left">2 left</span><div class="filters"><button data-f="all" aria-pressed="true">All</button><button data-f="open" aria-pressed="false">Open</button><button data-f="done" aria-pressed="false">Done</button></div></footer>
</main>`,
    css: `${BASE}
body { background: #eef2ff; padding: 24px; }
.todo { max-width: 460px; margin: 0 auto; background: white; border-radius: 18px; padding: 20px; box-shadow: 0 16px 40px -24px rgba(49, 46, 129, .5); }
h1 { margin-top: 0; }
form { display: flex; gap: 8px; }
form input { flex: 1; font: inherit; padding: 10px 12px; border: 1px solid #c7d2fe; border-radius: 10px; }
form button { font: inherit; font-weight: 700; border: 0; border-radius: 10px; padding: 0 16px; background: #4f46e5; color: white; }
ul { list-style: none; padding: 0; margin: 14px 0; }
li { display: flex; align-items: center; justify-content: space-between; padding: 10px 4px; border-bottom: 1px solid #eef2ff; }
li label { display: flex; gap: 10px; align-items: center; cursor: pointer; }
li:has(input:checked) label { text-decoration: line-through; color: #94a3b8; }
li button { border: 0; background: none; font-size: 20px; color: #94a3b8; cursor: pointer; }
footer { display: flex; justify-content: space-between; align-items: center; font-size: 14px; color: #64748b; }
.filters button { font: inherit; border: 0; background: none; padding: 4px 8px; border-radius: 6px; cursor: pointer; }
.filters button[aria-pressed=true] { background: #eef2ff; color: #4338ca; font-weight: 700; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }`,
    js: `const list = document.getElementById("list");
let filter = "all";
function refresh() {
  const items = [...list.children];
  items.forEach((li) => {
    const done = li.querySelector("input").checked;
    li.hidden = (filter === "open" && done) || (filter === "done" && !done);
  });
  const left = items.filter((li) => !li.querySelector("input").checked).length;
  document.getElementById("left").textContent = left + (left === 1 ? " task left" : " tasks left");
}
function add(text) {
  const li = document.createElement("li");
  li.innerHTML = '<label><input type="checkbox"> </label><button aria-label="Delete">×</button>';
  li.querySelector("label").append(text);
  list.append(li);
}
document.getElementById("add").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("new");
  if (input.value.trim()) add(input.value.trim());
  input.value = "";
  refresh();
});
list.addEventListener("click", (e) => { if (e.target.matches("li > button")) { e.target.parentElement.remove(); refresh(); } });
list.addEventListener("change", refresh);
document.querySelectorAll("[data-f]").forEach((b) => b.addEventListener("click", () => {
  filter = b.dataset.f;
  document.querySelectorAll("[data-f]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  refresh();
}));
refresh();`,
  },
  {
    id: "calculator",
    name: "Calculator",
    group: msg("Apps"),
    description: "Four-function calculator with keyboard support and no eval().",
    tags: ["calculator", "math", "keypad"],
    html: `<main class="calc" aria-label="Calculator">
  <output id="screen" aria-live="polite">0</output>
  <div class="keys">
    <button data-k="C" class="fn">C</button><button data-k="±" class="fn">±</button><button data-k="%" class="fn">%</button><button data-k="/" class="op">÷</button>
    <button data-k="7">7</button><button data-k="8">8</button><button data-k="9">9</button><button data-k="*" class="op">×</button>
    <button data-k="4">4</button><button data-k="5">5</button><button data-k="6">6</button><button data-k="-" class="op">−</button>
    <button data-k="1">1</button><button data-k="2">2</button><button data-k="3">3</button><button data-k="+" class="op">+</button>
    <button data-k="0" class="zero">0</button><button data-k=".">.</button><button data-k="=" class="op">=</button>
  </div>
</main>`,
    css: `${BASE}
body { min-height: 100vh; display: grid; place-items: center; background: #1c1917; }
.calc { width: 280px; background: #292524; border-radius: 24px; padding: 18px; box-shadow: 0 30px 60px -20px #000; }
output { display: block; text-align: right; color: white; font-size: 44px; font-weight: 300; padding: 12px 6px; overflow: hidden; text-overflow: ellipsis; }
.keys { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
button { height: 56px; border-radius: 50%; border: 0; font: inherit; font-size: 22px; background: #44403c; color: white; cursor: pointer; }
button:active { filter: brightness(1.3); }
.fn { background: #a8a29e; color: #1c1917; }
.op { background: #f59e0b; }
.zero { grid-column: span 2; border-radius: 28px; text-align: left; padding-left: 24px; }`,
    js: `const screen = document.getElementById("screen");
let current = "0", stored = null, op = null, fresh = false;
const ops = { "+": (a, b) => a + b, "-": (a, b) => a - b, "*": (a, b) => a * b, "/": (a, b) => (b === 0 ? NaN : a / b) };
const show = (v) => (screen.textContent = Number.isFinite(+v) ? String(+(+v).toPrecision(12)) : "Error");
function press(k) {
  if (/^[0-9]$/.test(k)) { current = fresh || current === "0" ? k : current + k; fresh = false; }
  else if (k === ".") { if (fresh) { current = "0"; fresh = false; } if (!current.includes(".")) current += "."; }
  else if (k === "C") { current = "0"; stored = null; op = null; }
  else if (k === "±") current = String(-current);
  else if (k === "%") current = String(+current / 100);
  else if (k in ops) { if (op && !fresh) current = String(ops[op](stored, +current)); stored = +current; op = k; fresh = true; }
  else if (k === "=" && op) { current = String(ops[op](stored, +current)); console.log(stored, op, "=", current); op = null; fresh = true; }
  show(current);
}
document.querySelectorAll("[data-k]").forEach((b) => b.addEventListener("click", () => press(b.dataset.k)));
document.addEventListener("keydown", (e) => {
  const k = e.key === "Enter" ? "=" : e.key === "Escape" ? "C" : e.key;
  if (/^[0-9.+\\-*/=%C]$/.test(k)) press(k);
});`,
  },
  {
    id: "countdown-timer",
    name: "Countdown timer",
    group: msg("Apps"),
    description: "Live countdown to a date, for launches, sales and events.",
    tags: ["countdown", "timer", "launch", "event"],
    html: `<main class="cd">
  <p class="eyebrow">Winter sale starts in</p>
  <div class="units" id="units">
    <div><b>12</b><span>days</span></div><div><b>08</b><span>hours</span></div><div><b>45</b><span>minutes</span></div><div><b>09</b><span>seconds</span></div>
  </div>
  <p class="when" id="when">Change the target date in the JS tab.</p>
</main>`,
    css: `${BASE}
body { min-height: 100vh; display: grid; place-items: center; background: radial-gradient(circle at 50% 0%, #312e81, #0b1020 70%); color: white; }
.cd { text-align: center; padding: 20px; }
.eyebrow { letter-spacing: .3em; text-transform: uppercase; color: #a5b4fc; font-size: 13px; }
.units { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
.units div { background: rgba(255, 255, 255, .08); border: 1px solid rgba(255, 255, 255, .15); border-radius: 14px; width: 92px; padding: 14px 0; }
.units b { display: block; font-size: 40px; font-variant-numeric: tabular-nums; }
.units span { font-size: 12px; color: #c7d2fe; text-transform: uppercase; letter-spacing: .12em; }
.when { color: #a5b4fc; font-size: 14px; }`,
    js: `// Set your own date and time here.
const target = new Date(Date.now() + 12 * 864e5 + 8 * 36e5 + 45 * 6e4);
document.getElementById("when").textContent = "Target: " + target.toLocaleString();
const pad = (n) => String(n).padStart(2, "0");
function tick() {
  let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
  const parts = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
  document.querySelectorAll("#units b").forEach((b, i) => (b.textContent = pad(parts[i])));
  if (s === 0) { clearInterval(timer); console.log("Countdown finished"); }
}
const timer = setInterval(tick, 1000);
tick();`,
  },
  {
    id: "quiz-app",
    name: "Quiz app",
    group: msg("Apps"),
    description: "Multiple-choice quiz with instant feedback, score and restart.",
    tags: ["quiz", "mcq", "education", "game"],
    html: `<main class="quiz">
  <p class="progress" id="progress">Question 1 of 3</p>
  <h1 id="q">Which planet is known as the Red Planet?</h1>
  <div class="answers" id="answers"><button>Venus</button><button>Mars</button><button>Jupiter</button><button>Mercury</button></div>
  <p class="feedback" id="feedback" role="status"></p>
  <button class="next" id="next" disabled>Next</button>
</main>`,
    css: `${BASE}
body { background: #ecfeff; padding: 24px; }
.quiz { max-width: 520px; margin: 0 auto; background: white; border-radius: 18px; padding: 24px; border: 2px solid #164e63; box-shadow: 6px 6px 0 #164e63; }
.progress { color: #0e7490; font-weight: 700; font-size: 13px; margin: 0; }
h1 { font-size: 22px; }
.answers { display: grid; gap: 8px; }
.answers button { font: inherit; text-align: left; padding: 12px 14px; border-radius: 10px; border: 2px solid #cffafe; background: #f0fdff; cursor: pointer; }
.answers button.right { background: #dcfce7; border-color: #16a34a; }
.answers button.wrong { background: #fee2e2; border-color: #dc2626; }
.feedback { min-height: 1.5em; font-weight: 600; }
.next { font: inherit; font-weight: 700; padding: 10px 18px; border-radius: 10px; border: 0; background: #164e63; color: white; }
.next:disabled { opacity: .4; }`,
    js: `const questions = [
  { q: "Which planet is known as the Red Planet?", a: ["Venus", "Mars", "Jupiter", "Mercury"], right: 1 },
  { q: "What is the boiling point of water at sea level?", a: ["90 °C", "100 °C", "110 °C", "120 °C"], right: 1 },
  { q: "Which gas do plants absorb from the air?", a: ["Oxygen", "Nitrogen", "Carbon dioxide", "Helium"], right: 2 },
];
let i = 0, score = 0;
const $ = (id) => document.getElementById(id);
function render() {
  const item = questions[i];
  $("progress").textContent = "Question " + (i + 1) + " of " + questions.length;
  $("q").textContent = item.q;
  $("feedback").textContent = "";
  $("next").disabled = true;
  $("answers").innerHTML = "";
  item.a.forEach((text, n) => {
    const b = document.createElement("button");
    b.textContent = text;
    b.onclick = () => {
      [...$("answers").children].forEach((x, k) => { x.disabled = true; if (k === item.right) x.classList.add("right"); });
      if (n === item.right) { score++; $("feedback").textContent = "Correct!"; } else { b.classList.add("wrong"); $("feedback").textContent = "Not quite."; }
      $("next").disabled = false;
    };
    $("answers").append(b);
  });
}
$("next").onclick = () => {
  i++;
  if (i < questions.length) return render();
  $("q").textContent = "You scored " + score + " out of " + questions.length;
  $("answers").innerHTML = "";
  $("feedback").textContent = "";
  $("next").textContent = "Play again";
  $("next").onclick = () => location.reload();
  console.log("Final score", score);
};
render();`,
  },
  {
    id: "css-loaders",
    name: "CSS loaders & animation",
    group: msg("Effects"),
    description: "Six pure-CSS loading spinners that respect reduced motion.",
    tags: ["spinner", "loader", "keyframes", "animation"],
    html: `<main class="grid">
  <div class="cell"><div class="ring"></div><span>Ring</span></div>
  <div class="cell"><div class="dots"><i></i><i></i><i></i></div><span>Dots</span></div>
  <div class="cell"><div class="bars"><i></i><i></i><i></i><i></i></div><span>Bars</span></div>
  <div class="cell"><div class="pulse"></div><span>Pulse</span></div>
  <div class="cell"><div class="flip"></div><span>Flip</span></div>
  <div class="cell"><div class="progress"><i></i></div><span>Progress</span></div>
</main>`,
    css: `${BASE}
body { background: #0f172a; color: #cbd5e1; min-height: 100vh; display: grid; place-items: center; }
.grid { display: grid; grid-template-columns: repeat(3, 140px); gap: 16px; }
.cell { height: 120px; background: #1e293b; border-radius: 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; font-size: 13px; }
.ring { width: 40px; height: 40px; border-radius: 50%; border: 4px solid #334155; border-top-color: #38bdf8; animation: spin .8s linear infinite; }
.dots, .bars { display: flex; gap: 6px; align-items: flex-end; height: 32px; }
.dots i { width: 10px; height: 10px; border-radius: 50%; background: #f472b6; animation: bounce .9s ease-in-out infinite; }
.bars i { width: 6px; height: 100%; background: #a3e635; animation: grow 1s ease-in-out infinite; transform-origin: bottom; }
.dots i:nth-child(2), .bars i:nth-child(2) { animation-delay: .15s; }
.dots i:nth-child(3), .bars i:nth-child(3) { animation-delay: .3s; }
.bars i:nth-child(4) { animation-delay: .45s; }
.pulse { width: 36px; height: 36px; border-radius: 50%; background: #f59e0b; animation: pulse 1.2s ease-out infinite; }
.flip { width: 32px; height: 32px; background: #a78bfa; animation: flip 1.2s ease-in-out infinite; }
.progress { width: 90px; height: 6px; background: #334155; border-radius: 3px; overflow: hidden; }
.progress i { display: block; width: 40%; height: 100%; background: #38bdf8; animation: slide 1.2s ease-in-out infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes bounce { 50% { transform: translateY(-14px); } }
@keyframes grow { 50% { transform: scaleY(.3); } }
@keyframes pulse { from { transform: scale(.6); opacity: 1; } to { transform: scale(1.4); opacity: 0; } }
@keyframes flip { 50% { transform: perspective(80px) rotateY(180deg); } 100% { transform: perspective(80px) rotateY(180deg) rotateX(180deg); } }
@keyframes slide { from { transform: translateX(-100%); } to { transform: translateX(250%); } }
@media (max-width: 480px) { .grid { grid-template-columns: repeat(2, 130px); } }
@media (prefers-reduced-motion: reduce) { * { animation-duration: 3s !important; } }`,
    js: "",
  },
  {
    id: "email-signature",
    name: "Email signature",
    group: msg("Email"),
    description: "Table-based signature with inline styles that survives Gmail and Outlook.",
    tags: ["signature", "email", "html email", "outlook"],
    html: `<!-- Email clients ignore <style> tags, so every style here is inline. Copy from the preview into your mail settings. -->
<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#333333;line-height:1.4;">
  <tr>
    <td style="padding-right:14px;border-right:3px solid #0f766e;vertical-align:top;">
      <table cellpadding="0" cellspacing="0" border="0"><tr><td style="width:64px;height:64px;background:#0f766e;border-radius:32px;color:#ffffff;font-size:24px;font-weight:bold;text-align:center;vertical-align:middle;">RS</td></tr></table>
    </td>
    <td style="padding-left:14px;vertical-align:top;">
      <div style="font-size:16px;font-weight:bold;color:#111111;">Rhea Saldanha</div>
      <div style="color:#0f766e;font-weight:bold;">Head of Partnerships · Tidewell</div>
      <div style="margin-top:6px;">
        <a href="tel:+910000000000" style="color:#333333;text-decoration:none;">+91 00000 00000</a> ·
        <a href="mailto:rhea@example.com" style="color:#333333;text-decoration:none;">rhea@example.com</a>
      </div>
      <div><a href="https://example.com" style="color:#0f766e;">example.com</a> · Bengaluru, India</div>
      <div style="margin-top:8px;font-size:11px;color:#888888;">Please consider the environment before printing this email.</div>
    </td>
  </tr>
</table>`,
    css: `body { padding: 24px; background: #ffffff; }`,
    js: "",
  },
  {
    id: "kanban-board",
    name: "Kanban board",
    group: msg("Apps"),
    description: "Three-column board with native drag and drop between columns.",
    tags: ["kanban", "drag and drop", "board", "trello-like"],
    html: `<main class="board">
  <section class="col" data-col="todo"><h2>To do</h2>
    <div class="card" draggable="true">Write launch email</div>
    <div class="card" draggable="true">Update pricing page</div>
  </section>
  <section class="col" data-col="doing"><h2>In progress</h2>
    <div class="card" draggable="true">Fix checkout bug</div>
  </section>
  <section class="col" data-col="done"><h2>Done</h2>
    <div class="card" draggable="true">Design new logo</div>
  </section>
</main>`,
    css: `${BASE}
body { background: #f5f5f4; padding: 20px; }
.board { display: grid; grid-template-columns: repeat(3, minmax(180px, 1fr)); gap: 14px; overflow-x: auto; }
.col { background: #e7e5e4; border-radius: 14px; padding: 12px; min-height: 260px; }
.col.over { outline: 2px dashed #57534e; }
h2 { font-size: 14px; text-transform: uppercase; letter-spacing: .08em; margin: 0 0 10px; color: #44403c; }
.card { background: white; border-radius: 10px; padding: 10px 12px; margin-bottom: 8px; box-shadow: 0 1px 2px rgba(0, 0, 0, .12); cursor: grab; }
.card.dragging { opacity: .5; }
[data-col=done] .card { text-decoration: line-through; color: #78716c; }`,
    js: `let dragged = null;
document.querySelectorAll(".card").forEach((c) => {
  c.addEventListener("dragstart", () => { dragged = c; c.classList.add("dragging"); });
  c.addEventListener("dragend", () => c.classList.remove("dragging"));
});
document.querySelectorAll(".col").forEach((col) => {
  col.addEventListener("dragover", (e) => { e.preventDefault(); col.classList.add("over"); });
  col.addEventListener("dragleave", () => col.classList.remove("over"));
  col.addEventListener("drop", (e) => {
    e.preventDefault();
    col.classList.remove("over");
    if (dragged) { col.append(dragged); console.log("Moved", JSON.stringify(dragged.textContent), "to", col.dataset.col); }
  });
});`,
  },
];

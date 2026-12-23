import type { TemplateMeta } from "@/features/tools/kit/templates/TemplateGallery";
import { msg } from "@/i18n/msg";

/**
 * Printable label layouts drawn around the barcode: product labels, shelf tags,
 * shipping labels, asset tags, badges, tickets… The barcode itself is never
 * restyled: it sits on its own white panel with its quiet zone, so it scans
 * exactly as the plain barcode does. Sizes are in millimetres.
 */
export type LabelField = "title" | "subtitle" | "detail" | "price" | "footer";
export type LabelLayout = "stack" | "price" | "ship" | "side" | "tag" | "badge" | "stub" | "card" | "bin";
export type LabelFont = "sans" | "serif" | "mono" | "condensed";

export type LabelTemplate = TemplateMeta & {
  layout: LabelLayout;
  /** Width and height in mm. */
  w: number;
  h: number;
  bg: string;
  fg: string;
  accent: string;
  accentText: string;
  font: LabelFont;
  /** Corner radius in mm. */
  radius: number;
  border?: boolean;
  /** Fields this layout shows, with the input label and sample text. */
  fields: Partial<Record<LabelField, { label: string; sample: string; multiline?: boolean }>>;
};

export const FIELD_ORDER: LabelField[] = ["title", "subtitle", "detail", "price", "footer"];

const t = (x: Omit<LabelTemplate, "radius"> & { radius?: number }): LabelTemplate => ({ radius: 2, ...x });

export const LABEL_TEMPLATES: LabelTemplate[] = [
  // ── Retail ──
  t({ id: "product-label", name: "Product label", group: msg("Retail"), description: "50 × 30 mm sticker with name, variant and price for packs and jars.", tags: ["sticker", "pack"], layout: "stack", w: 50, h: 30, bg: "#ffffff", fg: "#15112e", accent: "#15112e", accentText: "#ffffff", font: "sans", fields: { title: { label: msg("Product"), sample: "Wildflower Honey" }, subtitle: { label: msg("Variant"), sample: "Raw · 250 g" }, price: { label: msg("Price"), sample: "₹349" } } }),
  t({ id: "shelf-tag", name: "Shelf price tag", group: msg("Retail"), description: "60 × 35 mm shelf-edge tag with a big price and unit price.", tags: ["shelf", "price", "supermarket"], layout: "price", w: 60, h: 35, bg: "#ffffff", fg: "#111827", accent: "#facc15", accentText: "#111827", font: "sans", radius: 1, fields: { price: { label: msg("Price"), sample: "₹89" }, title: { label: msg("Product"), sample: "Basmati Rice Premium" }, subtitle: { label: msg("Size"), sample: "1 kg pack" }, footer: { label: msg("Unit price"), sample: "₹89 per kg" } } }),
  t({ id: "sale-tag", name: "Sale shelf tag", group: msg("Retail"), description: "Red offer tag with the new price and what it was before.", tags: ["sale", "offer", "discount"], layout: "price", w: 60, h: 35, bg: "#ffffff", fg: "#111827", accent: "#b91c1c", accentText: "#ffffff", font: "condensed", radius: 1, fields: { price: { label: msg("Sale price"), sample: "₹499" }, title: { label: msg("Product"), sample: "Cotton Bath Towel" }, subtitle: { label: msg("Was"), sample: "Was ₹799 · Save 37%" }, footer: { label: msg("Offer ends"), sample: "Offer ends Sunday" } } }),
  t({ id: "bakery-label", name: "Bakery and deli label", group: msg("Retail"), description: "Warm label with baked-on and best-before dates for fresh food.", tags: ["food", "use by", "best before"], layout: "stack", w: 60, h: 40, bg: "#fffbeb", fg: "#451a03", accent: "#92400e", accentText: "#fffbeb", font: "serif", fields: { title: { label: msg("Product"), sample: "Sourdough Loaf" }, subtitle: { label: msg("Ingredients note"), sample: "Contains wheat. Baked today." }, detail: { label: msg("Dates"), sample: "Best before 12 Dec" }, price: { label: msg("Price"), sample: "₹180" } } }),
  t({ id: "clothing-tag", name: "Clothing hang tag", group: msg("Retail"), description: "Tall swing tag with a punched hole for garments and accessories.", tags: ["fashion", "apparel", "swing tag"], layout: "tag", w: 50, h: 90, bg: "#fafaf9", fg: "#1c1917", accent: "#1c1917", accentText: "#fafaf9", font: "serif", radius: 3, fields: { title: { label: msg("Brand"), sample: "NORTH LOOM" }, subtitle: { label: msg("Item"), sample: "Linen Shirt · M" }, price: { label: msg("Price"), sample: "₹1,899" } } }),
  t({ id: "jewellery-tag", name: "Jewellery tag", group: msg("Retail"), description: "Slim hang tag for rings, chains and small accessories.", tags: ["jewelry", "small", "boutique"], layout: "tag", w: 30, h: 60, bg: "#ffffff", fg: "#3b0764", accent: "#6b21a8", accentText: "#ffffff", font: "serif", radius: 4, fields: { title: { label: msg("Piece"), sample: "Silver Hoop" }, subtitle: { label: msg("Metal"), sample: "925 · 4.2 g" }, price: { label: msg("Price"), sample: "₹2,450" } } }),
  t({ id: "coupon", name: "Coupon with stub", group: msg("Retail"), description: "Tear-off coupon with the offer, terms and a scannable stub.", tags: ["voucher", "discount", "promo"], layout: "stub", w: 120, h: 50, bg: "#ffffff", fg: "#14532d", accent: "#15803d", accentText: "#ffffff", font: "sans", fields: { title: { label: msg("Offer"), sample: "10% OFF YOUR NEXT VISIT" }, subtitle: { label: msg("Shop"), sample: "Green Leaf Grocers" }, detail: { label: msg("Terms"), sample: "Valid till 31 March. One per customer." }, price: { label: msg("Code"), sample: "SAVE10" } } }),

  // ── Shipping & warehouse ──
  t({ id: "shipping-4x6", name: "Shipping label 4 × 6", group: msg("Shipping"), description: "100 × 150 mm parcel label with sender, recipient and service.", tags: ["parcel", "courier", "4x6"], layout: "ship", w: 100, h: 150, bg: "#ffffff", fg: "#000000", accent: "#000000", accentText: "#ffffff", font: "sans", radius: 0, border: true, fields: { title: { label: msg("Ship to"), sample: "Meera Iyer" }, subtitle: { label: msg("Address"), sample: "14 Lake View Road\nIndiranagar, Bengaluru 560038\nKarnataka, India", multiline: true }, detail: { label: msg("From"), sample: "Paper & Pine Studio\n22 Market Street, Pune 411001", multiline: true }, price: { label: msg("Service"), sample: "EXPRESS" }, footer: { label: msg("Reference"), sample: "Order #48213 · 1.2 kg" } } }),
  t({ id: "return-label", name: "Return label", group: msg("Shipping"), description: "Compact 100 × 100 mm label for return parcels.", tags: ["returns", "rma"], layout: "ship", w: 100, h: 100, bg: "#ffffff", fg: "#000000", accent: "#1d4ed8", accentText: "#ffffff", font: "sans", radius: 0, border: true, fields: { title: { label: msg("Return to"), sample: "Returns Desk" }, subtitle: { label: msg("Address"), sample: "Unit 4, Logistics Park\nGurugram 122001", multiline: true }, detail: { label: msg("From"), sample: "Customer name\nCity, PIN", multiline: true }, price: { label: msg("Badge"), sample: "RETURN" }, footer: { label: msg("Reference"), sample: "RMA 2026-0193" } } }),
  t({ id: "inventory-bin", name: "Inventory bin", group: msg("Shipping"), description: "Bold bin or shelf location with a wide barcode for pickers.", tags: ["warehouse", "location", "rack"], layout: "bin", w: 100, h: 50, bg: "#ffffff", fg: "#111111", accent: "#f97316", accentText: "#111111", font: "condensed", radius: 1, fields: { title: { label: msg("Location"), sample: "A-12-03" }, subtitle: { label: msg("Contents"), sample: "M6 bolts · stainless" } } }),
  t({ id: "pallet-label", name: "Pallet label", group: msg("Shipping"), description: "Large 150 × 100 mm pallet sheet with destination and contents.", tags: ["pallet", "logistics", "warehouse"], layout: "bin", w: 150, h: 100, bg: "#ffffff", fg: "#000000", accent: "#0f766e", accentText: "#ffffff", font: "sans", radius: 0, border: true, fields: { title: { label: msg("Destination"), sample: "DOCK 7" }, subtitle: { label: msg("Contents"), sample: "48 cartons · Kitchen towels · 312 kg" } } }),
  t({ id: "carton-label", name: "Carton label", group: msg("Shipping"), description: "Outer-case label with product, quantity and batch.", tags: ["case", "box", "batch"], layout: "side", w: 100, h: 50, bg: "#ffffff", fg: "#111111", accent: "#111111", accentText: "#ffffff", font: "sans", radius: 0, border: true, fields: { subtitle: { label: msg("Header"), sample: "CARTON" }, title: { label: msg("Product"), sample: "Steel Bottles 750 ml" }, detail: { label: msg("Quantity and batch"), sample: "Qty 24 · Batch B-0412" } } }),

  // ── Office & assets ──
  t({ id: "asset-tag", name: "Asset tag", group: msg("Office"), description: "2 × 1 in property tag for laptops, chairs and tools.", tags: ["property", "equipment"], layout: "badge", w: 50.8, h: 25.4, bg: "#f1f5f9", fg: "#0f172a", accent: "#0f172a", accentText: "#f1f5f9", font: "sans", radius: 1.5, fields: { subtitle: { label: msg("Header"), sample: "PROPERTY OF ACME STUDIO" }, title: { label: msg("Asset no."), sample: "ASSET 00127" }, detail: { label: msg("If found"), sample: "If found, call +91 80 4000 1234" } } }),
  t({ id: "it-asset", name: "IT equipment tag", group: msg("Office"), description: "Dark-header tag with the device and support contact.", tags: ["laptop", "it", "device"], layout: "badge", w: 60, h: 35, bg: "#ffffff", fg: "#0f172a", accent: "#1e3a8a", accentText: "#ffffff", font: "sans", radius: 2, fields: { subtitle: { label: msg("Header"), sample: "IT ASSET" }, title: { label: msg("Device"), sample: "MacBook Air 13" }, detail: { label: msg("Support"), sample: "help@acme.example" } } }),
  t({ id: "file-folder", name: "File and folder label", group: msg("Office"), description: "Wide label for case files, binders and archive boxes.", tags: ["archive", "binder", "document"], layout: "side", w: 100, h: 30, bg: "#ffffff", fg: "#1f2937", accent: "#7c3aed", accentText: "#ffffff", font: "serif", radius: 1, fields: { subtitle: { label: msg("Header"), sample: "CASE FILE" }, title: { label: msg("Title"), sample: "Sharma vs Patel" }, detail: { label: msg("Detail"), sample: "Box 14 · 2025–2026" } } }),
  t({ id: "lab-sample", name: "Lab sample", group: msg("Office"), description: "Tiny mono label for tubes, vials and specimen bags.", tags: ["specimen", "tube", "laboratory"], layout: "stack", w: 50, h: 22, bg: "#ffffff", fg: "#000000", accent: "#000000", accentText: "#ffffff", font: "mono", radius: 1, fields: { title: { label: msg("Sample"), sample: "S-0193 PLASMA" }, detail: { label: msg("Collected"), sample: "2026-12-03 09:40" } } }),

  // ── Events, people & libraries ──
  t({ id: "name-badge", name: "Name badge", group: msg("People"), description: "Conference badge with name, company and a check-in barcode.", tags: ["conference", "attendee", "check-in"], layout: "badge", w: 90, h: 60, bg: "#ffffff", fg: "#15112e", accent: "#5b3df5", accentText: "#ffffff", font: "sans", radius: 3, fields: { subtitle: { label: msg("Event"), sample: "PRODUCT SUMMIT 2026" }, title: { label: msg("Name"), sample: "Ananya Rao" }, detail: { label: msg("Company"), sample: "Design Lead · Northwind" } } }),
  t({ id: "visitor-pass", name: "Visitor pass", group: msg("People"), description: "Bright orange VISITOR header so guests stand out at reception.", tags: ["reception", "guest", "security"], layout: "badge", w: 90, h: 60, bg: "#ffffff", fg: "#111827", accent: "#ea580c", accentText: "#111827", font: "condensed", radius: 3, fields: { subtitle: { label: msg("Header"), sample: "VISITOR" }, title: { label: msg("Name"), sample: "Rahul Menon" }, detail: { label: msg("Host and date"), sample: "Host: Priya S · 3 Dec" } } }),
  t({ id: "library-card", name: "Library card", group: msg("People"), description: "Credit-card size member card with a borrower barcode.", tags: ["library", "member", "card"], layout: "card", w: 85.6, h: 54, bg: "#ffffff", fg: "#1e293b", accent: "#0f766e", accentText: "#ffffff", font: "serif", radius: 3, fields: { subtitle: { label: msg("Library"), sample: "Riverside Public Library" }, title: { label: msg("Member"), sample: "Kabir Shah" }, detail: { label: msg("Valid until"), sample: "Valid until Dec 2027" } } }),
  t({ id: "gym-card", name: "Membership card", group: msg("People"), description: "Dark card for gyms, clubs and loyalty programmes.", tags: ["gym", "loyalty", "club"], layout: "card", w: 85.6, h: 54, bg: "#18181b", fg: "#fafafa", accent: "#a3e635", accentText: "#18181b", font: "sans", radius: 3, fields: { subtitle: { label: msg("Club"), sample: "IRONWORKS FITNESS" }, title: { label: msg("Member"), sample: "Zoya Khan" }, detail: { label: msg("Plan"), sample: "Annual · Since 2024" } } }),
  t({ id: "event-ticket", name: "Event ticket", group: msg("People"), description: "Admission ticket with seat details and a tear-off barcode stub.", tags: ["concert", "admission", "seat"], layout: "stub", w: 150, h: 60, bg: "#ffffff", fg: "#1e1b4b", accent: "#4338ca", accentText: "#ffffff", font: "sans", fields: { title: { label: msg("Event"), sample: "JAZZ UNDER THE STARS" }, subtitle: { label: msg("Venue"), sample: "Open Air Theatre, Mumbai" }, detail: { label: msg("Date and time"), sample: "Sat 14 Feb · Gates 6:30 pm" }, price: { label: msg("Seat"), sample: "ROW F · SEAT 12" } } }),
  t({ id: "cloakroom", name: "Cloakroom ticket", group: msg("People"), description: "Small numbered ticket for coat checks, valet and repairs.", tags: ["coat check", "valet", "claim"], layout: "stub", w: 90, h: 45, bg: "#fff7ed", fg: "#431407", accent: "#9a3412", accentText: "#ffffff", font: "condensed", fields: { title: { label: msg("Ticket"), sample: "No. 042" }, subtitle: { label: msg("Place"), sample: "Hotel Lobby Cloakroom" }, price: { label: msg("Note"), sample: "KEEP THIS TICKET" } } }),
  t({ id: "book-label", name: "Library book label", group: msg("People"), description: "Spine-friendly label with call number and the book's barcode.", tags: ["book", "catalogue", "school"], layout: "stack", w: 50, h: 30, bg: "#ffffff", fg: "#1e3a8a", accent: "#1e3a8a", accentText: "#ffffff", font: "serif", fields: { title: { label: msg("Call number"), sample: "823.914 ROW" }, subtitle: { label: msg("Library"), sample: "St. Mary's School Library" } } }),
  t({ id: "luggage-tag", name: "Luggage tag", group: msg("People"), description: "Hang tag with owner name and phone for bags and suitcases.", tags: ["travel", "bag", "suitcase"], layout: "tag", w: 55, h: 100, bg: "#ecfeff", fg: "#083344", accent: "#0e7490", accentText: "#ffffff", font: "sans", radius: 5, fields: { title: { label: msg("Owner"), sample: "Arjun Nair" }, subtitle: { label: msg("Phone"), sample: "+91 98123 45678" }, price: { label: msg("Flight or note"), sample: "BLR → LHR" } } }),
];

export type BarcodeArt = { inner: string; w: number; h: number };
/** Filled in by labelSvg: the barcode's box and its fitted size in mm, in the barcode's own orientation. */
export type LabelInfo = { boxW: number; boxH: number; barcodeW: number; barcodeH: number };
export const newInfo = (): LabelInfo => ({ boxW: 0, boxH: 0, barcodeW: 0, barcodeH: 0 });

/**
 * Bar height (px) that makes a jsbarcode drawing fill a label's barcode box.
 * Bar height never affects scanning; bar width (the X-dimension) does, so the
 * label keeps the width and adapts the height. `extra` is the drawing's
 * height minus its bar height (margins and the human-readable digits).
 */
export const fittedBarHeight = (info: LabelInfo, art: BarcodeArt, barHeight: number) => {
  const extra = art.h - barHeight;
  return Math.round(Math.min(400, Math.max(20, (art.w * info.boxH) / Math.max(1, info.boxW) - extra)));
};

/** Pulls the drawing and its size out of a jsbarcode SVG so it can be nested. */
export function parseBarcodeSvg(svg: string): BarcodeArt | null {
  const open = /^<svg[^>]*>/.exec(svg);
  if (!open) return null;
  const vb = /viewBox="[\d.\s-]*?([\d.]+)\s+([\d.]+)"/.exec(open[0]);
  const w = vb ? Number(vb[1]) : Number(/width="([\d.]+)/.exec(open[0])?.[1]);
  const h = vb ? Number(vb[2]) : Number(/height="([\d.]+)/.exec(open[0])?.[1]);
  if (!w || !h) return null;
  return { inner: svg.slice(open[0].length).replace(/<\/svg>\s*$/, ""), w, h };
}

const FONTS: Record<LabelFont, string> = {
  sans: "'Helvetica Neue', Helvetica, Arial, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace",
  condensed: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
};
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const n = (v: number) => +v.toFixed(2);

/** Builds the label SVG (mm units) for a template, its text and the barcode art. */
export function labelSvg(tpl: LabelTemplate, values: Partial<Record<LabelField, string>>, art: BarcodeArt | null, info?: LabelInfo): string {
  const { w: W, h: H } = tpl;
  const font = FONTS[tpl.font];
  const out: string[] = [];
  const get = (f: LabelField) => (tpl.fields[f] ? (values[f] ?? "").trim() : "");
  const P = Math.max(1.6, Math.min(W, H) * 0.07);

  const text = (x: number, y: number, size: number, s: string, o: { anchor?: "start" | "middle" | "end"; weight?: number; color?: string; maxW?: number; spacing?: number } = {}) => {
    if (!s) return;
    const width = [...s].length * size * (tpl.font === "mono" ? 0.62 : tpl.font === "condensed" ? 0.5 : 0.58);
    const squeeze = o.maxW && width > o.maxW ? ` textLength="${n(o.maxW)}" lengthAdjust="spacingAndGlyphs"` : "";
    out.push(`<text x="${n(x)}" y="${n(y)}" font-family="${font}" font-size="${n(size)}" font-weight="${o.weight ?? 400}" fill="${o.color ?? tpl.fg}" text-anchor="${o.anchor ?? "start"}" dominant-baseline="alphabetic"${o.spacing ? ` letter-spacing="${n(o.spacing)}"` : ""}${squeeze}>${esc(s)}</text>`);
  };
  const lines = (x: number, y: number, size: number, s: string, maxLines: number, o: Parameters<typeof text>[4] = {}) => {
    const list = s.split(/\n/).map((l) => l.trim()).filter(Boolean).slice(0, maxLines);
    list.forEach((l, i) => text(x, y + i * size * 1.25, size, l, o));
    return list.length * size * 1.25;
  };
  const rect = (x: number, y: number, w: number, h: number, fill: string, r = 0) => out.push(`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(r)}" fill="${fill}"/>`);
  /** Fits the barcode inside a box on a white panel (the quiet zone is inside the art). */
  const barcode = (x: number, y: number, w: number, h: number, rotate = false) => {
    if (info) {
      info.boxW = rotate ? h : w;
      info.boxH = rotate ? w : h;
    }
    if (!art || w <= 0 || h <= 0) {
      rect(x, y, w, h, "#ffffff");
      return;
    }
    const aw = rotate ? art.h : art.w;
    const ah = rotate ? art.w : art.h;
    const s = Math.min(w / aw, h / ah);
    const fw = aw * s;
    const fh = ah * s;
    if (info) {
      info.barcodeW = rotate ? fh : fw;
      info.barcodeH = rotate ? fw : fh;
    }
    const fx = x + (w - fw) / 2;
    const fy = y + (h - fh) / 2;
    rect(fx, fy, fw, fh, "#ffffff");
    if (rotate) out.push(`<g transform="translate(${n(fx + fw)} ${n(fy)}) rotate(90)"><svg width="${n(fh)}" height="${n(fw)}" viewBox="0 0 ${art.w} ${art.h}" preserveAspectRatio="xMidYMid meet">${art.inner}</svg></g>`);
    else out.push(`<svg x="${n(fx)}" y="${n(fy)}" width="${n(fw)}" height="${n(fh)}" viewBox="0 0 ${art.w} ${art.h}" preserveAspectRatio="xMidYMid meet">${art.inner}</svg>`);
  };

  rect(0, 0, W, H, tpl.bg, tpl.radius);
  if (tpl.border) out.push(`<rect x="0.4" y="0.4" width="${n(W - 0.8)}" height="${n(H - 0.8)}" rx="${n(Math.max(0, tpl.radius - 0.4))}" fill="none" stroke="${tpl.fg}" stroke-width="0.8"/>`);
  const title = get("title");
  const subtitle = get("subtitle");
  const detail = get("detail");
  const price = get("price");
  const footer = get("footer");
  const inner = W - 2 * P;

  switch (tpl.layout) {
    case "stack": {
      const ts = Math.min(H * 0.16, inner / Math.max(6, title.length * 0.6));
      let y = P + ts * 0.85;
      text(P, y, ts, title, { weight: 700, maxW: price ? inner * 0.68 : inner });
      if (price) text(W - P, y, ts, price, { weight: 800, anchor: "end", maxW: inner * 0.3 });
      if (subtitle) {
        y += ts * 0.95;
        text(P, y, ts * 0.62, subtitle, { maxW: inner, color: tpl.fg });
      }
      const bottom = detail ? H - P - ts * 0.75 : H - P * 0.8;
      barcode(P, y + ts * 0.45, inner, bottom - (y + ts * 0.45));
      if (detail) text(P, H - P * 0.7, ts * 0.6, detail, { maxW: inner, weight: 600 });
      break;
    }
    case "price": {
      const bw = W * 0.4;
      rect(0, 0, bw, H, tpl.accent, tpl.radius);
      rect(bw - tpl.radius, 0, tpl.radius, H, tpl.accent);
      const ps = Math.min(H * 0.34, (bw - 2 * P) / Math.max(2.5, price.length * 0.58));
      text(bw / 2, H * 0.52, ps, price, { anchor: "middle", weight: 800, color: tpl.accentText, maxW: bw - 2 * P });
      if (footer) text(bw / 2, H - P, Math.min(H * 0.09, ps * 0.32), footer, { anchor: "middle", color: tpl.accentText, maxW: bw - 2 * P, weight: 600 });
      const x = bw + P;
      const iw = W - x - P;
      const ts = Math.min(H * 0.13, iw / Math.max(8, title.length * 0.55));
      text(x, P + ts * 0.85, ts, title, { weight: 700, maxW: iw });
      text(x, P + ts * 0.85 + ts * 1.05, ts * 0.7, subtitle, { maxW: iw, weight: 500 });
      const top = P + ts * 2.4;
      barcode(x, top, iw, H - top - P * 0.7);
      break;
    }
    case "ship": {
      const lab = Math.max(2.2, H * 0.022);
      let y = P;
      text(P, y + lab, lab, "FROM", { weight: 700, spacing: 0.3 });
      y += lab * 1.6;
      y += lines(P, y + lab * 1.2, lab * 1.3, detail, 3);
      y += P * 0.5;
      out.push(`<rect x="0" y="${n(y)}" width="${n(W)}" height="0.8" fill="${tpl.fg}"/>`);
      y += P * 0.9;
      text(P, y + lab, lab, "SHIP TO", { weight: 700, spacing: 0.3 });
      if (price) {
        const bs = lab * 1.5;
        const bw2 = Math.min(inner * 0.45, [...price].length * bs * 0.68 + bs * 1.4);
        rect(W - P - bw2, y - bs * 0.2, bw2, bs * 1.8, tpl.accent, 1);
        text(W - P - bw2 / 2, y + bs * 1.05, bs, price, { anchor: "middle", weight: 800, color: tpl.accentText, maxW: bw2 - bs * 0.6 });
      }
      y += lab * 2.2;
      const ns = Math.min(H * 0.06, inner / Math.max(8, title.length * 0.6));
      text(P, y + ns, ns, title, { weight: 800, maxW: inner });
      y += ns * 1.45;
      y += lines(P, y + ns * 0.7, ns * 0.72, subtitle, 4, { maxW: inner });
      y += P * 0.6;
      out.push(`<rect x="0" y="${n(y)}" width="${n(W)}" height="0.8" fill="${tpl.fg}"/>`);
      const fy = footer ? H - P - lab * 1.4 : H - P;
      barcode(P, y + P * 0.8, inner, fy - (y + P * 1.4));
      if (footer) text(W / 2, H - P, lab * 1.25, footer, { anchor: "middle", weight: 700, maxW: inner });
      break;
    }
    case "side": {
      const strip = Math.max(1.5, W * 0.025);
      rect(0, 0, strip, H, tpl.accent);
      const x = strip + P;
      const tw = (W - x) * 0.44;
      const hs = Math.min(H * 0.13, tw / Math.max(6, subtitle.length * 0.62));
      const ts = Math.min(H * 0.2, tw / Math.max(6, title.length * 0.58));
      let y = P + hs;
      text(x, y, hs, subtitle, { weight: 700, spacing: hs * 0.08, maxW: tw, color: tpl.fg });
      y += ts * 1.15;
      text(x, y, ts, title, { weight: 800, maxW: tw });
      text(x, H - P, Math.min(H * 0.12, ts * 0.7), detail, { maxW: tw, weight: 500 });
      const bx = x + tw + P * 0.6;
      barcode(bx, P * 0.6, W - bx - P * 0.6, H - P * 1.2);
      break;
    }
    case "tag": {
      const cx = W / 2;
      const hr = Math.min(W * 0.07, 3);
      rect(0, 0, W, H * 0.24, tpl.accent, tpl.radius);
      rect(0, H * 0.24 - tpl.radius, W, tpl.radius, tpl.accent);
      out.push(`<circle cx="${n(cx)}" cy="${n(P + hr)}" r="${n(hr)}" fill="#ffffff" stroke="${tpl.accentText}" stroke-width="0.4"/>`);
      const ts = Math.min(W * 0.13, inner / Math.max(5, title.length * 0.6));
      text(cx, H * 0.24 - P * 0.6, ts, title, { anchor: "middle", weight: 700, color: tpl.accentText, spacing: ts * 0.06, maxW: inner });
      let y = H * 0.24 + P + ts * 0.8;
      text(cx, y, ts * 0.72, subtitle, { anchor: "middle", maxW: inner });
      y += ts * 1.6;
      const ps = Math.min(W * 0.2, inner / Math.max(3, price.length * 0.6));
      text(cx, y + ps * 0.5, ps, price, { anchor: "middle", weight: 800, maxW: inner });
      const top = y + ps * 1.0;
      barcode(P * 0.6, top, W - P * 1.2, H - top - P);
      break;
    }
    case "badge": {
      const band = H * 0.24;
      rect(0, 0, W, band, tpl.accent, tpl.radius);
      rect(0, band - tpl.radius, W, tpl.radius, tpl.accent);
      const hs = Math.min(band * 0.42, inner / Math.max(6, subtitle.length * 0.62));
      text(W / 2, band / 2 + hs * 0.36, hs, subtitle, { anchor: "middle", weight: 800, color: tpl.accentText, spacing: hs * 0.08, maxW: inner });
      const ts = Math.min(H * 0.15, inner / Math.max(6, title.length * 0.58));
      let y = band + P + ts * 0.8;
      text(W / 2, y, ts, title, { anchor: "middle", weight: 800, maxW: inner });
      y += ts * 0.95;
      text(W / 2, y, ts * 0.55, detail, { anchor: "middle", maxW: inner, weight: 500 });
      const top = y + ts * 0.4;
      barcode(P, top, inner, H - top - P * 0.7);
      break;
    }
    case "stub": {
      const mw = W * 0.68;
      rect(0, 0, Math.max(2, W * 0.02), H, tpl.accent);
      const x = Math.max(2, W * 0.02) + P;
      const iw = mw - x - P;
      const ts = Math.min(H * 0.17, iw / Math.max(8, title.length * 0.58));
      let y = P + ts * 0.9;
      text(x, y, ts, title, { weight: 800, maxW: iw });
      y += ts * 0.95;
      text(x, y, ts * 0.6, subtitle, { maxW: iw, weight: 600 });
      y += ts * 0.8;
      text(x, y, ts * 0.55, detail, { maxW: iw });
      if (price) {
        const ps = Math.min(H * 0.12, ts * 0.8);
        const pw = Math.min(iw, [...price].length * ps * 0.66 + ps * 1.4);
        rect(x, H - P - ps * 1.7, pw, ps * 1.7, tpl.accent, 1);
        text(x + pw / 2, H - P - ps * 0.5, ps, price, { anchor: "middle", weight: 800, color: tpl.accentText, maxW: pw - ps * 0.6, spacing: ps * 0.05 });
      }
      out.push(`<line x1="${n(mw)}" y1="${n(P * 0.4)}" x2="${n(mw)}" y2="${n(H - P * 0.4)}" stroke="${tpl.fg}" stroke-width="0.4" stroke-dasharray="1.2 1"/>`);
      barcode(mw + P * 0.6, P * 0.6, W - mw - P * 1.2, H - P * 1.2, true);
      break;
    }
    case "card": {
      const band = H * 0.26;
      rect(0, 0, W, band, tpl.accent, tpl.radius);
      rect(0, band - tpl.radius, W, tpl.radius, tpl.accent);
      const hs = Math.min(band * 0.36, inner / Math.max(8, subtitle.length * 0.6));
      text(P, band / 2 + hs * 0.36, hs, subtitle, { weight: 700, color: tpl.accentText, maxW: inner, spacing: hs * 0.04 });
      const ts = Math.min(H * 0.12, inner / Math.max(8, title.length * 0.58));
      text(P, band + P + ts * 0.8, ts, title, { weight: 700, maxW: inner * 0.62 });
      text(W - P, band + P + ts * 0.8, ts * 0.5, detail, { anchor: "end", maxW: inner * 0.36 });
      const top = band + P * 1.4 + ts;
      barcode(P, top, inner, H - top - P * 0.7);
      break;
    }
    case "bin": {
      const strip = Math.max(2, W * 0.04);
      rect(0, 0, strip, H, tpl.accent);
      const x = strip + P;
      const iw = W - x - P;
      const ts = Math.min(H * 0.3, iw / Math.max(4, title.length * 0.55));
      text(x, P + ts * 0.82, ts, title, { weight: 800, maxW: iw });
      const ss = Math.min(H * 0.09, iw / Math.max(10, subtitle.length * 0.55));
      text(x, P + ts * 0.82 + ss * 1.5, ss, subtitle, { maxW: iw, weight: 500 });
      const top = P + ts * 0.82 + ss * 2.2;
      barcode(x, top, iw, H - top - P * 0.7);
      break;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}">${out.join("")}</svg>`;
}

/** Text to start with when a template is picked: keeps anything the person typed, replaces sample text. */
export function mergeFields(next: LabelTemplate, values: Partial<Record<LabelField, string>>): Partial<Record<LabelField, string>> {
  const out: Partial<Record<LabelField, string>> = { ...values };
  for (const f of FIELD_ORDER) {
    const nf = next.fields[f];
    if (!nf) continue;
    const cur = (values[f] ?? "").trim();
    if (!cur || LABEL_TEMPLATES.some((t) => t.fields[f]?.sample === cur)) out[f] = nf.sample;
  }
  return out;
}

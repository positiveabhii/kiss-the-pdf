import { serializeRows } from "./csv-core";

/**
 * A realistic, deterministic sample (orders) with the kinds of problems real
 * exports have: a few duplicate rows, blank and "N/A" cells, stray spaces,
 * inconsistent case, a combined "City, Country" column and full names.
 */
export function sampleOrdersCsv(rows = 240): string {
  let seed = 42;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const first = ["Aarav", "Maya", "Liam", "Sofia", "Kenji", "Amara", "Lucas", "Priya", "Noah", "Elena", "Omar", "Chloe", "Ravi", "Zara", "Mateo", "Hana"];
  const last = ["Sharma", "Okafor", "Smith", "Rossi", "Tanaka", "Mensah", "Silva", "Iyer", "Brown", "Petrova", "Haddad", "Martin", "Kumar", "Ali", "Garcia", "Kim"];
  const places = ["Mumbai, India", "Lagos, Nigeria", "London, UK", "Milan, Italy", "Osaka, Japan", "Accra, Ghana", "São Paulo, Brazil", "Chennai, India", "Toronto, Canada", "Berlin, Germany"];
  const products: [string, string, number][] = [
    ["Notebook A5", "Stationery", 4.5],
    ["Gel pens (10)", "Stationery", 6.2],
    ["Desk lamp", "Home", 29.9],
    ["Ceramic mug", "Home", 9.75],
    ["USB-C cable", "Electronics", 12],
    ["Wireless mouse", "Electronics", 24.99],
    ["Backpack", "Bags", 54],
    ["Water bottle", "Outdoors", 18.5],
  ];
  const status = ["Delivered", "Delivered", "Delivered", "Shipped", "Processing", "Returned", "delivered"];
  const out: string[][] = [["order_id", "order_date", "customer", "location", "product", "category", "quantity", "unit_price", "total", "status"]];
  for (let i = 0; i < rows; i++) {
    const [product, category, price] = pick(products);
    const qty = 1 + Math.floor(rnd() * (rnd() < 0.05 ? 40 : 6));
    const d = new Date(Date.UTC(2026, 0, 1) + Math.floor(rnd() * 330) * 86400000);
    const name = `${pick(first)} ${pick(last)}`;
    const row = [
      String(10001 + i),
      d.toISOString().slice(0, 10),
      rnd() < 0.06 ? `  ${name} ` : name,
      pick(places),
      product,
      rnd() < 0.04 ? "" : category,
      String(qty),
      price.toFixed(2),
      (qty * price).toFixed(2),
      rnd() < 0.05 ? "N/A" : pick(status),
    ];
    out.push(row);
    if (rnd() < 0.04) out.push(row.slice());
  }
  return serializeRows(out, { newline: "\n" });
}

// Copied from kissthepdf-web/src/features/tools/business/doc/samples.ts by scripts/sync-from-web.mjs (source sha256 b600ac000fc5).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { addDays, computeTotals, defaultTaxRate, KINDS, newItem, round2, type DocData, type DocKind, type Item, type Party } from "./model";
import { docDate } from "./pdf";
import { getTemplate, templateDeclaration, templateFields, type ExtraKey, type SampleId } from "./templates";

/**
 * Sample data for "Fill sample": every template has a use-case profile (a
 * clinic, a transporter, an exporter…) so the preview shows the template
 * doing its real job. All names are fictional and all GSTINs are made up
 * (with valid check digits so the form doesn't flag them).
 */

type P = { name: string; in: string; us: string; gstin?: string; state?: string; email: string; phone: string; phoneUs?: string };
/** description, HSN/SAC or code, qty, unit, INR rate, USD rate, GST %, discount % */
type Std = [string, string, number, string, number, number, number, number?];
/** day offset, description, hours, ticket/code */
type Time = [number, string, number, string?];
/** day offset, category, description, INR, USD */
type Exp = [number, string, string, number, number];
/** description, SKU, qty, unit, bin */
type Pack = [string, string, number, string, string?];
type ByKind = Partial<Record<DocKind | "*", string>>;

type Profile = {
  from: P;
  to: P;
  shipTo?: P;
  items?: Std[];
  time?: { inr: number; usd: number; lines: Time[] };
  expense?: Exp[];
  packing?: Pack[];
  extras?: Partial<Record<ExtraKey, string>>;
  ref?: ByKind;
  notes?: ByKind;
  terms?: ByKind;
  signatory: string;
  shipping?: [number, number];
  /** Tax-exempt supplies (medical, education, donations, exports): 0% in VAT/sales-tax mode too. */
  exempt?: boolean;
  interState?: boolean;
};

// ---------- Shared fallbacks for item modes a profile doesn't define ----------
const TIME: Profile["time"] = {
  inr: 2500,
  usd: 60,
  lines: [
    [0, "Discovery workshop and requirements", 6],
    [1, "Wireframes for 8 screens", 12.5],
    [3, "Design review call", 1.5],
  ],
};
const EXPENSE: Exp[] = [
  [0, "Travel", "Return flight to client site", 14600, 220],
  [0, "Lodging", "Hotel, 2 nights", 9800, 180],
  [1, "Meals", "Team dinner with client", 3240, 64.5],
  [1, "Transport", "Taxi to airport", 860, 28],
];
const PACKING: Pack[] = [
  ["Ceramic coffee mug, 350 ml", "MUG-350-WHT", 12, "pcs", "A-03"],
  ["Bamboo coasters (set of 4)", "CST-BMB-4", 6, "sets", "B-11"],
  ["Gift box, large", "BOX-L", 2, "pcs", "D-02"],
];

const customerIn: P = { name: "Blue Harbor Traders", in: "7 Park Street\nKolkata, West Bengal 700016", us: "88 Ocean Avenue\nPortland, OR 97201", gstin: "19AABCB5678K1Z6", state: "19", email: "accounts@blueharbor.example", phone: "+91 33 4000 1200", phoneUs: "+1 503 555 0144" };

const PROFILES: Record<SampleId, Profile> = {
  studio: {
    from: { name: "Northwind Studio", in: "42 MG Road, Indiranagar\nBengaluru, Karnataka 560038", us: "120 Market Street, Suite 4\nSpringfield, IL 62701", gstin: "29AAGCN1234F1ZN", state: "29", email: "billing@northwind.example", phone: "+91 98765 43210", phoneUs: "+1 555 0100" },
    to: customerIn,
    items: [
      ["Website design (5 pages)", "998314", 1, "job", 96000, 1200, 18],
      ["Hosting and maintenance (12 months)", "998315", 12, "months", 2000, 25, 18, 10],
      ["Logo files and brand guide", "998391", 1, "set", 24000, 300, 18],
    ],
    signatory: "A. Rao",
  },
  writer: {
    from: { name: "Meera Iyer, Copywriter", in: "14 Lake View Road, Kotturpuram\nChennai, Tamil Nadu 600085", us: "55 Elm Street\nCambridge, MA 02139", gstin: "33AACCS2468P1ZY", state: "33", email: "meera@words.example", phone: "+91 94440 11223", phoneUs: "+1 617 555 0182" },
    to: { name: "Fernleaf Organics", in: "3rd Floor, 21 Residency Road\nBengaluru, Karnataka 560025", us: "410 Pine Street\nSeattle, WA 98101", gstin: "29AACCL9900H1ZC", state: "29", email: "marketing@fernleaf.example", phone: "" },
    items: [
      ["Website copy, 6 pages", "998399", 6, "pages", 4500, 90, 18],
      ["Product descriptions", "998399", 40, "items", 450, 8, 18],
      ["Email welcome series (4 emails)", "998399", 1, "set", 12000, 240, 18],
    ],
    signatory: "Meera Iyer",
  },
  systems: {
    from: { name: "Meridian Systems Pvt Ltd", in: "Tower B, 9th Floor, Cyber City\nGurugram, Haryana 122002", us: "1 Commerce Plaza, Floor 12\nNew York, NY 10004", gstin: "06AAKFP5566D1Z4", state: "06", email: "finance@meridian.example", phone: "+91 124 455 0000", phoneUs: "+1 212 555 0170" },
    to: { name: "Coastal Bank Ltd", in: "Bandra Kurla Complex\nMumbai, Maharashtra 400051", us: "200 Harbor Drive\nSan Diego, CA 92101", gstin: "27AAACE7788G1Z9", state: "27", email: "ap@coastalbank.example", phone: "" },
    items: [
      ["Managed IT services, December", "998316", 1, "month", 285000, 3500, 18],
      ["Laptop imaging and rollout", "998713", 45, "devices", 1200, 15, 18],
      ["Microsoft 365 licences", "997331", 120, "users", 520, 6.5, 18],
    ],
    ref: { invoice: "CB/IT/2026/118" },
    signatory: "R. Malhotra, Finance Controller",
  },
  devshop: {
    from: { name: "Byteforge Labs LLP", in: "201 Koregaon Park Annexe\nPune, Maharashtra 411001", us: "77 Mission Street\nSan Francisco, CA 94105", gstin: "27AAFCM4321B1ZZ", state: "27", email: "hello@byteforge.example", phone: "+91 20 6600 1100", phoneUs: "+1 415 555 0123" },
    to: { name: "Lumen Health Inc", in: "Prestige Tech Park\nBengaluru, Karnataka 560103", us: "500 Boylston Street\nBoston, MA 02116", gstin: "29AACCL9900H1ZC", state: "29", email: "eng-ops@lumen.example", phone: "" },
    items: [
      ["API integration, payments module", "998314", 1, "milestone", 180000, 2200, 18],
      ["Code review and hardening", "998314", 16, "hrs", 3200, 40, 18],
      ["Staging server, 3 months", "998315", 3, "months", 4800, 60, 18],
    ],
    signatory: "K. Deshpande",
  },
  interiors: {
    from: { name: "Atelier Saanvi Interiors", in: "8 Prithviraj Road\nNew Delhi, Delhi 110011", us: "230 Fifth Avenue\nNew York, NY 10001", gstin: "07AABFK9876L1ZM", state: "07", email: "studio@saanvi.example", phone: "+91 11 4100 2200", phoneUs: "+1 212 555 0190" },
    to: { name: "Mr and Mrs Kapoor", in: "Villa 14, DLF Phase 5\nGurugram, Haryana 122009", us: "16 Willow Lane\nGreenwich, CT 06830", state: "06", email: "kapoor.home@example.com", phone: "" },
    items: [
      ["Interior design consultation, living and dining", "998391", 1, "lot", 150000, 1800, 18],
      ["Custom walnut sideboard", "9403", 1, "pc", 145000, 1750, 18],
      ["Linen drapes, made to measure", "6303", 6, "panels", 9500, 115, 18],
    ],
    signatory: "Saanvi Mehra",
  },
  marketing: {
    from: { name: "Brightline Marketing", in: "5th Floor, Trade Centre\nAhmedabad, Gujarat 380009", us: "900 Congress Avenue\nAustin, TX 78701", gstin: "24AADFR1357Q1ZV", state: "24", email: "accounts@brightline.example", phone: "+91 79 4000 3300", phoneUs: "+1 512 555 0110" },
    to: { name: "Spice Route Foods", in: "Plot 22, MIDC\nNashik, Maharashtra 422010", us: "45 Main Street\nDurham, NC 27701", gstin: "27AAACE7788G1Z9", state: "27", email: "brand@spiceroute.example", phone: "" },
    items: [
      ["Campaign strategy and media plan", "998371", 1, "job", 85000, 1000, 18],
      ["Social media management, 30 days", "998366", 1, "month", 60000, 750, 18],
      ["Paid ads budget (pass-through)", "998365", 1, "lot", 100000, 1200, 18],
    ],
    signatory: "N. Shah",
  },
  photo: {
    from: { name: "Frame and Field Photography", in: "12 Carter Road, Bandra West\nMumbai, Maharashtra 400050", us: "14 Sunset Boulevard\nLos Angeles, CA 90026", gstin: "27AAFCM4321B1ZZ", state: "27", email: "book@frameandfield.example", phone: "+91 98200 44556", phoneUs: "+1 323 555 0177" },
    to: { name: "Kiara Fashion House", in: "Lower Parel\nMumbai, Maharashtra 400013", us: "300 Rodeo Drive\nBeverly Hills, CA 90210", gstin: "27AAACE7788G1Z9", state: "27", email: "studio@kiara.example", phone: "" },
    items: [
      ["Lookbook shoot, full day", "998383", 1, "day", 75000, 900, 18],
      ["Edited high-resolution images", "998383", 40, "images", 800, 10, 18],
      ["Studio and lighting hire", "997329", 1, "day", 18000, 220, 18],
    ],
    signatory: "Ishaan Varma",
  },
  trading: {
    from: { name: "Shree Balaji Traders", in: "Shop 14, Mirchi Bazaar\nJaipur, Rajasthan 302001", us: "2200 Industrial Way\nNewark, NJ 07114", gstin: "08AAHCG9090K1Z0", state: "08", email: "sbtraders@example.com", phone: "+91 141 260 1122", phoneUs: "+1 973 555 0150" },
    to: { name: "Agarwal Stores", in: "Station Road\nAjmer, Rajasthan 305001", us: "18 Commerce Street\nTrenton, NJ 08608", gstin: "08AAHCG9090K1Z0", state: "08", email: "", phone: "+91 98290 11223" },
    items: [
      ["Basmati rice, 25 kg bag", "1006", 20, "bags", 2150, 26, 5],
      ["Refined sunflower oil, 15 L tin", "1512", 10, "tins", 1980, 24, 5],
      ["Steel storage containers, set of 3", "7323", 24, "sets", 640, 8, 5],
      ["Detergent powder, 5 kg", "3402", 30, "bags", 520, 6.5, 18],
    ],
    extras: { transportMode: "Road", vehicleNo: "RJ14 GB 4421" },
    terms: { "*": "Goods once sold will not be taken back. Interest at 18% p.a. on payments after 30 days. Subject to Jaipur jurisdiction." },
    signatory: "Proprietor",
  },
  agency: {
    from: { name: "Kite and Kettle Creative", in: "2nd Floor, 44 Hauz Khas Village\nNew Delhi, Delhi 110016", us: "88 Wythe Avenue\nBrooklyn, NY 11249", gstin: "07AAACW1212J1ZN", state: "07", email: "studio@kiteandkettle.example", phone: "+91 11 4700 9900", phoneUs: "+1 718 555 0133" },
    to: { name: "Urban Brew Co.", in: "Linking Road\nMumbai, Maharashtra 400050", us: "12 Pearl Street\nDenver, CO 80203", gstin: "27AAACE7788G1Z9", state: "27", email: "marketing@urbanbrew.example", phone: "" },
    items: [
      ["Monthly creative retainer, December", "998361", 1, "month", 180000, 2200, 18],
      ["Packaging design, 3 SKUs", "998391", 3, "SKUs", 35000, 420, 18],
      ["Product film edit, 60 s", "999613", 1, "film", 55000, 650, 18],
    ],
    signatory: "Tara Sen, Account Director",
  },
  gst: {
    from: { name: "Vinayak Electricals Pvt Ltd", in: "B-12, MIDC Bhosari\nPune, Maharashtra 411026", us: "B-12, MIDC Bhosari\nPune, Maharashtra 411026", gstin: "27AAFCM4321B1ZZ", state: "27", email: "accounts@vinayak.example", phone: "+91 20 2712 3344" },
    to: { name: "Coastline Builders LLP", in: "Survey 45, Old Goa Road\nPanaji, Goa 403001", us: "Survey 45, Old Goa Road\nPanaji, Goa 403001", gstin: "27AAACE7788G1Z9", state: "27", email: "purchase@coastline.example", phone: "" },
    items: [
      ["LED panel light 18 W", "9405", 120, "pcs", 465, 6, 18],
      ["Copper cable 2.5 sq mm, 90 m coil", "8544", 15, "coils", 2890, 35, 18],
      ["MCB 32 A double pole", "8536", 40, "pcs", 685, 8.5, 18],
      ["Installation and testing", "995461", 1, "job", 18500, 225, 18],
    ],
    extras: { transportMode: "Road", vehicleNo: "MH12 KT 7781", ewayBill: "3410 2287 9915" },
    ref: { invoice: "PO/CB/2026/0457" },
    terms: { "*": "Payment within 30 days. Interest at 18% p.a. on overdue amounts. Subject to Pune jurisdiction." },
    signatory: "Authorised Signatory",
  },
  freelance: {
    from: { name: "Riya Kulkarni Design", in: "Flat 5, Sunshine Apartments, Baner\nPune, Maharashtra 411045", us: "19 Alder Street\nPortland, OR 97205", gstin: "27AAFCM4321B1ZZ", state: "27", email: "hello@riyak.example", phone: "+91 98220 33441", phoneUs: "+1 503 555 0108" },
    to: { name: "Little Leaf Bakery", in: "FC Road\nPune, Maharashtra 411004", us: "7 Hawthorne Boulevard\nPortland, OR 97214", state: "27", email: "owner@littleleaf.example", phone: "" },
    items: [
      ["Brand identity: logo, colours, type", "998391", 1, "project", 45000, 550, 18],
      ["Menu card design, 4 pages", "998391", 1, "design", 12000, 150, 18],
      ["Instagram post templates", "998391", 12, "templates", 900, 12, 18],
    ],
    notes: { "*": "It was a joy working on this. Final files are in the shared folder." },
    signatory: "Riya Kulkarni",
  },
  consulting: {
    from: { name: "Kesari and Associates", in: "Office 702, Nariman Bhavan\nMumbai, Maharashtra 400021", us: "1700 K Street NW, Suite 300\nWashington, DC 20006", gstin: "27AAACE7788G1Z9", state: "27", email: "engagements@kesari.example", phone: "+91 22 6655 4400", phoneUs: "+1 202 555 0119" },
    to: { name: "Riverstone Manufacturing Ltd", in: "Plot 8, GIDC Vapi\nValsad, Gujarat 396195", us: "450 Industrial Parkway\nCleveland, OH 44135", gstin: "24AAICD7878F1ZB", state: "24", email: "cfo@riverstone.example", phone: "" },
    items: [
      ["Operational due diligence, phase 1", "998311", 1, "phase", 420000, 5200, 18],
      ["Board presentation and report", "998311", 1, "report", 85000, 1050, 18],
      ["Out-of-pocket expenses (at cost)", "998311", 1, "lot", 23400, 290, 18],
    ],
    extras: { engagement: "ENG-2026-041 Supply chain review" },
    time: { inr: 6500, usd: 180, lines: [[0, "Kick-off with leadership team", 3], [1, "Site visit and process mapping", 8], [2, "Data analysis and findings", 6.5], [4, "Steering committee review", 2]] },
    signatory: "Anand Kesari, Partner",
  },
  construction: {
    from: { name: "Sahyadri Infra Projects", in: "Office 3, Shivaji Nagar\nNashik, Maharashtra 422002", us: "4100 Commerce Drive\nPhoenix, AZ 85034", gstin: "27AAFCM4321B1ZZ", state: "27", email: "billing@sahyadri.example", phone: "+91 253 231 4455", phoneUs: "+1 602 555 0166" },
    to: { name: "Greenfield Residency CHS", in: "Gangapur Road\nNashik, Maharashtra 422013", us: "1200 Desert Willow Way\nScottsdale, AZ 85255", gstin: "27AAACE7788G1Z9", state: "27", email: "secretary@greenfield.example", phone: "" },
    items: [
      ["RCC work, slab and beams, 2nd floor", "995411", 62.5, "cu m", 7800, 95, 18],
      ["Brickwork 230 mm", "995411", 145, "sq m", 1150, 14, 18],
      ["Internal plaster 12 mm", "995454", 410, "sq m", 340, 4.2, 18],
      ["Less: retention 5% (released on handover)", "995411", 1, "lot", 0, 0, 18],
    ],
    time: { inr: 650, usd: 28, lines: [[0, "Mason team, 4 workers", 32, "MSN"], [0, "Helpers, 6 workers", 48, "HLP"], [1, "Bar bender, 2 workers", 16, "BB"]] },
    expense: [[0, "Transport", "Tractor hire for debris", 3500, 60], [0, "Office supplies", "Site register and stationery", 640, 12], [1, "Fuel / Mileage", "Diesel for mixer", 4200, 55], [2, "Other", "Water tanker, 2 loads", 1800, 30]],
    packing: [["OPC cement 53 grade, 50 kg", "CEM-53", 120, "bags"], ["TMT bar 12 mm", "TMT-12", 2.4, "tonnes"], ["River sand", "SND-R", 4, "brass"], ["Fly-ash bricks", "BRK-FA", 3000, "nos"]],
    ref: { quotation: "Wing B structure and masonry", timesheet: "Wing B structure" },
    extras: { site: "Greenfield Residency, Wing B", workOrder: "WO/GR/2026/07", raBill: "RA-04", vehicleNo: "MH15 HY 2290" },
    terms: { "*": "Payment within 15 days of certification. Retention released after the defects liability period." },
    signatory: "Site Engineer",
  },
  clinic: {
    from: { name: "Sunrise Family Clinic", in: "1st Floor, 18 Jayanagar 4th Block\nBengaluru, Karnataka 560011", us: "310 Oak Street, Suite 2\nAustin, TX 78701", state: "29", email: "frontdesk@sunriseclinic.example", phone: "+91 80 2663 1100", phoneUs: "+1 512 555 0140" },
    to: { name: "Rohan Menon", in: "22 Cross, BTM Layout\nBengaluru, Karnataka 560076", us: "9 Riverside Drive\nAustin, TX 78704", state: "29", email: "", phone: "+91 99000 12345" },
    items: [
      ["General consultation", "999312", 1, "visit", 800, 120, 0],
      ["Complete blood count (CBC)", "999316", 1, "test", 450, 45, 0],
      ["Physiotherapy session", "999319", 3, "sessions", 900, 85, 0],
      ["Knee support brace", "9021", 1, "pc", 1250, 35, 5],
    ],
    time: { inr: 700, usd: 45, lines: [[0, "Home nursing visit, wound dressing", 1.5], [2, "Home nursing visit, injection and vitals", 1], [4, "Physiotherapy at home", 1]] },
    packing: [["Paracetamol 650 mg, strip of 15", "PCM-650", 20, "strips"], ["Disposable syringes 5 ml", "SYR-5", 200, "pcs"]],
    extras: { patient: "Rohan Menon", patientInfo: "34 / M", doctor: "Dr. P. Shetty, MBBS, MD", regNo: "KMC 45821" },
    notes: { "*": "Get well soon. Please bring this bill on your next visit." },
    exempt: true,
    signatory: "Dr. P. Shetty",
  },
  legal: {
    from: { name: "Mehta and Rao, Advocates", in: "Chamber 14, High Court Annexe\nHyderabad, Telangana 500002", us: "100 Federal Street, 20th Floor\nBoston, MA 02110", gstin: "36AAJCV1122R1ZX", state: "36", email: "accounts@mehtarao.example", phone: "+91 40 2345 6789", phoneUs: "+1 617 555 0161" },
    to: { name: "Deccan Agro Industries Ltd", in: "Plot 41, IDA Patancheru\nSangareddy, Telangana 502319", us: "88 State Street\nAlbany, NY 12207", gstin: "36AAJCV1122R1ZX", state: "36", email: "legal@deccanagro.example", phone: "" },
    items: [
      ["Drafting and settling of supply agreement", "998211", 1, "matter", 75000, 900, 18],
      ["Appearance before Commercial Court, 2 hearings", "998212", 2, "hearings", 40000, 500, 18],
      ["Court fees and filing charges (at actuals)", "998212", 1, "lot", 6800, 85, 0],
    ],
    time: { inr: 8000, usd: 350, lines: [[0, "Review of contract and notes", 2.5], [1, "Conference with client", 1], [2, "Drafting legal notice", 3]] },
    expense: [[0, "Other", "Court fee stamps", 6800, 85], [1, "Transport", "Travel to district court", 1400, 30], [2, "Office supplies", "Certified copies of orders", 950, 20]],
    extras: { matter: "Deccan Agro v. Sunline Logistics", caseNo: "COS 118/2026" },
    notes: { "*": "Legal services to a business entity: GST payable by the recipient under reverse charge where applicable." },
    signatory: "Adv. S. Mehta",
  },
  tuition: {
    from: { name: "Brightpath Academy", in: "2nd Floor, Sector 18 Market\nNoida, Uttar Pradesh 201301", us: "220 College Avenue\nPalo Alto, CA 94306", gstin: "09AAECT8642M1ZO", state: "09", email: "fees@brightpath.example", phone: "+91 120 455 6677", phoneUs: "+1 650 555 0155" },
    to: { name: "Mr Arvind Sharma (parent)", in: "C-104, Sector 50\nNoida, Uttar Pradesh 201301", us: "41 Bryant Street\nPalo Alto, CA 94301", state: "09", email: "arvind.s@example.com", phone: "" },
    items: [
      ["Tuition fee, Class 10 Science and Maths", "999293", 3, "months", 4500, 150, 18],
      ["Study material and test series", "4901", 1, "set", 2400, 40, 0],
      ["Lab practice sessions", "999293", 8, "sessions", 300, 15, 18],
    ],
    time: { inr: 900, usd: 50, lines: [[0, "Maths: algebra revision", 1.5], [2, "Physics: optics problems", 1.5], [4, "Mock test and review", 2]] },
    extras: { student: "Aanya Sharma", batch: "Class 10, Batch B", term: "Jan to Mar 2027" },
    notes: { "*": "Fees once paid are not refundable or transferable." },
    signatory: "Accounts Office",
  },
  restaurant: {
    from: { name: "The Copper Pot", in: "17 Church Street\nBengaluru, Karnataka 560001", us: "410 Ninth Avenue\nNew York, NY 10001", gstin: "29AACCL9900H1ZC", state: "29", email: "hello@copperpot.example", phone: "+91 80 4123 9988", phoneUs: "+1 212 555 0199" },
    to: { name: "Walk-in guest", in: "", us: "", state: "29", email: "", phone: "" },
    items: [
      ["Paneer tikka", "996331", 2, "plates", 360, 12, 5],
      ["Dal makhani", "996331", 1, "bowl", 320, 11, 5],
      ["Butter naan", "996331", 4, "pcs", 70, 3, 5],
      ["Fresh lime soda", "996331", 3, "glasses", 120, 4.5, 5],
    ],
    extras: { tableNo: "12", covers: "4", server: "Imran", eventDate: "20 Dec 2026", venue: "Prestige Lakeside Clubhouse" },
    notes: { "*": "Thank you for dining with us. Service charge is optional." },
    signatory: "Manager",
  },
  ecommerce: {
    from: { name: "Loomcraft Apparel", in: "Warehouse 6, Kundli Industrial Area\nSonipat, Haryana 131028", us: "2500 Fulfillment Way\nReno, NV 89502", gstin: "06AAKFP5566D1Z4", state: "06", email: "orders@loomcraft.example", phone: "+91 130 221 4455", phoneUs: "+1 775 555 0130" },
    to: { name: "Priya Nair", in: "Flat 9B, Marine Heights\nKochi, Kerala 682011", us: "77 Lakeview Drive\nChicago, IL 60614", state: "32", email: "priya.n@example.com", phone: "+91 97450 22113" },
    items: [
      ["Organic cotton kurta, indigo, M", "6211", 2, "pcs", 1299, 32, 5],
      ["Linen palazzo, sand, M", "6204", 1, "pc", 1099, 28, 5],
      ["Handloom stole", "6214", 1, "pc", 799, 19, 5],
    ],
    packing: [["Organic cotton kurta, indigo, M", "KRT-IND-M", 2, "pcs", "R2-14"], ["Linen palazzo, sand, M", "PLZ-SND-M", 1, "pc", "R3-02"], ["Handloom stole", "STL-HL-01", 1, "pc", "R5-09"]],
    shipping: [79, 6],
    extras: { orderNo: "LC-2026-118842", channel: "loomcraft.example", awb: "DLV 7781 2290 4410" },
    notes: { "*": "Easy 7-day returns: start a return from your order page." },
    signatory: "Loomcraft Apparel",
  },
  export: {
    from: { name: "Kaveri Spices Exports Pvt Ltd", in: "Survey 112, Kakkanad SEZ Road\nKochi, Kerala 682030, India", us: "Survey 112, Kakkanad SEZ Road\nKochi, Kerala 682030, India", gstin: "32AABTH3344C1ZB", state: "32", email: "exports@kaveri.example", phone: "+91 484 241 5566" },
    to: { name: "Nordic Fine Foods AB", in: "Hamngatan 18\n111 47 Stockholm, Sweden", us: "Hamngatan 18\n111 47 Stockholm, Sweden", state: "97", email: "purchasing@nordicfine.example", phone: "+46 8 555 0123" },
    items: [
      ["Black pepper, 500 GA, 25 kg bags", "0904", 80, "bags", 21500, 260, 0],
      ["Green cardamom, 8 mm bold, 10 kg cartons", "0908", 40, "cartons", 28000, 335, 0],
      ["Turmeric powder, 1 kg pouches", "0910", 600, "pouches", 210, 2.5, 0],
    ],
    packing: [["Black pepper, 500 GA, 25 kg bags", "BP-500GA", 80, "bags"], ["Green cardamom, 8 mm bold, 10 kg cartons", "CAR-8B", 40, "cartons"], ["Turmeric powder, 1 kg pouches (in 25 cartons)", "TUR-1K", 600, "pouches"]],
    extras: { iec: "0512034567", lut: "AD320326001234X", portLoading: "Cochin, India", portDischarge: "Gothenburg, Sweden", incoterm: "FOB Cochin", originCountry: "India", destCountry: "Sweden", packages: "145", netWeight: "2,980 kg", grossWeight: "3,145 kg" },
    terms: { "*": "Payment: 30% advance, balance against copy of bill of lading. Bank: as per proforma." },
    exempt: true,
    interState: true,
    signatory: "Export Manager",
  },
  rental: {
    from: { name: "Mrs Lakshmi Narayanan", in: "Door 5, Gandhi Street, T. Nagar\nChennai, Tamil Nadu 600017", us: "24 Maple Court\nAustin, TX 78703", gstin: "33AABCA3434N1ZT", state: "33", email: "lakshmi.n@example.com", phone: "+91 94440 55667", phoneUs: "+1 512 555 0127" },
    to: { name: "Arjun Patel", in: "Flat 2B, 14 Raja Street\nChennai, Tamil Nadu 600017", us: "Unit 2B, 14 Lamar Street\nAustin, TX 78705", state: "33", email: "arjun.p@example.com", phone: "" },
    items: [
      ["Rent for December 2026, Flat 2B", "997211", 1, "month", 28000, 1650, 0],
      ["Maintenance charges", "997211", 1, "month", 2500, 120, 0],
      ["Car parking", "997211", 1, "month", 1000, 75, 0],
    ],
    extras: { property: "Flat 2B, 14 Raja Street, T. Nagar", rentPeriod: "1 to 31 Dec 2026" },
    notes: { "*": "Rent is due by the 5th of every month." },
    exempt: true,
    signatory: "Lakshmi Narayanan (Landlord)",
  },
  saas: {
    from: { name: "Stackpilot Software Pvt Ltd", in: "91 Springboard, Koramangala\nBengaluru, Karnataka 560034", us: "548 Market Street, PMB 1234\nSan Francisco, CA 94104", gstin: "29AAGCN1234F1ZN", state: "29", email: "billing@stackpilot.example", phone: "+91 80 4718 2200", phoneUs: "+1 415 555 0192" },
    to: { name: "Orbit Logistics Pvt Ltd", in: "Andheri East\nMumbai, Maharashtra 400069", us: "1 Seaport Lane\nBoston, MA 02210", gstin: "27AAACE7788G1Z9", state: "27", email: "it@orbit.example", phone: "" },
    items: [
      ["Stackpilot Growth plan, 25 seats", "997331", 25, "seats", 1200, 15, 18],
      ["Extra automation runs, 50,000", "997331", 5, "x 10k", 800, 10, 18],
      ["Priority support add-on", "998316", 1, "month", 4900, 59, 18],
    ],
    extras: { plan: "Growth, monthly", billingPeriod: "1 to 31 Dec 2026", accountId: "ACC-88412-ORB" },
    notes: { "*": "Paid by card on file ending 4242. Manage billing from Settings, Billing." },
    signatory: "Stackpilot Billing",
  },
  transport: {
    from: { name: "Shiv Shakti Roadlines", in: "Transport Nagar, Gate 3\nIndore, Madhya Pradesh 452014", us: "3100 Freight Road\nMemphis, TN 38118", gstin: "24AADFR1357Q1ZV", state: "24", email: "booking@shivshakti.example", phone: "+91 731 255 6677", phoneUs: "+1 901 555 0114" },
    to: { name: "Narmada Textiles Ltd", in: "Pithampur Industrial Area\nDhar, Madhya Pradesh 454775", us: "700 Mill Street\nCharlotte, NC 28202", gstin: "24AAICD7878F1ZB", state: "24", email: "logistics@narmadatex.example", phone: "" },
    items: [
      ["Freight: Indore to Ahmedabad, 9 MT, full truck", "996511", 1, "trip", 38000, 1450, 5],
      ["Loading and unloading", "996719", 1, "trip", 2500, 120, 18],
      ["Detention at consignee, 1 day", "996511", 1, "day", 1500, 90, 5],
    ],
    expense: [[0, "Fuel / Mileage", "Diesel, 310 L", 28800, 410], [0, "Transport", "Toll charges", 3650, 95], [1, "Meals", "Driver bhatta, 2 days", 1200, 40], [1, "Other", "Loading labour", 1500, 60]],
    packing: [["Cotton yarn 40s, 50 kg bags", "YRN-40", 180, "bags"], ["Grey fabric rolls", "GRF-60", 24, "rolls"]],
    extras: { lrNo: "LR 22981", vehicleNo: "MP09 HG 4417", fromPlace: "Indore", toPlace: "Ahmedabad", driver: "Ramesh Yadav", ewayBill: "7012 4458 9931", transporter: "Shiv Shakti Roadlines" },
    terms: { "*": "Goods carried at owner's risk. Claims within 7 days of delivery. GST on freight payable under reverse charge where applicable." },
    signatory: "Booking Clerk",
  },
  events: {
    from: { name: "Golden Hour Weddings", in: "Studio 3, Panchsheel Enclave\nNew Delhi, Delhi 110017", us: "82 Magnolia Street\nCharleston, SC 29401", gstin: "07AAACW1212J1ZN", state: "07", email: "hello@goldenhour.example", phone: "+91 98110 77889", phoneUs: "+1 843 555 0109" },
    to: { name: "Ananya and Kabir", in: "C-22, Vasant Vihar\nNew Delhi, Delhi 110057", us: "15 Church Street\nCharleston, SC 29401", state: "07", email: "ananya.kabir@example.com", phone: "" },
    items: [
      ["Wedding photography, 2 days, 2 photographers", "998383", 1, "package", 185000, 4200, 18],
      ["Cinematic film and highlights reel", "999613", 1, "film", 95000, 2100, 18],
      ["Album design and layout, 40 sheets", "998391", 2, "albums", 18000, 380, 18],
    ],
    time: { inr: 3500, usd: 120, lines: [[0, "Pre-wedding shoot", 5], [1, "Haldi and mehendi coverage", 6], [2, "Album design", 4]] },
    expense: [[0, "Travel", "Flights for crew, Delhi to Udaipur", 32000, 480], [0, "Lodging", "Crew stay, 2 nights", 14000, 260], [1, "Other", "Drone permit", 2500, 40]],
    extras: { eventDate: "14 to 15 Feb 2027", venue: "Lakeside Palace, Udaipur", package: "Signature Wedding" },
    terms: { "*": "50% to book the date, balance 7 days before the event. Edited photos delivered within 30 days." },
    signatory: "Kavya Arora",
  },
  nonprofit: {
    from: { name: "Asha Seva Foundation", in: "12 Gandhi Path, Vaishali Nagar\nJaipur, Rajasthan 302021", us: "200 Charity Lane\nPhiladelphia, PA 19103", state: "08", email: "donate@ashaseva.example", phone: "+91 141 235 8899", phoneUs: "+1 215 555 0186" },
    to: { name: "Mr Vikram Singh", in: "45 Civil Lines\nJaipur, Rajasthan 302006", us: "10 Rittenhouse Square\nPhiladelphia, PA 19103", state: "08", email: "vikram.s@example.com", phone: "" },
    items: [["Donation towards girls' education programme", "", 1, "", 25000, 500, 0]],
    packing: [["Family ration kit (rice, dal, oil, salt)", "KIT-RAT", 250, "kits"], ["Blankets", "BLK-W", 500, "pcs"], ["First-aid boxes", "FAB-01", 40, "boxes"]],
    expense: [[0, "Travel", "Bus fare to Tonk camp", 650, 15], [0, "Meals", "Lunch for volunteers", 1800, 40], [1, "Office supplies", "Printing of forms", 720, 18]],
    ref: { receipt: "" },
    extras: { donorPan: "ABCPS1234K", reg80g: "AAATA1234AF20214", vehicleNo: "RJ14 CB 3310" },
    notes: { receipt: "Thank you for supporting our work. Your gift funds school fees and books for 5 girls this year.", "*": "Thank you for your support." },
    exempt: true,
    signatory: "Treasurer",
  },
  retail: {
    from: { name: "Gupta General Store", in: "Shop 4, Lajpat Nagar Central Market\nNew Delhi, Delhi 110024", us: "412 Main Street\nHoboken, NJ 07030", gstin: "07AABFK9876L1ZM", state: "07", email: "guptastore@example.com", phone: "+91 11 2984 1122", phoneUs: "+1 201 555 0135" },
    to: { name: "Mrs S. Khanna", in: "Defence Colony\nNew Delhi, Delhi 110024", us: "18 Garden Street\nHoboken, NJ 07030", state: "07", email: "", phone: "+91 98110 55443" },
    items: [
      ["Aashirvaad atta, 10 kg", "1101", 1, "bag", 465, 12, 0],
      ["Tata salt, 1 kg", "2501", 2, "pkt", 28, 1.2, 0],
      ["Fortune mustard oil, 1 L", "1514", 3, "btl", 185, 5, 5],
      ["Surf Excel, 1 kg", "3402", 1, "pkt", 140, 4, 18],
      ["Parle-G biscuits, family pack", "1905", 2, "pkt", 50, 2, 18],
    ],
    packing: [["Atta, 10 kg", "ATA-10", 1, "bag"], ["Mustard oil, 1 L", "OIL-MS-1", 3, "btl"], ["Detergent, 1 kg", "DET-1", 1, "pkt"]],
    notes: { "*": "Thank you. Visit again." },
    terms: { "*": "Goods once sold will not be taken back. Exchange within 3 days with this bill." },
    signatory: "Cashier",
  },
  cafe: {
    from: { name: "Bean There Cafe", in: "Shop 3, Koregaon Park Lane 6\nPune, Maharashtra 411001", us: "214 Pike Street\nSeattle, WA 98101", gstin: "27AAFCM4321B1ZZ", state: "27", email: "", phone: "+91 20 2615 4433", phoneUs: "+1 206 555 0176" },
    to: { name: "", in: "", us: "", state: "27", email: "", phone: "" },
    items: [
      ["Cappuccino, regular", "996331", 2, "", 180, 4.5, 5],
      ["Cold brew", "996331", 1, "", 220, 5.25, 5],
      ["Almond croissant", "996331", 2, "", 160, 3.95, 5],
      ["Avocado toast", "996331", 1, "", 340, 9.5, 5],
    ],
    notes: { "*": "Thank you. See you again!" },
    terms: { "*": "" },
    signatory: "",
  },
  kirana: {
    from: { name: "Sri Lakshmi Kirana", in: "12 Bazaar Street\nMysuru, Karnataka 570001", us: "88 Main Street\nEdison, NJ 08817", gstin: "29AAGCN1234F1ZN", state: "29", email: "", phone: "+91 821 242 1100", phoneUs: "+1 732 555 0104" },
    to: { name: "", in: "", us: "", state: "29", email: "", phone: "" },
    items: [
      ["Toor dal 1 kg", "0713", 2, "", 165, 3.5, 0],
      ["Sugar 1 kg", "1701", 1, "", 46, 1.2, 5],
      ["Tea powder 250 g", "0902", 1, "", 140, 4, 5],
      ["Soap bar", "3401", 4, "", 38, 1, 18],
    ],
    notes: { "*": "Thank you. Visit again." },
    terms: { "*": "" },
    signatory: "",
  },
  warehouse: {
    from: { name: "Swiftkart Fulfilment Centre", in: "Gala 21, Bhiwandi Logistics Park\nThane, Maharashtra 421302", us: "4800 Distribution Drive\nColumbus, OH 43228", gstin: "27AAACE7788G1Z9", state: "27", email: "ops@swiftkart.example", phone: "+91 22 6900 4400", phoneUs: "+1 614 555 0143" },
    to: { name: "Neha Joshi", in: "A-702, Lodha Splendora\nThane, Maharashtra 400615", us: "221 High Street\nColumbus, OH 43215", state: "27", email: "", phone: "+91 98190 22334" },
    packing: [
      ["Stainless steel water bottle, 1 L", "SSB-1L-BLK", 2, "pcs", "A-04-02"],
      ["Yoga mat, 6 mm, teal", "YM-6-TEAL", 1, "pc", "B-11-01"],
      ["Resistance bands, set of 5", "RB-SET5", 1, "set", "B-12-03"],
      ["Gym towel, microfibre", "TWL-MF-GRY", 3, "pcs", "C-02-05"],
    ],
    extras: { packedBy: "Station 4, Sunil", packages: "1 carton" },
    ref: { "packing-slip": "SK-5521093" },
    signatory: "",
  },
  gift: {
    from: { name: "Petal and Pine Gifts", in: "7 Hill Road, Bandra West\nMumbai, Maharashtra 400050", us: "33 Newbury Street\nBoston, MA 02116", email: "care@petalpine.example", phone: "+91 98200 99887", phoneUs: "+1 617 555 0147" },
    to: { name: "Dr. Kavita Rao", in: "16 Palace Orchards\nBengaluru, Karnataka 560080", us: "12 Beacon Street\nBoston, MA 02108", email: "", phone: "" },
    packing: [["Hand-poured soy candle, sandalwood", "CND-SW-200", 2, "pcs"], ["Artisan dark chocolate box", "CHO-DK-12", 1, "box"], ["Handmade greeting card", "CRD-HM-07", 1, "pc"]],
    extras: { giftMessage: "Happy birthday, Kavita! Wishing you a wonderful year ahead. With love, Meena and Raj." },
    ref: { "packing-slip": "PP-30981" },
    notes: { "*": "This parcel is a gift: prices are not shown. To exchange, quote the order number." },
    signatory: "",
  },
  challan: {
    from: { name: "Precision Auto Components", in: "Plot 77, Sector 24, Faridabad\nHaryana 121005", us: "Plot 77, Sector 24, Faridabad\nHaryana 121005", gstin: "06AAKFP5566D1Z4", state: "06", email: "dispatch@precisionauto.example", phone: "+91 129 400 5566" },
    to: { name: "Galaxy Plating Works (job worker)", in: "Plot 12, Okhla Phase II\nNew Delhi, Delhi 110020", us: "Plot 12, Okhla Phase II\nNew Delhi, Delhi 110020", gstin: "07AABFK9876L1ZM", state: "07", email: "", phone: "+91 11 4161 2233" },
    packing: [["Brake caliper housing, unplated (for zinc plating)", "BCH-220", 500, "nos"], ["Mounting bracket, unplated", "MB-118", 1200, "nos"]],
    extras: { transportMode: "Road", vehicleNo: "HR51 AT 9012", ewayBill: "6514 0021 7781" },
    signatory: "Stores In-charge",
  },
  wholesale: {
    from: { name: "Kumar Pharma Distributors", in: "14 Medicine Market, Aminabad\nLucknow, Uttar Pradesh 226018", us: "900 Wholesale Avenue\nAtlanta, GA 30318", gstin: "09AAECT8642M1ZO", state: "09", email: "orders@kumarpharma.example", phone: "+91 522 262 4455", phoneUs: "+1 404 555 0158" },
    to: { name: "City Care Chemists", in: "Hazratganj\nLucknow, Uttar Pradesh 226001", us: "55 Peachtree Street\nAtlanta, GA 30303", gstin: "09AAECT8642M1ZO", state: "09", email: "", phone: "+91 98390 77665" },
    packing: [["Paracetamol 650 mg (10x15)", "PCM650-10", 50, "boxes"], ["ORS sachets, orange (25)", "ORS-OR-25", 40, "boxes"], ["Cotton roll 400 g", "CTN-400", 60, "rolls"], ["Hand sanitiser 500 ml", "SAN-500", 72, "btl"]],
    extras: { transporter: "Awadh Carriers", lrNo: "AC/LKO/88123", packages: "18 cartons", grossWeight: "212 kg" },
    signatory: "Dispatch Supervisor",
  },
  parcel: {
    from: { name: "Inkwell Stationery Co.", in: "Unit 5, Okhla Industrial Estate\nNew Delhi, Delhi 110020", us: "1500 Pearl Street\nBoulder, CO 80302", email: "orders@inkwell.example", phone: "+91 11 4050 6677", phoneUs: "+1 303 555 0125" },
    to: { name: "Sneha Reddy", in: "Flat 301, Sai Residency, Madhapur\nHyderabad, Telangana 500081\nPhone: +91 98480 12345", us: "2210 Elm Street, Apt 4\nDallas, TX 75201\nPhone: +1 214 555 0187", email: "", phone: "" },
    packing: [["Dotted journal A5, sage", "JRN-A5-SG", 2, "pcs"], ["Fountain pen, fine nib", "FP-F-BLK", 1, "pc"], ["Washi tape set (6)", "WT-6-PAS", 1, "set"]],
    extras: { awb: "BD 5520 7781 IN", channel: "Website" },
    ref: { "packing-slip": "IW-104521" },
    signatory: "",
  },
  weekly: {
    from: { name: "Arjun Bhat, Contract QA Engineer", in: "88 Residency Road\nBengaluru, Karnataka 560025", us: "410 Lake Street\nMinneapolis, MN 55408", gstin: "29AAGCN1234F1ZN", state: "29", email: "arjun.bhat@example.com", phone: "+91 99860 12121", phoneUs: "+1 612 555 0137" },
    to: { name: "Helix Staffing Solutions", in: "Whitefield\nBengaluru, Karnataka 560066", us: "80 South 8th Street\nMinneapolis, MN 55402", gstin: "29AACCL9900H1ZC", state: "29", email: "timesheets@helix.example", phone: "" },
    time: { inr: 1800, usd: 55, lines: [[0, "Regression testing, release 4.2", 8], [1, "Test case updates", 7.5], [2, "Bug triage and verification", 8], [3, "Automation scripts", 8], [4, "Release sign-off", 6]] },
    extras: { weekEnding: "", approver: "M. Pillai, QA Lead" },
    signatory: "Arjun Bhat",
  },
  retainer: {
    from: { name: "Quill and Pixel Studio", in: "3rd Floor, 21 Hill Road\nMumbai, Maharashtra 400050", us: "650 North Ave\nChicago, IL 60642", gstin: "27AAACE7788G1Z9", state: "27", email: "accounts@quillpixel.example", phone: "+91 22 2640 1188", phoneUs: "+1 312 555 0193" },
    to: { name: "Healthfirst Diagnostics", in: "Andheri West\nMumbai, Maharashtra 400053", us: "200 Wacker Drive\nChicago, IL 60606", gstin: "27AAACE7788G1Z9", state: "27", email: "marketing@healthfirst.example", phone: "" },
    time: { inr: 3000, usd: 95, lines: [[0, "Monthly content calendar", 4], [3, "Blog articles x 4", 10], [8, "Social creatives x 12", 9], [15, "Analytics report and call", 3]] },
    extras: { retainerHours: "25 hrs / month", billingPeriod: "December 2026" },
    signatory: "Studio Lead",
  },
  sprint: {
    from: { name: "Nikhil Rao Software", in: "12 HSR Layout, Sector 2\nBengaluru, Karnataka 560102", us: "1 Hacker Way, Suite 10\nPalo Alto, CA 94301", gstin: "29AAGCN1234F1ZN", state: "29", email: "nikhil@nrsoft.example", phone: "+91 99001 23456", phoneUs: "+1 650 555 0175" },
    to: { name: "Lumen Health Inc", in: "Prestige Tech Park\nBengaluru, Karnataka 560103", us: "500 Boylston Street\nBoston, MA 02116", gstin: "29AACCL9900H1ZC", state: "29", email: "eng@lumen.example", phone: "" },
    time: { inr: 3200, usd: 85, lines: [[0, "Auth service: refresh tokens", 6.5, "LUM-412"], [1, "Patient search API pagination", 5, "LUM-418"], [2, "Fix flaky CI test suite", 3.5, "LUM-421"], [3, "Code review and pairing", 4, "LUM-425"]] },
    extras: { sprint: "Sprint 23 (1 to 14 Dec)" },
    signatory: "Nikhil Rao",
  },
  travel: {
    from: { name: "Pooja Venkatesh", in: "Sales, South Region\nChennai office", us: "Sales, East Region\nBoston office", email: "pooja.v@company.example", phone: "+91 98400 77665", phoneUs: "+1 617 555 0148" },
    to: { name: "Finance Department", in: "Head Office\nMumbai", us: "Head Office\nNew York", email: "claims@company.example", phone: "" },
    expense: [[0, "Travel", "Flight Chennai to Delhi, return", 11800, 320], [0, "Lodging", "Hotel, 3 nights", 16500, 540], [1, "Meals", "Meals per diem, 3 days", 4500, 150], [1, "Transport", "Cabs to client offices", 2350, 85], [2, "Client entertainment", "Dinner with distributor", 5600, 140]],
    extras: { trip: "Delhi distributor meet, 3 days", costCentre: "SALES-S-04" },
    signatory: "Pooja Venkatesh",
  },
  mileage: {
    from: { name: "Rahul Desai", in: "Field Service Engineer\nAhmedabad", us: "Field Service Engineer\nHouston", email: "rahul.d@company.example", phone: "+91 98250 33221", phoneUs: "+1 713 555 0120" },
    to: { name: "Service Operations Manager", in: "Regional Office\nAhmedabad", us: "Regional Office\nHouston", email: "", phone: "" },
    expense: [[0, "Fuel / Mileage", "Ahmedabad to Vadodara and back, 230 km", 2070, 152], [2, "Fuel / Mileage", "Client visits in city, 64 km", 576, 42], [3, "Fuel / Mileage", "Ahmedabad to Anand and back, 118 km", 1062, 78], [3, "Transport", "Parking and tolls", 340, 18]],
    extras: { vehicleNo: "GJ01 RK 5521", distance: "412 km", ratePerKm: "9.00 per km" },
    signatory: "Rahul Desai",
  },
  pettycash: {
    from: { name: "Office Administration", in: "Corporate Office, 4th Floor\nKolkata", us: "Corporate Office, 4th Floor\nPhiladelphia", email: "admin@company.example", phone: "" },
    to: { name: "Accounts", in: "Corporate Office\nKolkata", us: "Corporate Office\nPhiladelphia", email: "", phone: "" },
    expense: [[0, "Office supplies", "Printer paper, 5 reams", 1450, 32], [0, "Meals", "Tea and snacks for client meeting", 620, 18], [1, "Transport", "Courier charges", 380, 12], [2, "Other", "Plumber, pantry tap repair", 550, 40]],
    extras: { voucherRef: "PC/2026/12/031", costCentre: "ADMIN" },
    signatory: "Office Manager",
  },
  card: {
    from: { name: "Siddharth Menon", in: "Head of Partnerships\nBengaluru", us: "Head of Partnerships\nSan Francisco", email: "sid.m@company.example", phone: "" , phoneUs: "" },
    to: { name: "Finance Controller", in: "Finance\nBengaluru", us: "Finance\nSan Francisco", email: "", phone: "" },
    expense: [[0, "Software", "Design tool subscription", 3900, 45], [3, "Travel", "Flight to Mumbai", 6200, 180], [3, "Lodging", "Hotel, 1 night", 7800, 240], [9, "Client entertainment", "Partner lunch", 4100, 95], [15, "Phone / Internet", "Roaming pack", 1200, 30]],
    extras: { cardLast4: "XXXX 4417", statementPeriod: "16 Nov to 15 Dec 2026", costCentre: "BD-01" },
    signatory: "Siddharth Menon",
  },
};

const REF: Partial<Record<DocKind, string>> = {
  invoice: "PO-4471",
  receipt: "INV-0412",
  quotation: "Website refresh",
  proforma: "Enquiry of 18 Nov",
  "purchase-order": "QT-2291",
  "credit-note": "INV-0398",
  "packing-slip": "SO-10482",
  "expense-report": "December 2026",
  timesheet: "Product redesign",
};

function party(p: P, inr: boolean, gst: boolean): Party {
  return {
    name: p.name,
    address: inr ? p.in : p.us,
    taxId: gst && p.gstin ? p.gstin : "",
    email: p.email,
    phone: inr ? p.phone : (p.phoneUs ?? (p.phone.startsWith("+91") ? "" : p.phone)),
    state: gst ? (p.state ?? "") : "",
  };
}

const pick = (m: ByKind | undefined, kind: DocKind) => m?.[kind] ?? m?.["*"];

/** Fills a document with the chosen template's use-case sample, keeping currency, tax mode, template and page size. */
export function sampleDoc(d: DocData): DocData {
  const tpl = getTemplate(d.template, d.kind);
  const prof = PROFILES[tpl.sample];
  const cfg = KINDS[d.kind];
  const inr = d.currency === "INR";
  const gst = d.taxMode === "gst" && cfg.taxes;
  const mode = cfg.itemMode;
  const taxFor = (gstRate: number) =>
    !cfg.taxes || d.taxMode === "none" ? 0 : d.taxMode === "gst" ? gstRate : prof.exempt || gstRate === 0 ? 0 : d.taxMode === "vat" ? defaultTaxRate("vat") : 8;

  let items: Item[];
  if (mode === "time") {
    const t = prof.time ?? TIME!;
    items = t.lines.map(([day, desc, hrs, code]) => ({ ...newItem(d), date: addDays(d.issueDate, day), description: desc, qty: hrs, unit: "hrs", code: code ?? "", rate: inr ? t.inr : t.usd, taxPct: taxFor(18) }));
  } else if (mode === "expense") {
    items = (prof.expense ?? EXPENSE).map(([day, cat, desc, ri, ru]) => ({ ...newItem(d), date: addDays(d.issueDate, day), category: cat, description: desc, rate: inr ? ri : ru }));
  } else if (mode === "packing") {
    items = (prof.packing ?? PACKING).map(([desc, sku, qty, unit, bin]) => ({ ...newItem(d), description: desc, code: sku, qty, unit, category: tpl.binColumn ? (bin ?? "") : "" }));
  } else {
    const std = prof.items ?? PROFILES.studio.items!;
    items = std
      .filter(([, , , , ri]) => ri > 0)
      .map(([desc, code, qty, unit, ri, ru, g, disc]) => ({ ...newItem(d), description: desc, code: gst || inr ? code : "", qty, unit, rate: inr ? ri : ru, taxPct: taxFor(g), discountPct: disc ?? 0 }));
  }

  const fields = templateFields(tpl, d.kind);
  const extras: DocData["extras"] = {};
  for (const k of fields) {
    const v = prof.extras?.[k] ?? tpl.defaults?.[k];
    if (v) extras[k] = v;
  }
  if (fields.includes("weekEnding")) extras.weekEnding = addDays(d.issueDate, -1);

  const out: DocData = {
    ...d,
    from: party(prof.from, inr, gst),
    to: party(prof.to, inr, gst),
    showShipTo: d.kind === "purchase-order" ? d.showShipTo : false,
    items,
    reference: cfg.referenceLabel ? (pick(prof.ref, d.kind) ?? REF[d.kind] ?? "") : "",
    extras,
    declaration: templateDeclaration(tpl, d.kind),
    notes: pick(prof.notes, d.kind) ?? cfg.defaultNotes,
    terms: pick(prof.terms, d.kind) ?? cfg.defaultTerms,
    shipping: prof.shipping && mode === "standard" ? (inr ? prof.shipping[0] : prof.shipping[1]) : 0,
    gstSplit: prof.interState ? "inter" : "auto",
    bank: inr
      ? { accountName: prof.from.name, bankName: "State Bank of India", accountNumber: "00000012345678", code: "IFSC: SBIN0001234", upi: `${prof.from.name.toLowerCase().replace(/[^a-z]/g, "").slice(0, 14)}@upi` }
      : { accountName: prof.from.name, bankName: "First National Bank", accountNumber: "000123456789", code: "Routing: 021000021", upi: "" },
    signatory: prof.signatory,
    amountPaid: 0,
  };
  if (d.kind === "purchase-order" && out.showShipTo) out.shipTo = { ...out.from, name: `${out.from.name} (warehouse)` };
  if (cfg.extra1Label && /payment/i.test(cfg.extra1Label)) out.extra1 = inr ? "UPI" : "Card";
  if (d.kind === "receipt") out.extra2 = inr ? "UPI ref 4321 8765 0912" : "Card ending 4242";
  if (d.kind === "credit-note") out.extra1 = "2 units returned, damaged in transit";
  if (d.kind === "timesheet") out.extra1 = `${docDate(addDays(d.issueDate, -14))} to ${docDate(addDays(d.issueDate, -1))}`;
  if (d.kind === "receipt" || (d.kind === "bill" && tpl.style.roll)) out.amountPaid = round2(computeTotals(out).total);
  return out;
}

/** The sample business name of a template (shown on its gallery thumbnail). */
export const sampleName = (id: SampleId) => PROFILES[id].from.name;

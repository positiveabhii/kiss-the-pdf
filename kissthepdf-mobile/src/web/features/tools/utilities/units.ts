// Copied from kissthepdf-web/src/features/tools/utilities/units.ts by scripts/sync-from-web.mjs (source sha256 cc3f31b12a8f).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Unit conversion engine. Every linear unit stores its exact size in the
 * quantity's base unit (metre, kilogram, square metre, litre, m/s, second,
 * bit, pascal, joule, watt, degree). Temperature and fuel economy are not
 * proportional, so their units carry explicit to/from-base functions.
 *
 * Factors are the legal definitions (international yard and pound of 1959,
 * US liquid gallon = 231 in³, imperial gallon = 4.54609 L, standard
 * atmosphere = 101 325 Pa, thermochemical calorie = 4.184 J, IT BTU, …).
 */

export type Unit = {
  id: string;
  name: string;
  symbol: string;
  /** Size of one unit in the base unit (linear units). */
  factor?: number;
  toBase?: (v: number) => number;
  fromBase?: (v: number) => number;
  /** Shown under the table, e.g. how a regional unit is defined. */
  note?: string;
};

export type Quantity = {
  id: string;
  name: string;
  units: Unit[];
  /** Default pair when the quantity is chosen. */
  defaults: [string, string];
  notes?: string[];
};

const IN = 0.0254;
const FT = 0.3048;
const YD = 0.9144;
const MI = 1609.344;
const LB = 0.45359237;
const GAL_US = 3.785411784; // litres
const GAL_UK = 4.54609; // litres
const G0 = 9.80665;
const LBF = LB * G0; // newtons
const BTU = 1055.05585262; // International Table BTU, joules
const AU = 149597870700;

const lin = (id: string, name: string, symbol: string, factor: number, note?: string): Unit => ({ id, name, symbol, factor, note });

export const QUANTITIES: Quantity[] = [
  {
    id: "length",
    name: "Length",
    defaults: ["m", "ft"],
    units: [
      lin("nm", "Nanometre", "nm", 1e-9),
      lin("um", "Micrometre", "µm", 1e-6),
      lin("mm", "Millimetre", "mm", 1e-3),
      lin("cm", "Centimetre", "cm", 1e-2),
      lin("m", "Metre", "m", 1),
      lin("km", "Kilometre", "km", 1e3),
      lin("in", "Inch", "in", IN),
      lin("ft", "Foot", "ft", FT),
      lin("yd", "Yard (gaj)", "yd", YD),
      lin("mi", "Mile", "mi", MI),
      lin("nmi", "Nautical mile", "nmi", 1852),
      lin("mil", "Thou (mil)", "mil", IN / 1000),
      lin("hand", "Hand", "hh", 4 * IN),
      lin("chain", "Chain", "ch", 22 * YD),
      lin("furlong", "Furlong", "fur", 220 * YD),
      lin("angstrom", "Ångström", "Å", 1e-10),
      lin("au", "Astronomical unit", "au", AU),
      lin("ly", "Light-year", "ly", 299792458 * 86400 * 365.25),
      lin("pc", "Parsec", "pc", (648000 / Math.PI) * AU),
    ],
  },
  {
    id: "weight",
    name: "Weight / mass",
    defaults: ["kg", "lb"],
    units: [
      lin("ug", "Microgram", "µg", 1e-9),
      lin("mg", "Milligram", "mg", 1e-6),
      lin("g", "Gram", "g", 1e-3),
      lin("kg", "Kilogram", "kg", 1),
      lin("quintal", "Quintal", "q", 100),
      lin("t", "Tonne (metric ton)", "t", 1000),
      lin("oz", "Ounce", "oz", LB / 16),
      lin("lb", "Pound", "lb", LB),
      lin("st", "Stone", "st", 14 * LB),
      lin("ton_us", "Short ton (US)", "ton", 2000 * LB),
      lin("ton_uk", "Long ton (UK)", "LT", 2240 * LB),
      lin("ct", "Carat", "ct", 2e-4),
      lin("gr", "Grain", "gr", LB / 7000),
      lin("ozt", "Troy ounce", "oz t", (480 * LB) / 7000),
      lin("tola", "Tola", "tola", (180 * LB) / 7000, "1 tola = 180 grains = 11.6638038 g, the definition used for gold and silver in India."),
    ],
  },
  {
    id: "temperature",
    name: "Temperature",
    defaults: ["c", "f"],
    units: [
      { id: "c", name: "Celsius", symbol: "°C", toBase: (v) => v + 273.15, fromBase: (k) => k - 273.15 },
      { id: "f", name: "Fahrenheit", symbol: "°F", toBase: (v) => ((v - 32) * 5) / 9 + 273.15, fromBase: (k) => ((k - 273.15) * 9) / 5 + 32 },
      { id: "k", name: "Kelvin", symbol: "K", toBase: (v) => v, fromBase: (k) => k },
      { id: "r", name: "Rankine", symbol: "°R", toBase: (v) => (v * 5) / 9, fromBase: (k) => (k * 9) / 5 },
      { id: "re", name: "Réaumur", symbol: "°Ré", toBase: (v) => (v * 5) / 4 + 273.15, fromBase: (k) => ((k - 273.15) * 4) / 5 },
    ],
    notes: ["Temperature scales have different zero points, so they are converted with a formula, not a single factor: °F = °C × 9/5 + 32 and K = °C + 273.15."],
  },
  {
    id: "area",
    name: "Area",
    defaults: ["ft2", "m2"],
    units: [
      lin("mm2", "Square millimetre", "mm²", 1e-6),
      lin("cm2", "Square centimetre", "cm²", 1e-4),
      lin("m2", "Square metre", "m²", 1),
      lin("are", "Are", "a", 100),
      lin("ha", "Hectare", "ha", 1e4),
      lin("km2", "Square kilometre", "km²", 1e6),
      lin("in2", "Square inch", "in²", IN * IN),
      lin("ft2", "Square foot", "ft²", FT * FT),
      lin("yd2", "Square yard (sq gaj)", "yd²", YD * YD),
      lin("acre", "Acre", "ac", 4840 * YD * YD),
      lin("mi2", "Square mile", "mi²", MI * MI),
      lin("cent", "Cent", "cent", 48.4 * YD * YD, "1 cent = 1/100 acre = 435.6 sq ft (used in Kerala, Tamil Nadu, Andhra Pradesh and Karnataka)."),
      lin("guntha", "Guntha", "guntha", 121 * YD * YD, "1 guntha = 1/40 acre = 121 sq yd = 1,089 sq ft (Maharashtra, Karnataka, Telangana, Gujarat)."),
      lin("ground", "Ground", "ground", 2400 * FT * FT, "1 ground = 2,400 sq ft (Chennai and Tamil Nadu)."),
    ],
    notes: [
      "Bigha, biswa, kanal, marla, katha and similar land units are not included because their size changes from state to state, and sometimes from district to district (a bigha can be anywhere from about 1,300 to over 27,000 sq ft). Check the definition used by your local land records office, then convert from square feet or square metres here.",
    ],
  },
  {
    id: "volume",
    name: "Volume",
    defaults: ["l", "gal_us"],
    units: [
      lin("ml", "Millilitre", "mL", 1e-3),
      lin("cl", "Centilitre", "cL", 1e-2),
      lin("l", "Litre", "L", 1),
      lin("kl", "Kilolitre", "kL", 1000),
      lin("cm3", "Cubic centimetre", "cm³", 1e-3),
      lin("m3", "Cubic metre", "m³", 1000),
      lin("in3", "Cubic inch", "in³", 0.016387064),
      lin("ft3", "Cubic foot", "ft³", 28.316846592),
      lin("yd3", "Cubic yard", "yd³", 764.554857984),
      lin("tsp_us", "Teaspoon (US)", "tsp", GAL_US / 768),
      lin("tbsp_us", "Tablespoon (US)", "tbsp", GAL_US / 256),
      lin("floz_us", "Fluid ounce (US)", "fl oz", GAL_US / 128),
      lin("cup_us", "Cup (US)", "cup", GAL_US / 16),
      lin("cup_metric", "Cup (metric)", "cup", 0.25),
      lin("pt_us", "Pint (US)", "pt", GAL_US / 8),
      lin("qt_us", "Quart (US)", "qt", GAL_US / 4),
      lin("gal_us", "Gallon (US)", "gal", GAL_US),
      lin("floz_uk", "Fluid ounce (UK)", "fl oz", GAL_UK / 160),
      lin("pt_uk", "Pint (UK)", "pt", GAL_UK / 8),
      lin("qt_uk", "Quart (UK)", "qt", GAL_UK / 4),
      lin("gal_uk", "Gallon (UK)", "gal", GAL_UK),
      lin("bbl", "Barrel (oil)", "bbl", 42 * GAL_US),
    ],
    notes: ["US and UK (imperial) gallons, pints and fluid ounces are different sizes: 1 US gallon = 3.785 L, 1 imperial gallon = 4.546 L."],
  },
  {
    id: "speed",
    name: "Speed",
    defaults: ["kmh", "mph"],
    units: [
      lin("ms", "Metre per second", "m/s", 1),
      lin("kmh", "Kilometre per hour", "km/h", 1 / 3.6),
      lin("mph", "Mile per hour", "mph", MI / 3600),
      lin("kn", "Knot", "kn", 1852 / 3600),
      lin("fts", "Foot per second", "ft/s", FT),
      lin("c", "Speed of light", "c", 299792458),
    ],
    notes: ["Mach is not listed because the speed of sound depends on air temperature (about 1,225 km/h at 15 °C at sea level)."],
  },
  {
    id: "time",
    name: "Time",
    defaults: ["h", "min"],
    units: [
      lin("ns", "Nanosecond", "ns", 1e-9),
      lin("us", "Microsecond", "µs", 1e-6),
      lin("ms", "Millisecond", "ms", 1e-3),
      lin("s", "Second", "s", 1),
      lin("min", "Minute", "min", 60),
      lin("h", "Hour", "h", 3600),
      lin("d", "Day", "d", 86400),
      lin("wk", "Week", "wk", 604800),
      lin("fortnight", "Fortnight", "fn", 1209600),
      lin("mo", "Month (average)", "mo", 2629746, "Average Gregorian month: 30.436875 days."),
      lin("yr", "Year (average)", "yr", 31556952, "Average Gregorian year: 365.2425 days."),
      lin("decade", "Decade", "dec", 315569520),
      lin("century", "Century", "c", 3155695200),
    ],
  },
  {
    id: "data",
    name: "Data storage",
    defaults: ["gb", "gib"],
    units: [
      lin("bit", "Bit", "bit", 1),
      lin("nibble", "Nibble", "nibble", 4),
      lin("byte", "Byte", "B", 8),
      lin("kbit", "Kilobit", "kbit", 1e3),
      lin("mbit", "Megabit", "Mbit", 1e6),
      lin("gbit", "Gigabit", "Gbit", 1e9),
      lin("kb", "Kilobyte", "kB", 8e3),
      lin("mb", "Megabyte", "MB", 8e6),
      lin("gb", "Gigabyte", "GB", 8e9),
      lin("tb", "Terabyte", "TB", 8e12),
      lin("pb", "Petabyte", "PB", 8e15),
      lin("kib", "Kibibyte", "KiB", 8 * 1024),
      lin("mib", "Mebibyte", "MiB", 8 * 1024 ** 2),
      lin("gib", "Gibibyte", "GiB", 8 * 1024 ** 3),
      lin("tib", "Tebibyte", "TiB", 8 * 1024 ** 4),
      lin("pib", "Pebibyte", "PiB", 8 * 1024 ** 5),
    ],
    notes: [
      "kB, MB, GB and TB are decimal (SI): 1 GB = 1,000,000,000 bytes, which is how drive makers label capacity. KiB, MiB, GiB and TiB are binary: 1 GiB = 1,073,741,824 bytes, which is what Windows shows but labels as \"GB\". That is why a 1 TB drive shows about 931 GB.",
    ],
  },
  {
    id: "pressure",
    name: "Pressure",
    defaults: ["bar", "psi"],
    units: [
      lin("pa", "Pascal", "Pa", 1),
      lin("hpa", "Hectopascal", "hPa", 100),
      lin("kpa", "Kilopascal", "kPa", 1000),
      lin("mpa", "Megapascal", "MPa", 1e6),
      lin("mbar", "Millibar", "mbar", 100),
      lin("bar", "Bar", "bar", 1e5),
      lin("atm", "Standard atmosphere", "atm", 101325),
      lin("psi", "Pound per square inch", "psi", LBF / (IN * IN)),
      lin("ksi", "Kilopound per square inch", "ksi", (1000 * LBF) / (IN * IN)),
      lin("kgfcm2", "Kilogram-force per cm²", "kgf/cm²", G0 * 1e4),
      lin("torr", "Torr", "Torr", 101325 / 760),
      lin("mmhg", "Millimetre of mercury", "mmHg", 133.322387415),
      lin("inhg", "Inch of mercury", "inHg", 133.322387415 * 25.4),
      lin("mmh2o", "Millimetre of water", "mmH₂O", G0),
    ],
    notes: ["Tyre pressure gauges in India and the US use psi; 1 bar ≈ 14.5 psi. 1 kgf/cm² is sometimes written as \"kg\" on Indian air pumps and is close to, but not the same as, 1 bar."],
  },
  {
    id: "energy",
    name: "Energy",
    defaults: ["kcal", "kj"],
    units: [
      lin("j", "Joule", "J", 1),
      lin("kj", "Kilojoule", "kJ", 1e3),
      lin("mj", "Megajoule", "MJ", 1e6),
      lin("cal", "Calorie (small)", "cal", 4.184),
      lin("kcal", "Kilocalorie (food Calorie)", "kcal", 4184),
      lin("wh", "Watt-hour", "Wh", 3600),
      lin("kwh", "Kilowatt-hour (unit)", "kWh", 3.6e6),
      lin("btu", "British thermal unit", "BTU", BTU),
      lin("therm", "Therm (US)", "thm", 105480400),
      lin("ftlbf", "Foot-pound", "ft·lbf", FT * LBF),
      lin("ev", "Electronvolt", "eV", 1.602176634e-19),
      lin("erg", "Erg", "erg", 1e-7),
    ],
    notes: ["The Calorie on food labels is a kilocalorie (1 kcal = 4.184 kJ, thermochemical definition). One \"unit\" on an electricity bill is 1 kWh = 3.6 MJ."],
  },
  {
    id: "power",
    name: "Power",
    defaults: ["kw", "hp"],
    units: [
      lin("mw_milli", "Milliwatt", "mW", 1e-3),
      lin("w", "Watt", "W", 1),
      lin("kw", "Kilowatt", "kW", 1e3),
      lin("mw", "Megawatt", "MW", 1e6),
      lin("hp", "Horsepower (mechanical)", "hp", 550 * FT * LBF),
      lin("ps", "Metric horsepower (PS)", "PS", 75 * G0),
      lin("btuh", "BTU per hour", "BTU/h", BTU / 3600),
      lin("tr", "Ton of refrigeration", "TR", (12000 * BTU) / 3600),
      lin("kcalh", "Kilocalorie per hour", "kcal/h", 4184 / 3600),
      lin("ftlbfs", "Foot-pound per second", "ft·lbf/s", FT * LBF),
    ],
    notes: ["Air conditioner \"tons\" are cooling capacity (1 TR = 12,000 BTU/h ≈ 3.517 kW of heat removed), not the electricity the unit draws."],
  },
  {
    id: "fuel",
    name: "Fuel economy",
    defaults: ["kml", "l100km"],
    units: [
      { id: "kml", name: "Kilometres per litre", symbol: "km/L", toBase: (v) => v, fromBase: (b) => b },
      { id: "l100km", name: "Litres per 100 km", symbol: "L/100 km", toBase: (v) => 100 / v, fromBase: (b) => 100 / b },
      { id: "mpg_us", name: "Miles per gallon (US)", symbol: "mpg (US)", toBase: (v) => (v * MI) / 1000 / GAL_US, fromBase: (b) => (b * 1000 * GAL_US) / MI },
      { id: "mpg_uk", name: "Miles per gallon (UK)", symbol: "mpg (UK)", toBase: (v) => (v * MI) / 1000 / GAL_UK, fromBase: (b) => (b * 1000 * GAL_UK) / MI },
      { id: "mpl", name: "Miles per litre", symbol: "mi/L", toBase: (v) => (v * MI) / 1000, fromBase: (b) => (b * 1000) / MI },
    ],
    notes: ["L/100 km works the other way round from km/L and mpg: a lower number means a more efficient vehicle, so it is converted with a reciprocal, not a factor."],
  },
  {
    id: "angle",
    name: "Angle",
    defaults: ["deg", "rad"],
    units: [
      lin("deg", "Degree", "°", 1),
      lin("rad", "Radian", "rad", 180 / Math.PI),
      lin("mrad", "Milliradian", "mrad", 0.18 / Math.PI),
      lin("grad", "Gradian", "gon", 0.9),
      lin("arcmin", "Minute of arc", "′", 1 / 60),
      lin("arcsec", "Second of arc", "″", 1 / 3600),
      lin("turn", "Turn", "tr", 360),
    ],
  },
];

export function getQuantity(id: string): Quantity {
  return QUANTITIES.find((q) => q.id === id) ?? QUANTITIES[0];
}

export function getUnit(q: Quantity, id: string): Unit {
  return q.units.find((u) => u.id === id) ?? q.units[0];
}

function toBase(u: Unit, v: number): number {
  return u.toBase ? u.toBase(v) : v * (u.factor as number);
}

function fromBase(u: Unit, b: number): number {
  return u.fromBase ? u.fromBase(b) : b / (u.factor as number);
}

/** Converts `value` from unit `from` to unit `to` within quantity `q`. */
export function convert(q: Quantity | string, value: number, from: string, to: string): number {
  const quantity = typeof q === "string" ? getQuantity(q) : q;
  const a = getUnit(quantity, from);
  const b = getUnit(quantity, to);
  if (a.id === b.id) return value;
  // Linear → linear: one division keeps rounding error to a single step.
  if (a.factor !== undefined && b.factor !== undefined) return (value * a.factor) / b.factor;
  return fromBase(b, toBase(a, value));
}

/**
 * Formats a converted value with up to `sig` significant digits in the
 * visitor's locale, switching to scientific notation when it is very large
 * or very small.
 */
export function formatValue(v: number, sig = 10, locale?: string): string {
  if (Number.isNaN(v)) return "—";
  if (!Number.isFinite(v)) return v > 0 ? "∞" : "−∞";
  if (v === 0) return "0";
  const abs = Math.abs(v);
  const lc = locale ?? (typeof navigator !== "undefined" ? navigator.language : "en-US");
  if (abs >= 1e15 || abs < 1e-6) {
    const [m, e] = v.toExponential(Math.max(0, sig - 1)).split("e");
    const mant = m.includes(".") ? m.replace(/0+$/, "").replace(/\.$/, "") : m;
    return `${mant} × 10^${Number(e)}`;
  }
  return new Intl.NumberFormat(lc, { maximumSignificantDigits: sig }).format(v);
}

/** Plain (unlocalised) value for copying into other software. */
export function plainValue(v: number, sig = 10): string {
  if (!Number.isFinite(v)) return "";
  const s = Number(v.toPrecision(sig));
  return String(s);
}

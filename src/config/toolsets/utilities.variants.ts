import type { ToolVariant } from "@/config/tool-variants";

/**
 * Preset pages of this category's tools: a distinct search phrase that opens a
 * base tool with props pre-set (e.g. /base64-decode → Base64 tool in decode mode).
 */

const converterSteps = (what: string, example: string) => ({
  name: `How to Convert ${what}`,
  description: `Convert ${what.toLowerCase()} units in three steps.`,
  steps: [
    { name: "Enter a value", text: `Type the number in the Value box, for example ${example}.` },
    { name: "Pick the units", text: "Choose the unit you have in From and the unit you want in To. Use Swap units to reverse the direction." },
    { name: "Read or copy the result", text: "The answer appears at once with the conversion factor. The table below lists the same value in every unit; set Precision or download it as CSV." },
  ],
});

export const utilitiesVariants: ToolVariant[] = [
  {
    slug: "length-converter",
    baseToolId: "unit-converter",
    label: "Length",
    toolProps: { quantity: "length", from: "m", to: "ft" },
    definition: {
      name: "Length Converter",
      description: "Convert metres, feet, inches, centimetres, kilometres, miles and more.",
      seoTitle: "Length Converter: m, ft, in, cm, km, mi",
      seoDescription:
        "Convert length between metres, feet, inches, cm, kilometres, miles, yards and nautical miles with exact factors. See every unit at once. Free and private.",
      keywords: ["length converter", "meter to feet", "cm to inches", "feet to meters", "inches to cm", "km to miles", "length conversion calculator", "height converter"],
      seoH1: "Length Converter",
      introParagraph:
        "Convert any length or distance between metric and imperial units: millimetres, centimetres, metres and kilometres, inches, feet, yards and miles, plus nautical miles, thou (mil), hands, chains, furlongs, ångströms, astronomical units, light-years and parsecs. It uses the exact international definitions agreed in 1959, so 1 inch is exactly 2.54 cm and 1 foot is exactly 0.3048 m. Type a value and you see the answer, the multiplication factor and a table with the same length in every unit, which is handy when you need centimetres and inches and feet for the same measurement. Swap the direction with one click, choose how many significant digits to show, and copy a value or download the whole table as CSV. Common uses include heights in feet and inches, screen and furniture sizes, running distances in km and miles, and engineering drawings in mm. Everything is calculated in your browser.",
      howTo: converterSteps("Length", "1.75"),
      faqs: [
        { question: "How many feet are in a metre?", answer: "1 metre = 3.28084 feet (exactly 1 ÷ 0.3048). To convert metres to feet, divide by 0.3048; to convert feet to metres, multiply by 0.3048." },
        { question: "How do I convert cm to inches?", answer: "Divide centimetres by 2.54, because 1 inch is defined as exactly 2.54 cm. For example, 30 cm ÷ 2.54 = 11.81 inches." },
        { question: "How do I convert my height from cm to feet and inches?", answer: "Divide the height in cm by 2.54 to get inches, then divide by 12: the whole number is feet and the remainder is inches. 170 cm = 66.93 in = 5 ft 6.9 in." },
        { question: "How many kilometres is a mile?", answer: "1 mile = 1.609344 km exactly, and 1 km = 0.621371 miles. A nautical mile, used at sea and in aviation, is longer: exactly 1,852 m." },
        { question: "Is a gaj the same as a yard?", answer: "Yes. In India the gaj is used as the yard, 0.9144 m or 3 feet. Plot sizes in square gaj are square yards; use the [Area Converter](/area-converter) for those." },
      ],
    },
  },
  {
    slug: "weight-converter",
    baseToolId: "unit-converter",
    label: "Weight",
    toolProps: { quantity: "weight", from: "kg", to: "lb" },
    definition: {
      name: "Weight Converter (kg to lbs)",
      description: "Convert kilograms, pounds, grams, ounces, stones, tonnes and tola.",
      seoTitle: "Weight Converter: kg to lbs, g, oz, Stone",
      seoDescription:
        "Convert kg to lbs and back, plus grams, ounces, stones, tonnes, carats and tola, using the exact 1 lb = 0.45359237 kg. Every unit at once. Free, private.",
      keywords: ["kg to lbs", "lbs to kg", "weight converter", "kg to pounds", "grams to ounces", "stone to kg", "pounds to kg converter", "tola to grams"],
      seoH1: "Weight Converter: kg to lbs and More",
      introParagraph:
        "Convert body weight, parcel weight, recipe quantities or jewellery between kilograms and pounds and every other common unit of mass: micrograms, milligrams, grams, kilograms, quintals and metric tonnes; ounces, pounds and stones; US short tons and UK long tons; carats, grains, troy ounces and the tola used for gold and silver in India. The pound is defined as exactly 0.45359237 kg, and every other unit here is built from exact definitions, so the converter gives precise results rather than rounded rules of thumb. Enter a value to see the answer, the conversion factor and a table listing the same weight in every unit at once. Swap units with one click, choose the number of significant digits, copy a single value or download the table as CSV. It works for gym logs, shipping limits, baby weights, cooking and lab work alike, and runs entirely in your browser.",
      howTo: converterSteps("Weight", "72"),
      faqs: [
        { question: "How do I convert kg to lbs?", answer: "Multiply kilograms by 2.20462 (exactly 1 ÷ 0.45359237). For example, 70 kg × 2.20462 = 154.32 lb. To go from lbs to kg, multiply by 0.45359237." },
        { question: "How many pounds are in a stone?", answer: "A stone is exactly 14 pounds, which is 6.35029318 kg. UK body weights are often given in stones and pounds, such as 11 st 4 lb = 158 lb." },
        { question: "How many grams are in an ounce?", answer: "1 avoirdupois ounce = 28.349523125 g. A troy ounce, used for precious metals, is heavier: 31.1034768 g." },
        { question: "How many grams is one tola?", answer: "1 tola = 11.6638038 g, defined as 180 grains. It is still used for gold and silver in India, Pakistan and the Gulf. 10 grams is about 0.857 tola." },
        { question: "Is weight the same as mass?", answer: "Strictly, kilograms and pounds measure mass, while weight is a force. In everyday use the words mean the same thing, and on Earth the conversion between them is the same." },
      ],
    },
  },
  {
    slug: "temperature-converter",
    baseToolId: "unit-converter",
    label: "Temperature",
    toolProps: { quantity: "temperature", from: "c", to: "f" },
    definition: {
      name: "Temperature Converter",
      description: "Convert Celsius, Fahrenheit, Kelvin, Rankine and Réaumur.",
      seoTitle: "Temperature Converter: °C to °F and Kelvin",
      seoDescription:
        "Convert Celsius to Fahrenheit, Fahrenheit to Celsius and either to Kelvin, Rankine or Réaumur with exact formulas. See every scale at once. Free and private.",
      keywords: ["celsius to fahrenheit", "fahrenheit to celsius", "temperature converter", "c to f", "f to c", "celsius to kelvin", "body temperature converter", "oven temperature conversion"],
      seoH1: "Temperature Converter",
      introParagraph:
        "Convert a temperature between Celsius, Fahrenheit and Kelvin, and also Rankine and Réaumur, with the exact formulas rather than a rough doubling trick. Temperature is different from other units because the scales start at different zero points, so the converter goes through absolute temperature (Kelvin) for every pair and handles negative values and temperatures below freezing correctly. Type a value to see the result in your chosen scale plus a table with every scale side by side, so you can check a fever reading in °F, an oven setting from an American recipe, the weather in another country or a lab value in kelvin in one place. Use Swap units to reverse the direction, choose the number of significant digits, and copy the value or download the table as CSV. The calculation runs in your browser and nothing is sent anywhere.",
      howTo: converterSteps("Temperature", "37 or -40"),
      faqs: [
        { question: "What is the formula for Celsius to Fahrenheit?", answer: "°F = °C × 9/5 + 32. For example, 30 °C × 1.8 + 32 = 86 °F. The reverse is °C = (°F − 32) × 5/9." },
        { question: "What is normal body temperature in Fahrenheit?", answer: "The traditional value of 37 °C equals 98.6 °F. Healthy body temperature varies a little through the day, roughly 36.1–37.2 °C (97–99 °F)." },
        { question: "How do I convert Celsius to Kelvin?", answer: "Add 273.15: K = °C + 273.15. 0 °C is 273.15 K, and absolute zero, 0 K, is −273.15 °C. Kelvin is written without a degree sign." },
        { question: "At what temperature are Celsius and Fahrenheit equal?", answer: "At −40. Setting °F = °C in °F = °C × 9/5 + 32 gives −40 °C = −40 °F." },
        { question: "Why can't I just multiply by a factor?", answer: "Because the scales have different zero points. A change of 1 °C equals a change of 1.8 °F, but 1 °C itself is 33.8 °F, so the offset of 32 must be included." },
      ],
    },
  },
  {
    slug: "area-converter",
    baseToolId: "unit-converter",
    label: "Area",
    toolProps: { quantity: "area", from: "ft2", to: "m2" },
    definition: {
      name: "Area Converter",
      description: "Convert sq ft, sq m, acres, hectares, sq yards (gaj), cents and guntha.",
      seoTitle: "Area Converter: Sq Ft, Sq M, Acre, Hectare",
      seoDescription:
        "Convert square feet to square metres, acres, hectares, square yards (gaj), cents, guntha and grounds with exact factors. Notes on regional land units. Free.",
      keywords: ["area converter", "sq ft to sq m", "square feet to square meters", "acre to sq ft", "hectare to acre", "sq yard to sq ft", "cent to sq ft", "guntha to sq ft"],
      seoH1: "Area Converter",
      introParagraph:
        "Convert floor area, plot size and farm land between metric, imperial and standard Indian units. The converter covers square millimetres to square kilometres, ares and hectares, square inches, feet, yards and miles, acres, and the Indian land units that have one fixed size: the cent (1/100 acre, 435.6 sq ft), the guntha (1/40 acre, 1,089 sq ft) and the Chennai ground (2,400 sq ft). Square yards are listed as sq gaj because that is how many Indian plots are sold. Bigha, biswa, kanal, marla and katha are deliberately left out: their size changes from state to state and sometimes between districts, so a single number would be wrong for many readers. If you know your local definition in square feet, convert from there. Type an area to see the answer, the factor and a table with every unit, and copy or download it. Everything runs in your browser.",
      howTo: converterSteps("Area", "1200"),
      faqs: [
        { question: "How do I convert square feet to square metres?", answer: "Multiply by 0.09290304 (because 1 ft = 0.3048 m, and 0.3048² = 0.09290304). A 1,200 sq ft flat is 111.48 m². To go back, divide by 0.09290304 or multiply by 10.7639." },
        { question: "How many square feet are in an acre?", answer: "1 acre = 43,560 sq ft = 4,840 sq yd = 4,046.8564224 m². One hectare is 10,000 m², about 2.4711 acres." },
        { question: "How many square feet are in a cent and a guntha?", answer: "1 cent = 435.6 sq ft (1/100 acre), used in Kerala, Tamil Nadu, Andhra Pradesh and Karnataka. 1 guntha = 1,089 sq ft (1/40 acre, 121 sq yd), used in Maharashtra, Karnataka, Telangana and Gujarat." },
        { question: "Why is there no bigha, kanal or marla?", answer: "Because there is no single size. A bigha ranges from about 1,300 sq ft to over 27,000 sq ft depending on the state, and marla and kanal also vary by region. Ask your land records office for the local value in sq ft and convert from that." },
        { question: "Is a square yard the same as a gaj?", answer: "Yes. In Indian property listings, 1 gaj or 1 sq gaj means 1 square yard: 9 sq ft or 0.83612736 m². A 200 gaj plot is 1,800 sq ft." },
      ],
    },
  },
  {
    slug: "volume-converter",
    baseToolId: "unit-converter",
    label: "Volume",
    toolProps: { quantity: "volume", from: "l", to: "gal_us" },
    definition: {
      name: "Volume Converter",
      description: "Convert litres, millilitres, gallons, cups, fluid ounces and cubic units.",
      seoTitle: "Volume Converter: Litres, Gallons, Cups, ml",
      seoDescription:
        "Convert litres to gallons, ml to cups or fluid ounces, and cubic feet to litres. Separate US and UK units, exact factors, every unit at once. Free and private.",
      keywords: ["volume converter", "liters to gallons", "ml to oz", "gallons to liters", "cups to ml", "cubic feet to liters", "liquid volume conversion", "fl oz to ml"],
      seoH1: "Volume Converter",
      introParagraph:
        "Convert liquid and solid volumes between millilitres, centilitres, litres, kilolitres, cubic centimetres and cubic metres, cubic inches, feet and yards, and the kitchen and fuel units people actually use: teaspoons, tablespoons, cups, fluid ounces, pints, quarts and gallons. US and UK (imperial) measures are kept separate because they differ: a US gallon is 3.785411784 L while an imperial gallon is 4.54609 L, and the pints and fluid ounces differ too. A metric cup (250 ml) and an oil barrel (42 US gallons) are included as well. Enter a value to get the result, the conversion factor and a table with the same volume in every unit, which makes recipe scaling, fuel tank sizes, water tank capacity in cubic metres and medicine doses easy to compare. Swap, set the precision, copy or download as CSV. It all runs locally in your browser.",
      howTo: converterSteps("Volume", "20"),
      faqs: [
        { question: "How many litres are in a gallon?", answer: "A US gallon is exactly 3.785411784 litres. An imperial (UK) gallon is exactly 4.54609 litres, about 20% larger. To convert litres to US gallons, divide by 3.785411784." },
        { question: "How many ml are in a cup?", answer: "A US cup is 236.588 ml (1/16 US gallon) and a metric cup, used in Australia, New Zealand and many recipes, is 250 ml. Check which one your recipe means." },
        { question: "How many ml are in a fluid ounce?", answer: "1 US fluid ounce = 29.5735295625 ml. 1 UK fluid ounce = 28.4130625 ml. A 500 ml bottle is about 16.9 US fl oz." },
        { question: "How many litres are in a cubic metre?", answer: "Exactly 1,000 litres. A water tank of 2 m × 1 m × 1 m holds 2 m³, which is 2,000 litres. 1 cubic foot is 28.316846592 litres." },
        { question: "Can I convert grams to ml here?", answer: "Not directly, because grams measure mass and ml measure volume. For water 1 ml weighs about 1 g, but flour, oil and sugar differ, so you need the ingredient's density." },
      ],
    },
  },
  {
    slug: "speed-converter",
    baseToolId: "unit-converter",
    label: "Speed",
    toolProps: { quantity: "speed", from: "kmh", to: "mph" },
    definition: {
      name: "Speed Converter",
      description: "Convert km/h, mph, m/s, knots and feet per second.",
      seoTitle: "Speed Converter: km/h to mph, m/s, Knots",
      seoDescription:
        "Convert km/h to mph, mph to km/h, and either to metres per second, knots or feet per second using exact factors. All units shown together. Free and private.",
      keywords: ["speed converter", "km/h to mph", "mph to km/h", "m/s to km/h", "knots to km/h", "kph to mph", "speed conversion calculator"],
      seoH1: "Speed Converter",
      introParagraph:
        "Convert speeds between kilometres per hour, miles per hour, metres per second, knots, feet per second and the speed of light. Road signs and car speedometers use km/h or mph, physics problems use m/s, aviation and shipping use knots, and some sports and engineering specs use ft/s, so having all of them side by side saves repeated lookups. The factors are exact: a mile is 1.609344 km and a knot is one nautical mile (1,852 m) per hour, so 1 mph is exactly 1.609344 km/h and 1 knot is exactly 1.852 km/h. Enter a speed to see the converted value, the multiplication factor and a table of every unit. Swap direction, change the number of significant digits, and copy a value or download the table as CSV. Mach is not listed because the speed of sound changes with air temperature. Everything runs in your browser.",
      howTo: converterSteps("Speed", "100"),
      faqs: [
        { question: "How do I convert km/h to mph?", answer: "Divide by 1.609344, or multiply by 0.621371. For example, 100 km/h ÷ 1.609344 = 62.14 mph. To go from mph to km/h, multiply by 1.609344." },
        { question: "How do I convert m/s to km/h?", answer: "Multiply by 3.6, because one hour has 3,600 seconds and a kilometre has 1,000 metres. 10 m/s = 36 km/h. To convert km/h to m/s, divide by 3.6." },
        { question: "How fast is a knot?", answer: "One knot is one nautical mile per hour: exactly 1.852 km/h, or about 1.15078 mph and 0.514444 m/s." },
        { question: "Why is Mach not included?", answer: "Mach 1 is the local speed of sound, which depends on air temperature: about 1,225 km/h at 15 °C at sea level and lower at altitude. A fixed factor would be misleading." },
      ],
    },
  },
  {
    slug: "data-storage-converter",
    baseToolId: "unit-converter",
    label: "Data storage",
    toolProps: { quantity: "data", from: "gb", to: "gib" },
    definition: {
      name: "Data Storage Converter",
      description: "Convert bits, bytes, KB, MB, GB, TB and their binary KiB, MiB, GiB, TiB.",
      seoTitle: "Data Storage Converter: MB, GB, TB, GiB",
      seoDescription:
        "Convert bytes, KB, MB, GB and TB, binary KiB, MiB, GiB and TiB, and bits. See why a 1 TB drive shows 931 GB. Every unit at once. Free, runs in your browser.",
      keywords: ["data storage converter", "gb to mb", "mb to gb", "tb to gb", "gb to gib", "bytes to mb", "mbps to mb/s", "kb to mb converter"],
      seoH1: "Data Storage Converter",
      introParagraph:
        "Convert digital storage and data sizes between bits, nibbles and bytes, the decimal SI units kB, MB, GB, TB and PB, and the binary units KiB, MiB, GiB, TiB and PiB. The difference matters: drive makers and network speeds count in powers of 1,000, while Windows and many apps count in powers of 1,024 but still print \"GB\". That is why a new 1 TB drive appears as about 931 GB, and why a 256 GB phone shows less free space than expected. This converter keeps the two systems apart and shows both, so you can see exactly where the gap comes from. It also converts bits to bytes, which helps turn an internet plan in megabits per second into the megabytes per second a download dialog shows. Enter a size, pick From and To, and read the full table of every unit, then copy or download it. It runs locally.",
      howTo: converterSteps("Data Sizes", "500"),
      faqs: [
        { question: "Is 1 GB 1,000 MB or 1,024 MB?", answer: "In SI units, 1 GB = 1,000 MB = 1,000,000,000 bytes. The binary unit, 1 GiB, is 1,024 MiB = 1,073,741,824 bytes. Many operating systems show binary values but label them GB." },
        { question: "Why does my 1 TB drive show only 931 GB?", answer: "The drive holds 1,000,000,000,000 bytes (decimal TB). Windows divides by 1,024³ and shows 931.32, calling it GB though it means GiB. No space is missing." },
        { question: "How many bits are in a byte?", answer: "8. Internet speeds are quoted in bits per second, so a 100 Mbps connection transfers at most 12.5 MB per second (100 ÷ 8), before overheads." },
        { question: "What is the difference between KB and KiB?", answer: "1 kB (kilobyte) = 1,000 bytes; 1 KiB (kibibyte) = 1,024 bytes. The IEC introduced the -bi- names so the binary sizes would have unambiguous symbols." },
      ],
    },
  },
  {
    slug: "pressure-converter",
    baseToolId: "unit-converter",
    label: "Pressure",
    toolProps: { quantity: "pressure", from: "bar", to: "psi" },
    definition: {
      name: "Pressure Converter",
      description: "Convert bar, psi, kPa, atm, mmHg, kgf/cm² and more.",
      seoTitle: "Pressure Converter: Bar, PSI, kPa, atm",
      seoDescription:
        "Convert bar to psi, psi to kPa, atm, mmHg, torr, inHg and kgf/cm² using exact definitions. Useful for tyres, weather and blood pressure units. Free and private.",
      keywords: ["pressure converter", "bar to psi", "psi to bar", "psi to kpa", "kpa to psi", "atm to pa", "mmhg to kpa", "kg/cm2 to psi"],
      seoH1: "Pressure Converter",
      introParagraph:
        "Convert pressure between pascals, hectopascals, kilopascals and megapascals, millibar and bar, standard atmospheres, psi and ksi, kilogram-force per square centimetre, torr, millimetres and inches of mercury, and millimetres of water. Tyre gauges show psi or bar, weather maps use hPa or millibar, blood pressure is measured in mmHg, hydraulic and engineering specs use MPa or ksi, and older Indian equipment often says kgf/cm², so one page that converts all of them is useful. The factors come from definitions: 1 bar is 100,000 Pa, 1 atm is 101,325 Pa, and 1 psi is one pound-force per square inch, about 6,894.757 Pa. Enter a value to see the converted pressure, the factor and a table in every unit. Swap direction, choose the precision, and copy a value or download the table. All calculations happen in your browser.",
      howTo: converterSteps("Pressure", "2.2"),
      faqs: [
        { question: "How do I convert bar to psi?", answer: "Multiply by 14.5038. 1 bar = 100,000 Pa and 1 psi = 6,894.757 Pa, so 2.2 bar ≈ 31.9 psi. To go from psi to bar, divide by 14.5038." },
        { question: "Is 1 kg/cm² the same as 1 bar?", answer: "Close, but not equal. 1 kgf/cm² = 98,066.5 Pa = 0.980665 bar = 14.223 psi. Air pumps that show \"kg\" usually mean kgf/cm²." },
        { question: "How many kPa is 1 psi?", answer: "1 psi = 6.894757 kPa. A car tyre at 32 psi is about 220.6 kPa or 2.21 bar." },
        { question: "What is standard atmospheric pressure?", answer: "1 atm = 101,325 Pa = 1,013.25 hPa = 760 mmHg = 14.696 psi. Weather reports in hPa and millibar use the same numbers, since 1 hPa = 1 mbar." },
        { question: "What is mmHg used for?", answer: "Mainly blood pressure and vacuum. 1 mmHg ≈ 133.322 Pa, nearly the same as 1 torr (101,325 ÷ 760 Pa). A reading of 120/80 mmHg is about 16.0/10.7 kPa." },
      ],
    },
  },
  {
    slug: "energy-converter",
    baseToolId: "unit-converter",
    label: "Energy",
    toolProps: { quantity: "energy", from: "kcal", to: "kj" },
    definition: {
      name: "Energy Converter",
      description: "Convert kcal, kJ, joules, kWh, BTU, calories and electronvolts.",
      seoTitle: "Energy Converter: kcal, kJ, kWh, BTU, J",
      seoDescription:
        "Convert kcal to kJ, joules to calories, kWh to MJ and BTU, plus therms, foot-pounds and electronvolts, with exact factors. Every unit at once. Free and private.",
      keywords: ["energy converter", "kcal to kj", "kj to kcal", "calories to joules", "kwh to joules", "btu to kwh", "joules to kwh", "energy unit conversion"],
      seoH1: "Energy Converter",
      introParagraph:
        "Convert energy between joules, kilojoules and megajoules, calories and kilocalories, watt-hours and kilowatt-hours, British thermal units, US therms, foot-pounds, ergs and electronvolts. Food labels in some countries print kilojoules while others print kcal (the \"Calories\" you count), electricity bills charge per kWh or \"unit\", heating and air-conditioning specs use BTU, and physics uses joules and electronvolts, so this page lets you move between all of them. It uses the thermochemical calorie (exactly 4.184 J), the International Table BTU (1,055.05585262 J) and the exact definition 1 kWh = 3,600,000 J. Because every factor is exact, converting there and back returns the number you started with, apart from the digits you choose to display. Type a value to see the result, the conversion factor and a table of every unit, then swap, adjust the precision, copy or download as CSV. Nothing you enter leaves your browser.",
      howTo: converterSteps("Energy", "250"),
      faqs: [
        { question: "How do I convert kcal to kJ?", answer: "Multiply by 4.184. A 250 kcal snack is 1,046 kJ. To convert kJ to kcal, divide by 4.184." },
        { question: "Is a food Calorie the same as a calorie?", answer: "No. The Calorie (capital C) on food labels is a kilocalorie, 1,000 small calories or 4.184 kJ. When people say a meal has 500 calories, they mean 500 kcal." },
        { question: "How many joules are in a kWh?", answer: "1 kWh = 3,600,000 J = 3.6 MJ, because it is 1,000 watts for 3,600 seconds. One unit on an electricity bill is 1 kWh." },
        { question: "How many BTU are in a kWh?", answer: "About 3,412.14 BTU (3,600,000 ÷ 1,055.05585262). A 12,000 BTU/h air conditioner moves about 3.5 kW of heat; see the [Unit Converter](/unit-converter) power section." },
      ],
    },
  },
  {
    slug: "percentage-change-calculator",
    baseToolId: "percentage-calculator",
    label: "% change",
    toolProps: { mode: "change" },
    definition: {
      name: "Percentage Change Calculator",
      description: "Percentage increase or decrease between two values, with the formula.",
      seoTitle: "Percentage Change Calculator (Increase/Decrease)",
      seoDescription:
        "Find the percentage change between an old and a new value, as an increase or decrease, with the absolute change, multiplier and % difference. Free and private.",
      keywords: ["percentage change calculator", "percent change", "percentage increase calculator", "percentage decrease calculator", "percent change formula", "percentage difference calculator", "how to calculate percentage change"],
      seoH1: "Percentage Change Calculator",
      introParagraph:
        "Work out how much something went up or down in percentage terms: a price rise, a fall in sales, a salary hike, a change in marks or a stock's move. Enter the old value in From and the new value in To, and the calculator shows the percentage increase or decrease with its sign, the absolute change, the multiplier (new ÷ old), and the reverse change needed to get back. It also gives the symmetric percentage difference, which is the right measure when neither value is the starting point, for example when comparing two shops' prices. The working is shown with the formula, so you can copy it into homework or a report. Negative starting values are handled by dividing by the absolute value, and a start of zero is flagged instead of returning a meaningless infinity. Other percentage questions are one tab away, and everything is worked out in your browser.",
      howTo: {
        name: "How to Calculate Percentage Change",
        description: "Get the increase or decrease in three steps.",
        steps: [
          { name: "Enter the old value", text: "Type the starting number in From (old value)." },
          { name: "Enter the new value", text: "Type the later number in To (new value)." },
          { name: "Read the change", text: "See the percentage change with its sign, the absolute change, the multiplier and the percentage difference. Switch tabs for other percentage questions." },
        ],
      },
      faqs: [
        { question: "What is the formula for percentage change?", answer: "Percentage change = (new − old) ÷ |old| × 100. From 80 to 100: (100 − 80) ÷ 80 × 100 = +25%. A negative result is a decrease." },
        { question: "Why is a 50% fall not undone by a 50% rise?", answer: "Because each percentage is taken of a different base. 100 falling 50% gives 50; 50 rising 50% gives only 75. Getting back to 100 needs a 100% rise." },
        { question: "What is the difference between percentage change and percentage difference?", answer: "Percentage change measures against the old value. Percentage difference compares two values with no order: |a − b| ÷ ((a + b) ÷ 2) × 100. For 80 and 100 it is 22.22%." },
        { question: "What are percentage points?", answer: "The plain difference between two percentages. An interest rate going from 5% to 6% rose by 1 percentage point, which is a 20% increase." },
        { question: "Can I calculate a change from zero?", answer: "No. Any change from 0 is an infinite percentage, so the calculator flags it and suggests using the absolute difference instead. Use the [Percentage Calculator](/percentage-calculator) for other forms." },
      ],
    },
  },
  {
    slug: "percentage-to-cgpa-calculator",
    baseToolId: "cgpa-to-percentage-calculator",
    label: "% to CGPA",
    toolProps: { direction: "toCgpa" },
    definition: {
      name: "Percentage to CGPA Calculator",
      description: "Convert a percentage to CGPA with the CBSE rule or your own multiplier.",
      seoTitle: "Percentage to CGPA Calculator (CBSE and More)",
      seoDescription:
        "Convert your percentage to CGPA using the CBSE ÷ 9.5 rule, a simple ÷ 10, a 4-point scale or your own university's multiplier. Formula shown. Free and private.",
      keywords: ["percentage to cgpa", "percentage to cgpa calculator", "convert percentage to cgpa", "percentage to gpa", "marks to cgpa", "cbse percentage to cgpa", "percentage to cgpa formula"],
      seoH1: "Percentage to CGPA Calculator",
      introParagraph:
        "Turn a percentage into a CGPA when a form, scholarship or foreign university asks for grade points but your mark sheet shows marks. Choose the conversion rule first, because there is no single official formula: CBSE's indicative rule divides the percentage by 9.5, many universities simply divide by 10, some use (percentage ÷ 10) + 0.75, and a 4-point GPA can be estimated by dividing by 25. If your institution publishes a different multiplier, pick Custom and type it in. The calculator shows the CGPA, the formula it used and a check that converts the answer back, and it caps the result at the top of the scale. Be careful with official applications: many universities and employers only accept the conversion printed on your transcript, or their own table, so treat this as a guide and confirm with your institution. It runs in your browser.",
      howTo: {
        name: "How to Convert Percentage to CGPA",
        description: "Get your CGPA in three steps.",
        steps: [
          { name: "Enter your percentage", text: "Type it in the Percentage box." },
          { name: "Pick the conversion rule", text: "Choose CBSE (× 9.5), Simple 10-point, VTU, 4-point GPA or Custom multiplier and enter the multiplier if needed." },
          { name: "Read the CGPA", text: "See the CGPA, the formula used and a check value. Switch to CGPA → Percentage to go the other way." },
        ],
      },
      faqs: [
        { question: "How do I convert percentage to CGPA?", answer: "Divide the percentage by the multiplier your board or university uses. With the CBSE rule, CGPA = percentage ÷ 9.5, so 85% ÷ 9.5 = 8.95. With a simple 10-point rule, 85% ÷ 10 = 8.5." },
        { question: "Is the 9.5 rule official for universities?", answer: "No. CBSE described × 9.5 as an indicative conversion for its own 10-point grades. Universities set their own rules, and some never convert. Use the formula on your transcript." },
        { question: "How do I convert a percentage to a 4.0 GPA?", answer: "A rough linear estimate is GPA = percentage ÷ 25, so 80% ≈ 3.2. Agencies such as WES use course-by-course tables instead, so the official figure may differ." },
        { question: "Why is my CGPA capped at 10?", answer: "Because 10 is the top of the scale. Under the × 9.5 rule, any percentage of 95% or above corresponds to the maximum CGPA of 10." },
        { question: "How do I convert CGPA back to percentage?", answer: "Multiply by the same factor, for example 8.6 × 9.5 = 81.7%. Use the [CGPA to Percentage Calculator](/cgpa-to-percentage-calculator)." },
      ],
    },
  },
];

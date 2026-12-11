import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";

const H2 = (how: string) => [how, "Frequently Asked Questions", "Related Tools"];

export const extraDateDefinitions: ToolDefinition[] = [
  {
    id: "leap-year-checker",
    name: "Leap Year Checker & Generator",
    description: "Check whether any year is a leap year with Gregorian rules, nearest leap years, or list ranges.",
    category: "Utilities",
    href: "/leap-year-checker",
    icon: "Calendar",
    status: "implemented",
    seoTitle: "Leap Year Checker & Range List Online",
    seoDescription:
      "Check if any year is a leap year with Gregorian divisibility rules, find previous and next leap years, or list all leap years in a range.",
    keywords: ["leap year checker", "is it a leap year", "leap year calculator", "list of leap years", "gregorian leap year rule"],
    seoH1: "Leap Year Checker & Calculator",
    seoH2s: H2("How to Check a Leap Year"),
    introParagraph:
      "Quickly check whether any historical or future year between 1 and 9999 has 366 days and February 29, along with why century years such as 1900 and 2100 are skipped while 2000 was kept. Enter a single year to inspect exact ÷4, ÷100, and ÷400 rule checks plus the previous and next leap years, or switch tabs to generate an exportable CSV table listing every leap year across any custom century or multi-decade span.",
    howTo: {
      name: "How to Check Leap Years",
      description: "Verify single years or list century leap years in three steps.",
      steps: [
        { name: "Choose Check or Range mode", text: "Pick single year verification or List leap years in range." },
        { name: "Enter year(s)", text: "Type any year or range up to 5,000 years wide." },
        { name: "Read verdict & dates", text: "Review Gregorian rule flags or download the leap-year CSV table." },
      ],
    },
    faqs: [
      { question: "Why wasn't 1900 a leap year?", answer: "Years divisible by 100 are skipped unless they are also divisible by 400—so 1600 and 2000 were leap years, while 1900 and 2100 are common years." },
      { question: "How many days are in a leap year?", answer: "366 days instead of 365, adding February 29." },
      { question: "Can I find the day of the week for Feb 29?", answer: "Yes, test any date in the [Day of Week Calculator](/day-of-week-calculator)." },
      { question: "Are historical dates supported?", answer: "Yes, checks apply proleptic Gregorian rules cleanly from year 1 to 9999." },
    ],
    relatedTools: ["day-of-week-calculator", "date-difference-calculator", "days-until-calculator", "random-date-generator"],
  },
  {
    id: "days-until-calculator",
    name: "Days Until / Since Calculator",
    description: "Count exact calendar days, weekdays, weeks, hours, and seconds until or since any target date.",
    category: "Utilities",
    href: "/days-until-calculator",
    icon: "CalendarClock",
    status: "implemented",
    seoTitle: "Days Until Calculator: Count Days to Any Date",
    seoDescription:
      "Calculate how many calendar days, weekdays, weeks, hours, and seconds remain until (or have passed since) any target calendar date.",
    keywords: ["days until calculator", "how many days until", "days since date calculator", "date countdown days", "days left calculator"],
    seoH1: "Days Until / Since Calculator",
    seoH2s: H2("How to Count Days to a Date"),
    introParagraph:
      "Find out immediately how many days remain until an exam, wedding, contract renewal, vacation, or year-end deadline—or how many days have elapsed since a past milestone. Select any target calendar date and reference start date (today by default) to see exact day count, weeks and leftover days, Monday–Friday weekdays inside the span, target weekday name, and total hours, minutes, and seconds.",
    howTo: {
      name: "How to Calculate Days Until a Date",
      description: "Count calendar days and weekdays to any date in three steps.",
      steps: [
        { name: "Pick Target date", text: "Choose the future event or past milestone date." },
        { name: "Pick Reference date", text: "Leave today selected or customize the starting date." },
        { name: "Read breakdown", text: "View days, weekdays, weeks, and hours instantly." },
      ],
    },
    faqs: [
      { question: "Does it count weekdays excluding weekends?", answer: "Yes, the stats panel displays both total calendar days and Monday–Friday weekdays." },
      { question: "Want custom holiday exclusions too?", answer: "Use [Working Days Calculator](/working-days-calculator) to exclude public holidays." },
      { question: "Want a live ticking clock instead of date counts?", answer: "Open [Countdown to Date](/countdown-to-date) for a real-time ticking countdown card." },
      { question: "Does it work for past dates?", answer: "Yes, dates earlier than your reference date clearly show Days since." },
    ],
    relatedTools: ["countdown-to-date", "date-difference-calculator", "working-days-calculator", "add-subtract-days"],
  },
  {
    id: "excel-date-converter",
    name: "Excel Serial Date Converter",
    description: "Convert Excel serial numbers (45658) to ISO dates and dates back to Excel 1900 / 1904 serials.",
    category: "Utilities",
    href: "/excel-date-converter",
    icon: "FileSpreadsheet",
    status: "implemented",
    seoTitle: "Excel Serial Date Converter (1900 & 1904)",
    seoDescription:
      "Convert Excel numeric serial dates like 45658 to YYYY-MM-DD timestamps and convert dates back to 1900 or Mac 1904 serial numbers.",
    keywords: ["excel date converter", "excel serial number to date", "convert excel serial date", "45000 in excel date", "date to excel serial"],
    seoH1: "Excel Serial Date Converter",
    seoH2s: H2("How to Convert Excel Serial Dates"),
    introParagraph:
      "Spreadsheets exported to CSV or JSON often leak raw numeric serial codes such as 45658 or 46022.5 instead of readable dates. Microsoft Excel stores dates as day counts since January 1, 1900 (or January 1, 1904 on legacy Mac workbooks) with fractional decimals capturing hours and minutes. Convert serial numbers—including decimals—back into unambiguous YYYY-MM-DD timestamps and weekdays, or convert dates back into exact Excel serials, accurately honoring Excel's intentional 1900 leap-year compatibility offset.",
    howTo: {
      name: "How to Convert Excel Serial Dates",
      description: "Translate Excel numbers and ISO dates in three steps.",
      steps: [
        { name: "Pick direction", text: "Choose Serial → Date or Date → Serial." },
        { name: "Choose date system", text: "Keep 1900 (Windows/default) or switch to 1904 for old Mac workbooks." },
        { name: "Enter value", text: "Type an Excel number or YYYY-MM-DD string to convert instantly." },
      ],
    },
    faqs: [
      { question: "Why does Excel serial 60 equal non-existent Feb 29, 1900?", answer: "Excel preserved a deliberate 1980s Lotus 1-2-3 bug treating 1900 as a leap year so old spreadsheets wouldn't break." },
      { question: "What do decimal parts like 45658.5 mean?", answer: "Fractions represent time of day: .5 equals 12:00:00 noon, .25 equals 06:00 AM." },
      { question: "Need Unix epoch timestamps instead of Excel serials?", answer: "Use our [Timestamp Converter](/timestamp-converter) for Unix seconds and milliseconds." },
      { question: "Need Astronomical Julian Days?", answer: "Switch to our [Julian Date Converter](/julian-date-converter)." },
    ],
    relatedTools: ["julian-date-converter", "timestamp-converter", "date-formatter", "date-difference-calculator"],
  },
  {
    id: "julian-date-converter",
    name: "Julian Date & MJD Converter",
    description: "Convert between Gregorian dates, Astronomical Julian Date (JD), Modified JD, and Ordinal YYYY-DDD.",
    category: "Utilities",
    href: "/julian-date-converter",
    icon: "Compass",
    status: "implemented",
    seoTitle: "Julian Date Converter (JD, MJD & Ordinal)",
    seoDescription:
      "Convert Gregorian UTC dates to Astronomical Julian Date (JD), Modified Julian Date (MJD), and YYYY-DDD ordinal dates, and back.",
    keywords: ["julian date converter", "julian day calculator", "modified julian date converter", "ordinal date converter", "jd to date"],
    seoH1: "Julian Date (JD / MJD) Converter",
    seoH2s: H2("How to Convert Julian Dates"),
    introParagraph:
      "Astronomy logs, satellite telemetry, physics datasets, and legacy enterprise databases frequently index time using continuous Julian Day numbers or Modified Julian Dates rather than calendar months. Enter any UTC date and time (YYYY-MM-DD HH:MM:SS) to compute exact Astronomical Julian Date (JD, measured from noon), Integer Julian Day Number (JDN), Modified Julian Date (MJD), NASA Truncated JD, and ISO YYYY-DDD ordinal day-of-year—or enter any decimal Julian Date to recover the UTC calendar timestamp.",
    howTo: {
      name: "How to Convert Julian Days",
      description: "Switch between Gregorian calendar and Julian Day counts in three steps.",
      steps: [
        { name: "Choose conversion tab", text: "Pick Calendar Date → Julian or Julian Date → Calendar." },
        { name: "Enter date or JD", text: "Type a YYYY-MM-DD HH:MM:SS UTC string or a Julian number like 2451545." },
        { name: "Inspect equivalents", text: "Read JDN, astronomical JD, Modified JD, and ISO ordinal date together." },
      ],
    },
    faqs: [
      { question: "Why does J2000 (Jan 1, 2000 12:00 UTC) equal 2451545.0?", answer: "Astronomical Julian Days begin at noon UTC (12:00) so astronomical night observations share one continuous date." },
      { question: "What is Modified Julian Date (MJD)?", answer: "MJD = JD − 2400000.5, resetting the day start to midnight UTC on November 17, 1858." },
      { question: "What is ISO Ordinal date YYYY-DDD?", answer: "It pairs the four-digit year with the zero-padded day count from 001 to 366 (e.g. 2026-001 = Jan 1)." },
      { question: "Need Excel 1900 spreadsheet serial dates instead?", answer: "Use the [Excel Serial Date Converter](/excel-date-converter)." },
    ],
    relatedTools: ["excel-date-converter", "timestamp-converter", "week-number-calculator", "date-formatter"],
  },
  {
    id: "random-date-generator",
    name: "Random Date Generator",
    description: "Generate up to 500 random dates between start and end bounds, weekdays-only, unique, and sorted.",
    category: "Utilities",
    href: "/random-date-generator",
    icon: "Dices",
    status: "implemented",
    seoTitle: "Random Date Generator (Range & Weekdays)",
    seoDescription:
      "Generate 1 to 500 random dates in a range, optionally filtered to weekdays, unique dates only, sorted, and ready to copy. Free.",
    keywords: ["random date generator", "generate random dates", "random calendar date picker", "random weekday generator", "mock date generator"],
    seoH1: "Random Date Generator",
    seoH2s: H2("How to Generate Random Dates"),
    introParagraph:
      "Seed test databases, schedule sample deliveries, pick randomized calendar dates for raffles or QA fixtures without repetitive copying. Pick any start and end date range, choose between 1 and 500 output dates, optionally exclude Saturdays and Sundays with Weekdays only, enforce Unique dates only without duplicates, sort chronologically or randomly, and select ISO YYYY-MM-DD, US, EU, or readable output strings ready to copy to clipboard in one click.",
    howTo: {
      name: "How to Generate Random Calendar Dates",
      description: "Produce customized random date lists in three steps.",
      steps: [
        { name: "Set range", text: "Choose Start date and End date." },
        { name: "Pick filters & format", text: "Set count, Weekdays only, uniqueness, sort order, and output format." },
        { name: "Copy or reroll", text: "Copy the list or click Generate New Random Dates for fresh picks." },
      ],
    },
    faqs: [
      { question: "Can it guarantee no duplicate dates?", answer: "Yes, keep Unique dates only checked (as long as enough calendar/weekday days exist in your chosen window)." },
      { question: "How do I exclude weekends?", answer: "Check Weekdays only (Mon–Fri) so Saturday and Sunday dates are never drawn." },
      { question: "Need full mock CSV/JSON rows with emails too?", answer: "Use the [Mock Data Generator](/mock-data-generator) for multi-column fake datasets." },
      { question: "Are dates picked locally?", answer: "Yes, generation runs strictly in browser JavaScript." },
    ],
    relatedTools: ["random-number-generator", "random-picker", "mock-data-generator", "leap-year-checker"],
  },
];

export const extraDateVariants: ToolVariant[] = [
  {
    slug: "business-days-calculator",
    baseToolId: "working-days-calculator",
    label: "Business Days",
    toolProps: {},
    definition: {
      name: "Business Days Calculator",
      description: "Count business days between dates with configurable weekend days and pasted public holidays.",
      seoTitle: "Business Days Calculator (Exclude Weekends)",
      seoDescription:
        "Count business days between two dates excluding customizable weekends (Mon–Fri or 2nd/4th Saturdays) and pasted public holidays.",
      keywords: ["business days calculator", "count business days between dates", "workdays calculator", "exclude weekends holidays calculator", "business day counter"],
      seoH1: "Business Days Calculator",
      introParagraph:
        "Calculate exact working business days for shipping SLAs, notice periods, invoice net-30 terms, or court deadlines. Pick your start and end dates, choose standard Saturday–Sunday weekends, Friday–Saturday Gulf weekends, or Indian bank 2nd and 4th Saturdays, and paste a list of regional public holidays to omit them accurately—with every non-working day logged below.",
      howTo: {
        name: "How to Calculate Business Days",
        description: "Find exact working business days between dates in three steps.",
        steps: [
          { name: "Choose dates", text: "Pick your start date and end date." },
          { name: "Set weekend & holidays", text: "Pick weekend pattern and paste public holidays if needed." },
          { name: "Read business day count", text: "View net business days alongside weekend and holiday counts." },
        ],
      },
      faqs: [
        { question: "Does it support 2nd and 4th Saturday bank schedules?", answer: "Yes, pick that preset in the weekend menu." },
        { question: "Can I add custom public holidays?", answer: "Yes, paste YYYY-MM-DD dates with optional labels into the Holidays box." },
        { question: "Does it export the holiday breakdown?", answer: "Check the table below the result for every counted holiday inside your window." },
        { question: "Need calendar days without exclusions?", answer: "Try [Days Until Calculator](/days-until-calculator) or [Date Difference Calculator](/date-difference-calculator)." },
      ],
    },
  },
  {
    slug: "date-format-converter",
    baseToolId: "date-formatter",
    label: "Format Date",
    toolProps: {},
    definition: {
      name: "Date Format Converter (ISO, RFC & Custom)",
      description: "Reformat Unix timestamps, ISO strings, or calendar dates into strftime, moment tokens, RFC 2822, or locale strings.",
      seoTitle: "Date Format Converter: ISO, RFC 2822 & Custom",
      seoDescription:
        "Convert any date or Unix timestamp into ISO 8601, RFC 2822, strftime, token patterns, and international locale formats in any zone.",
      keywords: ["date format converter", "convert date format online", "iso 8601 date converter", "strftime date formatter", "date pattern formatter"],
      seoH1: "Date Format Converter",
      introParagraph:
        "Convert any date input—'now', Unix seconds or milliseconds, ISO 8601 timestamps, or readable dates—into standardized formats needed across APIs, databases, email headers, and international UI. Inspect ISO 8601, RFC 2822, and 16 world locales at once, or customize strftime and moment/dayjs token patterns cleanly across any IANA time zone.",
      howTo: {
        name: "How to Convert a Date Format",
        description: "Parse and reformat timestamps in three steps.",
        steps: [
          { name: "Enter source time", text: "Type 'now', a Unix timestamp, or an ISO/local date string." },
          { name: "Select timezone & locale", text: "Pick target IANA zone and formatting locale." },
          { name: "Copy formatted date", text: "Copy ISO, RFC 2822, or your custom pattern output." },
        ],
      },
      faqs: [
        { question: "Which input styles are recognized?", answer: "Unix seconds/ms, ISO 8601, RFC 2822 strings, local YYYY-MM-DD HH:MM:SS, and 'now'." },
        { question: "Does it support strftime codes like %Y-%m-%d?", answer: "Yes, toggle strftime patterns and test presets directly." },
        { question: "Need Excel serial dates instead?", answer: "Use [Excel Serial Date Converter](/excel-date-converter)." },
        { question: "Is time conversion computed offline?", answer: "Yes, Intl and pure JavaScript math execute inside your browser." },
      ],
    },
  },
  {
    slug: "time-duration-calculator",
    baseToolId: "time-calculator",
    label: "Time Duration",
    toolProps: { mode: "clock" },
    definition: {
      name: "Time Duration & Clock Calculator",
      description: "Add or subtract a duration from any time of day, or sum lists of h:mm:ss times.",
      seoTitle: "Time Duration Calculator (Add & Subtract Time)",
      seoDescription:
        "Add or subtract hours, minutes, and seconds from a clock time, or sum a list of durations in h:mm:ss format. Instant 12h & 24h output.",
      keywords: ["time duration calculator", "add time to clock", "subtract hours minutes seconds", "hh mm ss calculator", "sum durations calculator"],
      seoH1: "Time Duration Calculator",
      introParagraph:
        "Find the exact end time of a flight, recording session, baking timer, or work shift by adding or subtracting durations such as 7:45 or 2h 30m directly against a clock time—including automatic next-day / previous-day rollover tracking and 12h AM/PM display. Switch back to Sum list anytime to add dozens of video clips or timesheet durations at once.",
      howTo: {
        name: "How to Add or Subtract Time Duration",
        description: "Compute target clock times or total hours in three steps.",
        steps: [
          { name: "Set clock start time", text: "Enter your starting time in HH:MM:SS format." },
          { name: "Choose Add or Subtract", text: "Pick whether to move forward or backward in time." },
          { name: "Enter duration", text: "Type 7:45, 2h 30m, or raw minutes and read 24h/12h results." },
        ],
      },
      faqs: [
        { question: "Does it tell me if a shift crosses midnight?", answer: "Yes, day rollovers (+1 day, -1 day) appear beside the 24-hour and 12-hour results." },
        { question: "Can I add a whole column of video clip lengths?", answer: "Switch Calculate to Sum list or visit [Duration Calculator](/duration-calculator)." },
        { question: "Need a multi-day weekly work timesheet?", answer: "Use our [Work Hours Calculator](/work-hours-calculator) for Mon–Sun clock-in/break tables." },
        { question: "Does anything leave my browser?", answer: "No, everything runs locally." },
      ],
    },
  },
];

export const extraDevVariants: ToolVariant[] = [
  {
    slug: "date-to-timestamp",
    baseToolId: "timestamp-converter",
    label: "Date → Epoch",
    toolProps: {},
    definition: {
      name: "Date to Unix Timestamp Converter",
      description: "Convert a calendar date, clock time, and IANA timezone into Unix epoch seconds and milliseconds.",
      seoTitle: "Date to Unix Timestamp Converter Online Free",
      seoDescription:
        "Convert any calendar date, time, and time zone into Unix epoch seconds and milliseconds, ISO 8601 UTC, and RFC 2822.",
      keywords: ["date to unix timestamp", "date to epoch converter", "convert date to epoch", "timestamp from date", "human date to unix seconds"],
      seoH1: "Date to Unix Timestamp Converter",
      introParagraph:
        "Convert human dates into machine Unix epoch integers for database queries, API expiration claims, cron tests, and log filters. Enter your calendar date, time of day, and source IANA time zone under Date to timestamp to get exact 10-digit Unix seconds and 13-digit milliseconds alongside ISO 8601 UTC and live ticking current epoch clocks.",
      howTo: {
        name: "How to Convert a Date to Epoch",
        description: "Turn a calendar date and zone into Unix seconds in three steps.",
        steps: [
          { name: "Open Date to timestamp", text: "Pick Date, Time, and In time zone in the Date to timestamp panel." },
          { name: "Copy seconds or ms", text: "Read Unix seconds (10-digit) and Unix milliseconds (13-digit)." },
          { name: "Inspect DST warnings", text: "See automatic alerts if the local clock hits a Daylight Saving transition." },
        ],
      },
      faqs: [
        { question: "Should APIs store seconds or milliseconds?", answer: "JWT/Unix utilities traditionally use seconds; JavaScript Date.now(), Java, and many APIs use milliseconds." },
        { question: "Does it handle Daylight Saving ambiguity?", answer: "Yes, it warns when a chosen wall-clock minute does not exist or happens twice." },
        { question: "Want to convert Unix seconds back to readable dates?", answer: "Paste any epoch number into [Unix Timestamp Converter](/unix-timestamp-converter)." },
        { question: "Need Excel serial numbers instead of 1970 epoch?", answer: "Use [Excel Serial Date Converter](/excel-date-converter)." },
      ],
    },
  },
  {
    slug: "decimal-to-octal",
    baseToolId: "number-base-converter",
    label: "Dec → Octal",
    toolProps: { from: 10, to: 8 },
    definition: {
      name: "Decimal to Octal Converter",
      description: "Convert decimal integers of any size into base-8 octal accurately using BigInt arithmetic.",
      seoTitle: "Decimal to Octal Converter Online Free",
      seoDescription:
        "Convert decimal integers of any size to base-8 octal (plus binary and hex) accurately with arbitrary-precision BigInt.",
      keywords: ["decimal to octal", "decimal to octal converter", "convert decimal to base 8", "base 10 to base 8", "dec to oct"],
      seoH1: "Decimal to Octal Converter",
      introParagraph:
        "Translate base-10 decimal integers into base-8 octal notation used in Unix file permissions, chmod masks, and computer architecture exercises. Arbitrary-precision BigInt handles small integers like 493 (755 octal) as well as huge 64-bit numbers cleanly without floating-point rounding, showing binary, hex, and base-36 simultaneously.",
      howTo: {
        name: "How to Convert Decimal to Octal",
        description: "Turn decimal numbers into base-8 in three steps.",
        steps: [
          { name: "Type decimal integer", text: "Enter any whole number in the Decimal row." },
          { name: "Read Octal output", text: "Copy the base-8 Octal row right next to it." },
          { name: "Inspect bits or negatives", text: "Use the Two's complement panel when working with signed widths." },
        ],
      },
      faqs: [
        { question: "Where is octal used today?", answer: "Unix/Linux file permissions such as chmod 755 and 644 represent three groups of 3-bit octal digits." },
        { question: "Does octal only use digits 0 through 7?", answer: "Yes, base-8 excludes 8 and 9." },
        { question: "Want to convert octal back to decimal?", answer: "Edit the Octal row directly or open [Octal to Decimal](/octal-to-decimal)." },
        { question: "Is BigInt precision supported?", answer: "Yes, huge 64-bit and 128-bit integers convert with zero truncation." },
      ],
    },
  },
  {
    slug: "octal-to-decimal",
    baseToolId: "number-base-converter",
    label: "Octal → Dec",
    toolProps: { from: 8, to: 10 },
    definition: {
      name: "Octal to Decimal Converter",
      description: "Convert base-8 octal values (including 0o prefix) to decimal, binary, and hexadecimal.",
      seoTitle: "Octal to Decimal Converter Online Free",
      seoDescription:
        "Convert base-8 octal numbers (with optional 0o prefix) to exact decimal, binary, and hex using arbitrary-precision BigInt.",
      keywords: ["octal to decimal", "octal to decimal converter", "convert base 8 to decimal", "0o to decimal", "oct to dec"],
      seoH1: "Octal to Decimal Converter",
      introParagraph:
        "Type or paste any base-8 octal number—such as Unix permission 755 or literal 0o173—into the Octal field and see its exact decimal, binary, and hexadecimal equivalents instantly. Invalid digits such as 8 or 9 are caught clearly, while exact BigInt math avoids precision loss across long integers.",
      howTo: {
        name: "How to Convert Octal to Decimal",
        description: "Decode base-8 values in three steps.",
        steps: [
          { name: "Enter octal digits", text: "Type digits 0–7 (0o prefix optional) in the Octal field." },
          { name: "Read Decimal", text: "Inspect the Decimal, Binary, and Hex rows together." },
          { name: "Copy output", text: "Click Copy beside the Decimal value." },
        ],
      },
      faqs: [
        { question: "How do you convert octal 755 to decimal manually?", answer: "Compute 7×8² + 5×8¹ + 5×8⁰ = 448 + 40 + 5 = 493." },
        { question: "Are 0o prefixes accepted?", answer: "Yes, 0o755 and 755 parse identically." },
        { question: "Can I convert decimal back to octal?", answer: "Yes, edit the Decimal field or open [Decimal to Octal](/decimal-to-octal)." },
        { question: "Is data sent over the network?", answer: "No, all radix math executes in-browser." },
      ],
    },
  },
  {
    slug: "binary-to-hex",
    baseToolId: "number-base-converter",
    label: "Bin → Hex",
    toolProps: { from: 2, to: 16 },
    definition: {
      name: "Binary to Hexadecimal Converter",
      description: "Convert arbitrarily long binary bitstrings directly into uppercase or lowercase hexadecimal.",
      seoTitle: "Binary to Hex Converter Online Free (Exact)",
      seoDescription:
        "Convert binary strings of any length into hexadecimal, octal, and decimal with digit grouping and two's complement support. Free.",
      keywords: ["binary to hex", "binary to hexadecimal converter", "convert binary to hex", "base 2 to base 16", "bin to hex online"],
      seoH1: "Binary to Hexadecimal Converter",
      introParagraph:
        "Each hexadecimal digit summarizes exactly four binary bits (one nibble), making binary-to-hex essential when reading memory dumps, color registers, bitmasks, and hardware specs. Paste long bitstrings with spaces or 0b prefixes into Binary and get exact BigInt-precision hexadecimal immediately alongside decimal and octal.",
      howTo: {
        name: "How to Convert Binary to Hex",
        description: "Turn base-2 bits into base-16 hex nibbles in three steps.",
        steps: [
          { name: "Paste binary bits", text: "Type 0s and 1s into Binary (spaces and 0b allowed)." },
          { name: "Pick formatting", text: "Toggle Uppercase hex or Group digits if desired." },
          { name: "Copy Hexadecimal", text: "Copy the base-16 hex output directly." },
        ],
      },
      faqs: [
        { question: "Why is binary 1111 equal to F in hex?", answer: "1111₂ = 8 + 4 + 2 + 1 = 15, written as F in base-16 hexadecimal." },
        { question: "Does it preserve leading precision on 64-bit / 128-bit values?", answer: "Yes, arbitrary-precision BigInt never rounds bits." },
        { question: "Need the reverse hex-to-binary conversion?", answer: "Use [Hex to Binary Converter](/hex-to-binary)." },
        { question: "Does it require any upload?", answer: "No, completely client-side." },
      ],
    },
  },
  {
    slug: "hex-to-binary",
    baseToolId: "number-base-converter",
    label: "Hex → Bin",
    toolProps: { from: 16, to: 2 },
    definition: {
      name: "Hexadecimal to Binary Converter",
      description: "Expand hexadecimal values (with or without 0x) into exact binary bit sequences and nibble groups.",
      seoTitle: "Hex to Binary Converter Online Free (Bit View)",
      seoDescription:
        "Convert hexadecimal literals (0xDEADBEEF) into exact binary bits with optional 4-bit nibble grouping and two's complement. Free.",
      keywords: ["hex to binary", "hexadecimal to binary converter", "convert hex to bits", "0x to binary", "hex to bin online"],
      seoH1: "Hexadecimal to Binary Converter",
      introParagraph:
        "Expand 0x-prefixed hex literals, RGB channels, bitflags, or hash digests into exact 0/1 binary patterns using BigInt precision. Turn on Group digits to space out 4-bit nibbles neatly (1111 1111) so bit positions are effortless to audit, and inspect signed two's complement bit patterns across 8, 16, 32, or 64 bits.",
      howTo: {
        name: "How to Convert Hex to Binary",
        description: "Expand hex nibbles to binary bits in three steps.",
        steps: [
          { name: "Enter hex value", text: "Type hexadecimal digits (with or without 0x) into Hexadecimal." },
          { name: "Toggle grouping", text: "Enable Group digits to cluster 4-bit nibbles cleanly." },
          { name: "Copy binary output", text: "Click Copy beside Binary to grab the bitstring." },
        ],
      },
      faqs: [
        { question: "How do I expand hex A5 to binary by hand?", answer: "Replace each hex digit with 4 binary bits: A = 1010 and 5 = 0101, giving 10100101." },
        { question: "Are large hashes and 64-bit constants exact?", answer: "Yes, BigInt processes arbitrary hex lengths without loss." },
        { question: "Want binary back to hex?", answer: "Use [Binary to Hex Converter](/binary-to-hex)." },
        { question: "Can I see signed two's complement values?", answer: "Open Two's complement in the panel to pick 8, 16, 32, 64, or 128 bits." },
      ],
    },
  },
];

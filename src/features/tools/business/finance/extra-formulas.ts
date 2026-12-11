export type CreditCardScheduleRow = {
  month: number;
  payment: number;
  interest: number;
  principal: number;
  balance: number;
};

export type CreditCardPayoffResult = {
  months: number;
  totalPaid: number;
  totalInterest: number;
  neverPaysOff: boolean;
  rows: CreditCardScheduleRow[];
};

/**
 * Simulates monthly credit card payoff with daily/monthly APR accrual.
 * When `mode === "minimum"`, pays `max(minDollar, balance * minPct / 100)` capped at payoff balance.
 */
export function creditCardPayoff(
  balance: number,
  aprPct: number,
  fixedMonthlyPayment: number,
  options?: { minPct?: number; minDollar?: number; useMinimum?: boolean; maxMonths?: number }
): CreditCardPayoffResult {
  const maxMonths = options?.maxMonths ?? 600;
  const r = aprPct / 12 / 100;
  let bal = balance;
  let totalPaid = 0;
  let totalInterest = 0;
  const rows: CreditCardScheduleRow[] = [];

  for (let m = 1; m <= maxMonths && bal > 0.005; m++) {
    const interest = bal * r;
    let pay = fixedMonthlyPayment;
    if (options?.useMinimum) {
      const pctPay = bal * ((options.minPct ?? 2) / 100);
      pay = Math.max(options.minDollar ?? 25, pctPay);
    }
    if (!options?.useMinimum && pay <= interest && m === 1 && bal > 0) {
      return { months: Infinity, totalPaid: Infinity, totalInterest: Infinity, neverPaysOff: true, rows: [] };
    }
    const due = bal + interest;
    const actualPay = Math.min(pay, due);
    const principal = actualPay - interest;
    if (principal <= 0 && actualPay < due) {
      return { months: Infinity, totalPaid: Infinity, totalInterest: Infinity, neverPaysOff: true, rows };
    }
    bal = Math.max(0, due - actualPay);
    if (bal < 0.005) bal = 0;
    totalPaid += actualPay;
    totalInterest += interest;
    rows.push({ month: m, payment: actualPay, interest, principal, balance: bal });
  }

  return {
    months: rows.length,
    totalPaid,
    totalInterest,
    neverPaysOff: bal > 0.005,
    rows,
  };
}

/**
 * Compares baseline amortization against accelerated payoff with extra monthly
 * payment plus an optional one-time lump sum applied on month 1.
 */
export function loanPayoffComparison(
  principal: number,
  annualRatePct: number,
  months: number,
  extraMonthly: number,
  lumpSum = 0
): {
  basePayment: number;
  baseTotalInterest: number;
  baseTotalPaid: number;
  newMonths: number;
  newTotalInterest: number;
  newTotalPaid: number;
  interestSaved: number;
  monthsSaved: number;
  rows: { month: number; payment: number; principal: number; interest: number; balance: number }[];
} {
  const r = annualRatePct / 12 / 100;
  const basePayment = r === 0 ? principal / months : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  const baseTotalPaid = basePayment * months;
  const baseTotalInterest = baseTotalPaid - principal;

  let bal = Math.max(0, principal - Math.min(principal, lumpSum));
  let newTotalInterest = 0;
  let newTotalPaid = Math.min(principal, lumpSum);
  const rows: { month: number; payment: number; principal: number; interest: number; balance: number }[] = [];

  for (let m = 1; m <= months && bal > 0.005; m++) {
    const interest = bal * r;
    const targetPay = basePayment + extraMonthly;
    const actualPay = Math.min(targetPay, bal + interest);
    const paidPrincipal = actualPay - interest;
    bal = Math.max(0, bal - paidPrincipal);
    if (bal < 0.005) bal = 0;
    newTotalInterest += interest;
    newTotalPaid += actualPay;
    rows.push({ month: m, payment: actualPay, principal: paidPrincipal, interest, balance: bal });
  }

  return {
    basePayment,
    baseTotalInterest,
    baseTotalPaid,
    newMonths: rows.length,
    newTotalInterest,
    newTotalPaid,
    interestSaved: Math.max(0, baseTotalInterest - newTotalInterest),
    monthsSaved: Math.max(0, months - rows.length),
    rows,
  };
}

export type DepreciationMethod = "sl" | "ddb" | "syd";
export type DepreciationRow = { year: number; startValue: number; expense: number; accumulated: number; endValue: number };

/** Calculates annual asset depreciation schedule via Straight-Line, Declining Balance, or Sum-of-Years'-Digits. */
export function depreciationSchedule(
  cost: number,
  salvage: number,
  lifeYears: number,
  method: DepreciationMethod,
  decliningFactor = 2
): { depreciableBase: number; rows: DepreciationRow[] } {
  const depreciableBase = Math.max(0, cost - salvage);
  const rows: DepreciationRow[] = [];
  let book = cost;
  let accumulated = 0;
  const sydSum = (lifeYears * (lifeYears + 1)) / 2;

  for (let y = 1; y <= lifeYears; y++) {
    let expense = 0;
    if (method === "sl") {
      expense = depreciableBase / lifeYears;
    } else if (method === "ddb") {
      const rate = decliningFactor / lifeYears;
      expense = Math.min(book * rate, Math.max(0, book - salvage));
      if (y === lifeYears && book - expense > salvage) {
        expense = book - salvage;
      }
    } else {
      expense = depreciableBase * ((lifeYears - y + 1) / sydSum);
    }
    const startValue = book;
    book = Math.max(salvage, book - expense);
    accumulated += expense;
    rows.push({ year: y, startValue, expense, accumulated, endValue: book });
  }
  return { depreciableBase, rows };
}

export function overtimePay(
  hourlyRate: number,
  regularHours: number,
  overtimeHours: number,
  overtimeMultiplier: number,
  doubleTimeHours = 0,
  doubleTimeMultiplier = 2
): { regularPay: number; overtimePayAmount: number; doubleTimePay: number; totalPay: number; effectiveHourlyRate: number; totalHours: number } {
  const regularPay = hourlyRate * regularHours;
  const overtimePayAmount = hourlyRate * overtimeMultiplier * overtimeHours;
  const doubleTimePay = hourlyRate * doubleTimeMultiplier * doubleTimeHours;
  const totalPay = regularPay + overtimePayAmount + doubleTimePay;
  const totalHours = regularHours + overtimeHours + doubleTimeHours;
  return {
    regularPay,
    overtimePayAmount,
    doubleTimePay,
    totalPay,
    totalHours,
    effectiveHourlyRate: totalHours > 0 ? totalPay / totalHours : 0,
  };
}

export type WorkDayEntry = { label: string; start: string; end: string; breakMinutes: number };

/** Parses HH:MM (24h) to minutes since midnight; returns null if invalid. */
export function parseTimeToMinutes(hhmm: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

/** Computes net worked minutes for one shift, rolling over midnight if end <= start unless identical. */
export function shiftMinutes(start: string, end: string, breakMinutes: number): number {
  const s = parseTimeToMinutes(start);
  const e = parseTimeToMinutes(end);
  if (s === null || e === null) return 0;
  if (s === e) return 0;
  const raw = e > s ? e - s : 24 * 60 - s + e;
  return Math.max(0, raw - Math.max(0, breakMinutes));
}

export function workWeekSummary(
  days: WorkDayEntry[],
  hourlyRate: number,
  overtimeAfterHours = 40,
  overtimeMultiplier = 1.5
): {
  perDayMinutes: number[];
  totalMinutes: number;
  totalHours: number;
  regularHours: number;
  overtimeHours: number;
  grossPay: number;
} {
  const perDayMinutes = days.map((d) => shiftMinutes(d.start, d.end, d.breakMinutes));
  const totalMinutes = perDayMinutes.reduce((a, b) => a + b, 0);
  const totalHours = totalMinutes / 60;
  const regularHours = Math.min(totalHours, overtimeAfterHours);
  const overtimeHours = Math.max(0, totalHours - overtimeAfterHours);
  const grossPay = regularHours * hourlyRate + overtimeHours * hourlyRate * overtimeMultiplier;
  return { perDayMinutes, totalMinutes, totalHours, regularHours, overtimeHours, grossPay };
}

/** Standard clinical Body Surface Area formulas (m²), given weight in kg and height in cm. */
export function bodySurfaceArea(weightKg: number, heightCm: number): {
  mosteller: number;
  duBois: number;
  haycock: number;
  gehanGeorge: number;
  boyd: number;
} {
  const mosteller = Math.sqrt((heightCm * weightKg) / 3600);
  const duBois = 0.007184 * Math.pow(weightKg, 0.425) * Math.pow(heightCm, 0.725);
  const haycock = 0.024265 * Math.pow(weightKg, 0.5378) * Math.pow(heightCm, 0.3964);
  const gehanGeorge = 0.0235 * Math.pow(weightKg, 0.51456) * Math.pow(heightCm, 0.42246);
  const weightG = weightKg * 1000;
  const boyd = 0.0003207 * Math.pow(heightCm, 0.3) * Math.pow(weightG, 0.7285 - 0.0188 * Math.log10(weightG));
  return { mosteller, duBois, haycock, gehanGeorge, boyd };
}

export function addUtcDays(ymd: string, days: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function diffUtcDays(fromYmd: string, toYmd: string): number {
  const [y1, m1, d1] = fromYmd.split("-").map(Number);
  const [y2, m2, d2] = toYmd.split("-").map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t2 - t1) / 86400000);
}

export function pregnancyTimeline(
  method: "lmp" | "conception" | "ivf3" | "ivf5" | "due",
  dateYmd: string,
  cycleLengthDays = 28,
  todayYmd: string
): {
  dueDate: string;
  lmpEquivalent: string;
  conceptionEstimate: string;
  gestationalDays: number;
  weeks: number;
  daysRemainder: number;
  trimester: 1 | 2 | 3;
  daysRemaining: number;
  progressPct: number;
  milestones: { label: string; date: string; gestationalWeek: string }[];
} {
  let lmpEquivalent: string;
  if (method === "lmp") {
    lmpEquivalent = addUtcDays(dateYmd, cycleLengthDays - 28);
  } else if (method === "conception") {
    lmpEquivalent = addUtcDays(dateYmd, -14);
  } else if (method === "ivf3") {
    lmpEquivalent = addUtcDays(dateYmd, -17);
  } else if (method === "ivf5") {
    lmpEquivalent = addUtcDays(dateYmd, -19);
  } else {
    lmpEquivalent = addUtcDays(dateYmd, -280);
  }

  const dueDate = addUtcDays(lmpEquivalent, 280);
  const conceptionEstimate = addUtcDays(lmpEquivalent, 14);
  const gestationalDays = diffUtcDays(lmpEquivalent, todayYmd);
  const clampedDays = Math.max(0, Math.min(294, gestationalDays));
  const weeks = Math.floor(clampedDays / 7);
  const daysRemainder = clampedDays % 7;
  const trimester: 1 | 2 | 3 = weeks < 14 ? 1 : weeks < 28 ? 2 : 3;
  const daysRemaining = diffUtcDays(todayYmd, dueDate);
  const progressPct = Math.max(0, Math.min(100, (gestationalDays / 280) * 100));

  const milestones = [
    { label: "Estimated conception", date: conceptionEstimate, gestationalWeek: "Week 2" },
    { label: "First ultrasound / heartbeat check", date: addUtcDays(lmpEquivalent, 56), gestationalWeek: "Week 8" },
    { label: "End of 1st trimester", date: addUtcDays(lmpEquivalent, 91), gestationalWeek: "Week 13" },
    { label: "Anatomy ultrasound scan", date: addUtcDays(lmpEquivalent, 140), gestationalWeek: "Week 20" },
    { label: "Start of 3rd trimester", date: addUtcDays(lmpEquivalent, 196), gestationalWeek: "Week 28" },
    { label: "Full term begins", date: addUtcDays(lmpEquivalent, 273), gestationalWeek: "Week 39" },
    { label: "Estimated due date", date: dueDate, gestationalWeek: "Week 40" },
  ];

  return {
    dueDate,
    lmpEquivalent,
    conceptionEstimate,
    gestationalDays,
    weeks,
    daysRemainder,
    trimester,
    daysRemaining,
    progressPct,
    milestones,
  };
}

export const SPEED_TO_MPS: Record<string, number> = {
  mps: 1,
  kmh: 1 / 3.6,
  mph: 0.44704,
  knots: 1852 / 3600,
};

export const DIST_TO_METERS: Record<string, number> = {
  m: 1,
  km: 1000,
  mi: 1609.344,
  nmi: 1852,
  ft: 0.3048,
};

import type { ToolLoaders } from "../types";

/** Tool id (from src/config/toolsets) → lazy component import. One chunk per tool. */
export const everydayTools: ToolLoaders = {
  "qr-code-generator": () => import("./QrCodeGenerator"),
  "word-counter": () => import("./WordCounter"),
  "date-difference-calculator": () => import("./DateDifferenceCalculator"),
  "time-zone-converter": () => import("./TimeZoneConverter"),
  "random-picker": () => import("./RandomPicker"),
  "add-subtract-days": () => import("./AddSubtractDays"),
  "working-days-calculator": () => import("./WorkingDaysCalculator"),
  "time-calculator": () => import("./TimeCalculator"),
  "duration-calculator": () => import("./DurationCalculator"),
  "world-clock": () => import("./WorldClock"),
  "week-number-calculator": () => import("./WeekNumberCalculator"),
  "date-formatter": () => import("./DateFormatter"),
  "relative-time-calculator": () => import("./RelativeTimeCalculator"),
  "countdown-to-date": () => import("./CountdownToDate"),
  "day-of-week-calculator": () => import("./DayOfWeekCalculator"),
  stopwatch: () => import("./Stopwatch"),
  "countdown-timer": () => import("./CountdownTimer"),
  "pomodoro-timer": () => import("./PomodoroTimer"),
  metronome: () => import("./Metronome"),
  "tone-generator": () => import("./ToneGenerator"),
  "white-noise-generator": () => import("./NoiseGenerator"),
};

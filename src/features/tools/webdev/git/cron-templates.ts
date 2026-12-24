import { FIELDS, parseField, splitExpression, type FieldKey } from "./cron-core";
import { msg } from "@/i18n/msg";

/**
 * Ready-made cron schedules for real jobs. Each is a plain expression the
 * builder can edit; the times are the usual quiet or working hours for that
 * kind of job, in the server's own time zone.
 */
export type CronTemplate = {
  id: string;
  name: string;
  group: "Monitoring" | "Backups" | "Data & sync" | "Reports" | "Billing & finance" | "Housekeeping";
  description: string;
  expr: string;
  tags?: string[];
};

export const CRON_TEMPLATES: CronTemplate[] = [
  { id: "health-check-5m", name: "Health check", group: msg("Monitoring"), expr: "*/5 * * * *", description: "Ping a service every 5 minutes and alert if it fails.", tags: ["uptime", "ping"] },
  { id: "heartbeat-1m", name: "Heartbeat", group: msg("Monitoring"), expr: "* * * * *", description: "Run every minute: heartbeats, queue pollers, watchdogs.", tags: ["every minute"] },
  { id: "queue-depth-2m", name: "Queue depth alert", group: msg("Monitoring"), expr: "*/2 * * * *", description: "Check a job queue's backlog every 2 minutes." },
  { id: "probe-10s", name: "10-second probe", group: msg("Monitoring"), expr: "*/10 * * * * *", description: "Six-field schedule for Quartz, node-cron or Spring: every 10 seconds.", tags: ["seconds", "quartz"] },
  { id: "cert-expiry-daily", name: "Certificate expiry check", group: msg("Monitoring"), expr: "0 6 * * *", description: "Check TLS certificates and domains for expiry each morning at 06:00.", tags: ["ssl", "tls"] },
  { id: "nightly-db-backup", name: "Nightly database backup", group: msg("Backups"), expr: "0 2 * * *", description: "Dump the database at 02:00, when traffic is lowest.", tags: ["pg_dump", "mysqldump"] },
  { id: "hourly-incremental", name: "Hourly incremental backup", group: msg("Backups"), expr: "15 * * * *", description: "Incremental snapshot at quarter past every hour, clear of on-the-hour jobs." },
  { id: "weekly-full-backup", name: "Weekly full backup", group: msg("Backups"), expr: "0 3 * * 0", description: "Full backup on Sunday at 03:00, after the week's incrementals." },
  { id: "weekend-batch", name: "Weekend batch", group: msg("Backups"), expr: "0 1 * * 6,0", description: "Heavy batch work at 01:00 on Saturday and Sunday only." },
  { id: "cache-warm-business", name: "Cache warm-up, office hours", group: msg("Data & sync"), expr: "*/15 9-17 * * 1-5", description: "Refresh caches every 15 minutes, 09:00 to 17:45, Monday to Friday.", tags: ["business hours"] },
  { id: "sync-30m", name: "Half-hourly sync", group: msg("Data & sync"), expr: "*/30 * * * *", description: "Pull changes from another system every 30 minutes." },
  { id: "import-6h", name: "Import every 6 hours", group: msg("Data & sync"), expr: "0 */6 * * *", description: "Load a feed four times a day: 00:00, 06:00, 12:00, 18:00." },
  { id: "nightly-etl", name: "Nightly ETL", group: msg("Data & sync"), expr: "0 1 * * *", description: "Extract and load yesterday's data at 01:00, before the backup.", tags: ["warehouse"] },
  { id: "sitemap-rebuild", name: "Sitemap rebuild", group: msg("Data & sync"), expr: "45 3 * * *", description: "Regenerate the sitemap and search index daily at 03:45.", tags: ["seo"] },
  { id: "weekday-report", name: "Weekday morning report", group: msg("Reports"), expr: "0 9 * * 1-5", description: "Email a report at 09:00 on working days." },
  { id: "monday-digest", name: "Monday digest", group: msg("Reports"), expr: "0 8 * * 1", description: "Weekly summary every Monday at 08:00." },
  { id: "end-of-day-summary", name: "End-of-day summary", group: msg("Reports"), expr: "30 18 * * 1-5", description: "Daily wrap-up at 18:30 on weekdays." },
  { id: "friday-timesheet", name: "Friday timesheet reminder", group: msg("Reports"), expr: "0 16 * * 5", description: "Remind the team to submit timesheets on Friday at 16:00." },
  { id: "last-friday-review", name: "Last Friday of the month", group: msg("Reports"), expr: "0 15 * * 5L", description: "Monthly review on the last Friday at 15:00 (needs L support).", tags: ["5L"] },
  { id: "monthly-invoices", name: "Monthly invoices", group: msg("Billing & finance"), expr: "0 7 1 * *", description: "Raise invoices on the 1st of each month at 07:00." },
  { id: "dues-reminder-7th", name: "Dues reminder on the 7th", group: msg("Billing & finance"), expr: "0 10 7 * *", description: "Remind finance about monthly payments due on the 7th." },
  { id: "mid-month-payroll", name: "Mid-month payroll prep", group: msg("Billing & finance"), expr: "0 10 15 * *", description: "Start payroll checks on the 15th at 10:00." },
  { id: "month-end-close", name: "Month-end close", group: msg("Billing & finance"), expr: "0 23 L * *", description: "Run closing jobs on the last day of every month at 23:00 (needs L support).", tags: ["last day"] },
  { id: "quarterly-report", name: "Quarterly report", group: msg("Billing & finance"), expr: "0 6 1 1,4,7,10 *", description: "First day of each quarter at 06:00." },
  { id: "financial-year-start", name: "Financial year start", group: msg("Billing & finance"), expr: "0 9 1 4 *", description: "Once a year on 1 April at 09:00, for an April–March financial year.", tags: ["india", "annual"] },
  { id: "log-rotation", name: "Log rotation", group: msg("Housekeeping"), expr: "0 0 * * 0", description: "Rotate and compress logs at midnight between Saturday and Sunday." },
  { id: "temp-cleanup", name: "Temp file cleanup", group: msg("Housekeeping"), expr: "30 4 * * *", description: "Delete stale uploads and temp files daily at 04:30." },
  { id: "maintenance-second-tuesday", name: "Second-Tuesday maintenance", group: msg("Housekeeping"), expr: "0 22 * * 2#2", description: "Patch window on the second Tuesday of each month at 22:00 (needs # support).", tags: ["patch"] },
];

/** The values a field covers, for the thumbnail strips; null when the field uses L, # or W. */
export function fieldValues(key: FieldKey, text: string): number[] | null {
  const spec = FIELDS[key];
  const s = parseField(spec, text);
  if (!s) return null;
  const all = Array.from({ length: spec.max - spec.min + 1 }, (_, i) => i + spec.min);
  switch (s.mode) {
    case "every":
      return all;
    case "step":
      return all.filter((v) => v >= s.start && (v - s.start) % s.step === 0);
    case "specific":
      return s.values;
    case "range":
      return all.filter((v) => v >= s.from && v <= s.to);
  }
}

/** Hours, weekdays and months a schedule touches (null = special syntax). */
export function scheduleShape(expr: string): { hours: number[] | null; days: number[] | null; months: number[] | null } {
  try {
    const { keys, parts } = splitExpression(expr);
    const get = (k: FieldKey) => fieldValues(k, parts[keys.indexOf(k)]);
    return { hours: get("hour"), days: get("dow"), months: get("month") };
  } catch {
    return { hours: null, days: null, months: null };
  }
}

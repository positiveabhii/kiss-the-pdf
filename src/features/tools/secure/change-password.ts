import { msg } from "@/i18n/msg";

/**
 * Why the "Change password" button can't run yet, or null when it can.
 * Pure so the rules are testable without qpdf.
 */
export function changeProblem(o: {
  lock: "not-encrypted" | "owner-only" | "needs-password";
  current: string;
  next: string;
  confirm: string;
  /** Null when the owner password is generated. */
  owner: string | null;
  /** "Restrict" is ticked but every permission is still allowed. */
  restrictionsOnly?: boolean;
}): string | null {
  if (o.lock === "not-encrypted") return "This PDF has no password to change. Use Protect PDF instead.";
  if (o.lock === "needs-password" && !o.current) return msg("Enter the current password.");
  if (!o.next) return msg("Enter a new password.");
  if (o.next !== o.confirm) return msg("The two new passwords don't match.");
  if (o.owner !== null) {
    if (!o.owner) return msg("Enter an owner password, or let us generate one.");
    if (o.owner === o.next) return msg("Use a different owner password from the new open password.");
  }
  if (o.restrictionsOnly) return msg("Everything is still allowed. Restrict at least one permission or untick Restrict.");
  return null;
}

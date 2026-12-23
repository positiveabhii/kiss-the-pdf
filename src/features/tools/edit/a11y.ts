import { makeTranslate, type Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";
import { objectName } from "../core/keyboard";
import { objectLabel, type EditObject } from "./model";

/**
 * How editor objects are named to screen readers. Pure — no DOM, no React.
 */

const english = makeTranslate(undefined);

/** The object's kind, as spoken ("Text box", "Rectangle", "Sticky note"). */
export function typeName(o: EditObject, t: Translate = english): string {
  return t(o.type === "text" ? msg("Text box") : objectLabel(o));
}

/** Kind plus a short piece of its content: "Text box: Invoice total". */
export function describeObject(o: EditObject, t: Translate = english): string {
  if (o.type === "text") return objectName(typeName(o, t), o.text);
  if (o.type === "note") return objectName(typeName(o, t), o.contents);
  if (o.type === "stamp") return objectName(typeName(o, t), [o.label, o.sub].filter(Boolean).join(" "));
  return typeName(o, t);
}

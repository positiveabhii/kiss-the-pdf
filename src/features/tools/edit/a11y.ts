import { objectName } from "../core/keyboard";
import { objectLabel, type EditObject } from "./model";

/**
 * How editor objects are named to screen readers. Pure — no DOM, no React.
 */

/** The object's kind, as spoken ("Text box", "Rectangle", "Sticky note"). */
export function typeName(o: EditObject): string {
  return o.type === "text" ? "Text box" : objectLabel(o);
}

/** Kind plus a short piece of its content: "Text box: Invoice total". */
export function describeObject(o: EditObject): string {
  if (o.type === "text") return objectName(typeName(o), o.text);
  if (o.type === "note") return objectName(typeName(o), o.contents);
  if (o.type === "stamp") return objectName(typeName(o), [o.label, o.sub].filter(Boolean).join(" "));
  return typeName(o);
}

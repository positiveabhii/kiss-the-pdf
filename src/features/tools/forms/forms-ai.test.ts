import { afterEach, describe, expect, it, vi } from "vitest";
import { buildRequest } from "../ai-kit/core";
import { runWithReply } from "../ai-kit/test-utils";
import { fillFormAction, isGrounded, metadataAction, parseMetadata } from "./forms-ai";
import type { FieldInfo } from "./ops/form-fields";

afterEach(() => vi.unstubAllGlobals());

const field = (name: string, kind: FieldInfo["kind"], extra: Partial<FieldInfo> = {}): FieldInfo => ({
  name,
  kind,
  readOnly: false,
  required: false,
  multiline: false,
  maxLength: null,
  value: kind === "checkbox" ? false : "",
  options: [],
  editable: false,
  multiSelect: false,
  pages: [0],
  widgets: [],
  signed: false,
  ...extra,
});

const FIELDS = [
  field("Full name", "text"),
  field("Phone", "text", { maxLength: 15 }),
  field("Passport number", "text"),
  field("Married", "checkbox"),
  field("Gender", "radio", { options: ["Female", "Male", "Other"] }),
  field("Office use", "text", { readOnly: true }),
  field("Signature", "signature"),
];
const DETAILS = "Priya Sharma, phone +91 98765 43210, female, not married";

describe("fill PDF forms with AI", () => {
  it("sends field names and options plus the details, not values of read-only fields", async () => {
    const action = fillFormAction(FIELDS, () => {});
    const { body } = await runWithReply(action, '{"values":[]}', DETAILS);
    const user = body.messages[1].content;
    expect(user).toContain('"Gender" · radio · options: "Female", "Male", "Other"');
    expect(user).toContain("Priya Sharma");
    expect(user).not.toContain("Office use");
    expect(user).not.toContain("Signature");
  });

  it("keeps grounded values, coerces options and drops invented ones", async () => {
    const apply = vi.fn();
    const action = fillFormAction(FIELDS, apply);
    const reply = JSON.stringify({
      values: [
        { field: "Full name", value: "Priya Sharma" },
        { field: "Phone", value: "+91 98765 43210" },
        { field: "Passport number", value: "K1234567" },
        { field: "Married", value: "no" },
        { field: "Gender", value: "female" },
        { field: "Office use", value: "Priya" },
        { field: "Nonexistent", value: "x" },
      ],
    });
    const { value } = await runWithReply(action, reply, DETAILS);
    expect(value.values).toEqual({ "Full name": "Priya Sharma", Phone: "+91 98765 43210", Married: false, Gender: "Female" });
    expect(value.dropped).toEqual(["Passport number", "Office use", "Nonexistent"]);
    action.apply!(value);
    expect(apply).toHaveBeenCalledWith(value.values);
  });

  it("checks grounding by words and digits", () => {
    expect(isGrounded("9876543210", "phone 98765 43210")).toBe(true);
    expect(isGrounded("Rahul Verma", "Priya Sharma")).toBe(false);
    expect(isGrounded("Pune", "12 MG Road, Pune 411001")).toBe(true);
    expect(isGrounded("Pune 560001", "12 MG Road, Pune 411001")).toBe(false);
  });

  it("rejects a reply that isn't JSON", async () => {
    await expect(runWithReply(fillFormAction(FIELDS, () => {}), "Name: Priya", DETAILS)).rejects.toMatchObject({ kind: "format" });
  });
});

describe("metadata with AI", () => {
  it("sends the opening pages and parses title, subject and keywords", async () => {
    const apply = vi.fn();
    const action = metadataAction("Annual Report 2025\nAcme Ltd results", apply);
    const reply = '{"title":"Acme Ltd Annual Report 2025","subject":"Results of Acme Ltd for 2025.","keywords":["Acme","annual report","2025","Acme"]}';
    const { value, body } = await runWithReply(action, reply);
    expect(body.messages[1].content).toContain("Annual Report 2025");
    expect(value).toEqual({ title: "Acme Ltd Annual Report 2025", subject: "Results of Acme Ltd for 2025.", keywords: "Acme, annual report, 2025" });
  });

  it("refuses a scanned document with no text", async () => {
    await expect(buildRequest(metadataAction("  ", () => {}), "")).rejects.toThrow(/OCR/);
  });

  it("accepts comma-separated keywords and rejects empty replies", () => {
    expect(parseMetadata({ title: "T", subject: "", keywords: "a; b, c" }).keywords).toBe("a, b, c");
    expect(() => parseMetadata({})).toThrow();
  });
});

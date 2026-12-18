import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";

import { UserFacingError } from "../../core/pdf-io";
import { addFormFields, type DesignField } from "./add-fields";
import { fillForm, flattenForm, listFields, type FontLoader } from "./form-fields";

const loadFont: FontLoader = async (path) => readFileSync(join(process.cwd(), "public", path.replace(/^\//, "")));

async function blankPdfBytes(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.addPage([595, 842]);
  return doc.save();
}

function makeField(overrides: Partial<DesignField>): DesignField {
  return {
    id: "f1",
    type: "text",
    pageIndex: 0,
    rect: { x: 40, y: 80, width: 180, height: 24 },
    name: "field_1",
    required: false,
    fontSize: 0,
    defaultValue: "",
    multiline: false,
    checked: false,
    options: [],
    groupName: "",
    optionValue: "",
    dateFormat: "yyyy-mm-dd",
    ...overrides,
  };
}

describe("addFormFields with non-Latin text", () => {
  it("saves and reopens a text field defaulting to ₹500", async () => {
    const src = await blankPdfBytes();
    const res = await addFormFields(
      src,
      [
        makeField({
          id: "f1",
          type: "text",
          name: "amount",
          defaultValue: "₹500",
        }),
      ],
      loadFont
    );

    const reopened = await PDFDocument.load(res.data);
    const fields = listFields(reopened);
    expect(fields).toHaveLength(1);
    expect(fields[0].value).toBe("₹500");

    const widget = reopened.getForm().getTextField("amount").acroField.getWidgets()[0];
    expect(widget.getNormalAppearance()).toBeDefined();
  });

  it("saves and reopens a dropdown with Hindi options हाँ / नहीं", async () => {
    const src = await blankPdfBytes();
    const res = await addFormFields(
      src,
      [
        makeField({
          id: "f1",
          type: "dropdown",
          name: "consent",
          options: ["हाँ / नहीं", "हाँ", "नहीं"],
          defaultValue: "हाँ / नहीं",
        }),
      ],
      loadFont
    );

    const reopened = await PDFDocument.load(res.data);
    const dd = reopened.getForm().getDropdown("consent");
    expect(dd.getOptions()).toEqual(["हाँ / नहीं", "हाँ", "नहीं"]);
    expect(dd.getSelected()).toEqual(["हाँ / नहीं"]);
    expect(dd.acroField.getWidgets()[0].getNormalAppearance()).toBeDefined();
  });

  it("saves and reopens Cyrillic default values", async () => {
    const src = await blankPdfBytes();
    const res = await addFormFields(
      src,
      [
        makeField({
          id: "f1",
          type: "text",
          name: "greeting",
          defaultValue: "Привет",
        }),
      ],
      loadFont
    );

    const reopened = await PDFDocument.load(res.data);
    expect(reopened.getForm().getTextField("greeting").getText()).toBe("Привет");
  });

  it("names unsupported characters in a clear UserFacingError", async () => {
    const src = await blankPdfBytes();
    await expect(
      addFormFields(
        src,
        [
          makeField({
            id: "f1",
            type: "text",
            name: "emoji_field",
            defaultValue: "Total 😀",
          }),
        ],
        loadFont
      )
    ).rejects.toSatisfy((err: unknown) => err instanceof UserFacingError && err.message.includes("😀"));
  });
});

describe("fillForm and flattenForm with non-Latin text", () => {
  it("fills and flattens ₹500 and हाँ / नहीं without falling back to viewer-rendered", async () => {
    const src = await blankPdfBytes();
    const created = await addFormFields(
      src,
      [
        makeField({ id: "f1", type: "text", name: "amount" }),
        makeField({ id: "f2", type: "dropdown", name: "consent", options: ["हाँ / नहीं", "नहीं"] }),
      ],
      loadFont
    );

    const filled = await fillForm(
      created.data,
      { amount: "₹500", consent: "हाँ / नहीं" },
      { flatten: false },
      loadFont
    );
    expect(filled.viewerRendered).toBe(false);

    const reopened = await PDFDocument.load(filled.data);
    expect(reopened.getForm().getTextField("amount").getText()).toBe("₹500");
    expect(reopened.getForm().getDropdown("consent").getSelected()).toEqual(["हाँ / नहीं"]);

    const flattened = await flattenForm(filled.data, loadFont);
    expect(flattened.stats.drawn).toBe(2);
    const flatDoc = await PDFDocument.load(flattened.data);
    expect(flatDoc.getForm().getFields()).toHaveLength(0);
  });

  it("names unsupported characters when flattening a filled value with glyphs outside the embedded font", async () => {
    const src = await blankPdfBytes();
    const created = await addFormFields(src, [makeField({ id: "f1", type: "text", name: "note" })], loadFont);

    await expect(
      fillForm(created.data, { note: "Hi 😀" }, { flatten: true }, loadFont)
    ).rejects.toSatisfy((err: unknown) => err instanceof UserFacingError && err.message.includes("😀"));
  });

  it("reports unsupported characters when filling without flattening", async () => {
    const src = await blankPdfBytes();
    const created = await addFormFields(src, [makeField({ id: "f1", type: "text", name: "note" })], loadFont);

    const filled = await fillForm(created.data, { note: "Done 😀" }, { flatten: false }, loadFont);
    expect(filled.viewerRendered).toBe(true);
    expect(filled.missingChars).toEqual(["😀"]);

    const reopened = await PDFDocument.load(filled.data);
    expect(reopened.getForm().getTextField("note").getText()).toBe("Done 😀");
  });
});

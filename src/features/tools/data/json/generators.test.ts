import { describe, expect, it } from "vitest";
import { generateSchema, stringFormat } from "./schema";
import { jsonToTypeScript, jsonToZod, pascalCase, singular } from "./to-typescript";

describe("generateSchema", () => {
  it("merges samples, marks required keys and widens types", () => {
    const s = generateSchema(
      [
        { id: 1, name: "Ada", email: "ada@example.com", score: 1, tags: ["a"] },
        { id: 2, name: null, email: "bob@example.com", score: 1.5, tags: [] },
        { id: 3, name: "Cy", email: "cy@example.com", score: 2 },
      ],
      { formats: true, title: "User" }
    );
    expect(s).toEqual({
      $schema: "https://json-schema.org/draft/2020-12/schema",
      title: "User",
      type: "object",
      properties: {
        id: { type: "integer" },
        name: { type: ["string", "null"] },
        email: { type: "string", format: "email" },
        score: { type: "number" },
        tags: { type: "array", items: { type: "string" } },
      },
      required: ["id", "name", "email", "score"],
    });
  });
  it("handles arrays of mixed objects and strict mode", () => {
    const s = generateSchema([[{ a: 1 }, { a: 2, b: "x" }]], { strict: true });
    expect(s.items).toEqual({ type: "object", properties: { a: { type: "integer" }, b: { type: "string" } }, required: ["a"], additionalProperties: false });
  });
  it("detects formats", () => {
    expect(stringFormat("2024-05-01T10:00:00Z")).toBe("date-time");
    expect(stringFormat("2024-05-01")).toBe("date");
    expect(stringFormat("https://example.com/x")).toBe("uri");
    expect(stringFormat("123e4567-e89b-12d3-a456-426614174000")).toBe("uuid");
    expect(stringFormat("hello")).toBe("");
  });
  it("lists null in the enum of a nullable string", () => {
    const samples = ["open", "closed", null, "open", "closed", "open", "closed"].map((status) => ({ status }));
    const s = generateSchema(samples, { enums: true }) as { properties: Record<string, unknown> };
    expect(s.properties.status).toEqual({ type: ["string", "null"], enum: ["closed", "open", null] });
  });
  it("adds no enum when other types share the place", () => {
    const samples = ["auto", "auto", "auto", 10].map((width) => ({ width }));
    const s = generateSchema(samples, { enums: true }) as { properties: Record<string, unknown> };
    expect(s.properties.width).toEqual({ type: ["string", "integer"] });
  });
});

describe("jsonToTypeScript", () => {
  it("names nested interfaces and infers optional fields", () => {
    const ts = jsonToTypeScript([
      {
        id: 1,
        user: { name: "Ada", "e-mail": "a@x.io" },
        items: [
          { sku: "A", qty: 1 },
          { sku: "B", qty: 2, note: "gift" },
        ],
        tags: [],
        price: null,
      },
    ]);
    expect(ts).toBe(`export interface Root {
  id: number;
  user: User;
  items: Item[];
  tags: unknown[];
  price: null;
}

export interface User {
  name: string;
  "e-mail": string;
}

export interface Item {
  sku: string;
  qty: number;
  note?: string;
}
`);
  });
  it("treats a top-level array as samples", () => {
    const ts = jsonToTypeScript([[{ a: 1 }, { a: "x", b: true }]], { rootName: "row", style: "type", readonly: true, exported: false });
    expect(ts).toBe(`type Row = {
  readonly a: string | number;
  readonly b?: boolean;
};

type RowList = Row[];
`);
  });
  it("reuses identical shapes", () => {
    const ts = jsonToTypeScript([{ from: { x: 1, y: 2 }, to: { x: 3, y: 4 } }]);
    expect(ts).toContain("from: From;");
    expect(ts).toContain("to: From;");
    expect(ts.match(/interface/g)!.length).toBe(2);
  });
  it("emits Zod with dependencies first", () => {
    const z = jsonToZod([{ a: { b: { c: 1 } }, list: [1, null] }]);
    expect(z).toBe(`import { z } from "zod";

export const BSchema = z.object({
  c: z.number(),
});
export type B = z.infer<typeof BSchema>;

export const ASchema = z.object({
  b: BSchema,
});
export type A = z.infer<typeof ASchema>;

export const RootSchema = z.object({
  a: ASchema,
  list: z.array(z.number().nullable()),
});
export type Root = z.infer<typeof RootSchema>;
`);
  });
  it("helpers", () => {
    expect(pascalCase("user_address-line")).toBe("UserAddressLine");
    expect(pascalCase("3d")).toBe("T3d");
    expect(singular("categories")).toBe("category");
    expect(singular("addresses")).toBe("address");
    expect(singular("status")).toBe("status");
    expect(singular("boxes")).toBe("box");
  });
});

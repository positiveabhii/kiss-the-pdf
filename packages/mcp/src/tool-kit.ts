/** Small helpers shared by every tool definition. */
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

import { ToolInputError } from "./files";

export type ToolText = { content: { type: "text"; text: string }[]; isError?: boolean };

export const ok = (...lines: (string | number | false | null | undefined)[]): ToolText => ({
  content: [{ type: "text", text: lines.filter(Boolean).join("\n") }],
});

/** Errors a person can act on are returned as tool errors (the AI reads them); others too, but with a generic lead-in. */
export function failure(err: unknown): ToolText {
  const msg = err instanceof Error ? err.message : String(err);
  const known = err instanceof ToolInputError || (err instanceof Error && err.name === "UserFacingError");
  return { content: [{ type: "text", text: known ? msg : `The operation failed: ${msg}` }], isError: true };
}

export const filePath = (what = "file") =>
  z.string().min(1).describe(`Path to the ${what} on this computer. Absolute paths work best; "~/" means the home folder.`);

export const outputDir = z
  .string()
  .optional()
  .describe("Folder to save the result in. Default: the same folder as the input. Existing files are never overwritten.");

export const pageSpec = (what: string) =>
  z.string().min(1).describe(`${what}: 1-based page numbers and ranges, e.g. "1-3, 5, 8-" ("8-" means page 8 to the last page).`);

type Shape = z.ZodRawShape;

/** Register a tool whose handler errors become readable tool errors instead of protocol errors. */
export function addTool<S extends Shape>(
  server: McpServer,
  name: string,
  cfg: { title: string; description: string; input: S; readOnly?: boolean },
  handler: (args: z.infer<z.ZodObject<S>>) => Promise<ToolText>
): void {
  server.registerTool(
    name,
    {
      title: cfg.title,
      description: cfg.description,
      inputSchema: z.object(cfg.input),
      annotations: {
        title: cfg.title,
        readOnlyHint: cfg.readOnly ?? false,
        // Results are always new files; inputs are never modified or overwritten.
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (async (args: any) => {
      try {
        return await handler(args);
      } catch (err) {
        return failure(err);
      }
    }) as never
  );
}

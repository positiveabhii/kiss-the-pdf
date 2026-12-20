import { McpServer } from "@modelcontextprotocol/server";

import { registerImageTools } from "./tools/image";
import { registerPdfTools } from "./tools/pdf";

declare const __VERSION__: string;
export const VERSION = typeof __VERSION__ === "string" ? __VERSION__ : "0.0.0-dev";

const INSTRUCTIONS = `KissThePDF tools work on files on this computer. Nothing is uploaded: files are read from and saved to local folders.
- Pass full file paths. If the person names a file without a path, call list_files on ~/Downloads, ~/Desktop or ~/Documents to find it.
- Every tool saves a NEW file next to the input (or in output_dir) and reports its path; originals are never changed or overwritten.
- Page numbers are 1-based. Ranges look like "1-3, 5, 8-".
- If a PDF needs a password, ask the person for it; never guess.`;

export function createServer(): McpServer {
  const server = new McpServer(
    { name: "kissthepdf", title: "KissThePDF", version: VERSION, websiteUrl: "https://www.kissthepdf.space/mcp" },
    { capabilities: { tools: {} }, instructions: INSTRUCTIONS }
  );
  registerPdfTools(server);
  registerImageTools(server);
  return server;
}

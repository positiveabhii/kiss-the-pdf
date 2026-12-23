/**
 * The KissThePDF MCP server (packages/mcp): its tools and per-app setup, for
 * the /mcp page. Keep TOOLS in step with packages/mcp/src/tools/*.ts.
 */

import { msg } from "@/i18n/msg";

export const MCP_PACKAGE = "kissthepdf-mcp";
export const MCP_COMMAND = `npx -y ${MCP_PACKAGE}`;

export type McpTool = { name: string; does: string; group: "PDF" | "Images" };

export const MCP_TOOLS: McpTool[] = [
  { group: "PDF", name: "pdf_info", does: msg("Page count, page size, password protection and document properties") },
  { group: "PDF", name: "merge_pdfs", does: msg("Combine PDFs in order, with a page range for each file") },
  { group: "PDF", name: "split_pdf", does: msg("One file per page, every N pages, or one file per range") },
  { group: "PDF", name: "extract_pages", does: msg("Save chosen pages as a new PDF") },
  { group: "PDF", name: "delete_pages", does: msg("Save a copy without the chosen pages") },
  { group: "PDF", name: "reorder_pages", does: msg("Put pages in a new order, or reverse them") },
  { group: "PDF", name: "rotate_pages", does: msg("Turn all or some pages by 90, 180 or 270 degrees") },
  { group: "PDF", name: "compress_pdf", does: msg("Recompress photos and clean up structure, by level or target size") },
  { group: "PDF", name: "protect_pdf", does: msg("AES-256 open password, with optional print, copy and edit limits") },
  { group: "PDF", name: "unlock_pdf", does: msg("Remove a password you know, or restrictions") },
  { group: "PDF", name: "extract_pdf_text", does: msg("Read the text of all or some pages, optionally to a .txt file") },
  { group: "PDF", name: "pdf_to_excel", does: msg("Turn tables in a text-based PDF into .xlsx or .csv") },
  { group: "PDF", name: "add_page_numbers", does: msg('Stamp "Page 1 of 9" style numbers, skipping a cover if needed') },
  { group: "PDF", name: "add_text_watermark", does: msg("Stamp text such as CONFIDENTIAL, centred or tiled") },
  { group: "PDF", name: "remove_pdf_metadata", does: msg("Strip title, author, software, dates and XMP data") },
  { group: "PDF", name: "images_to_pdf", does: msg("One image per page, at image size, A4 or Letter") },
  { group: "Images", name: "image_info", does: msg("Format, pixel size, DPI, transparency and EXIF") },
  { group: "Images", name: "compress_image", does: msg("Shrink under a size such as 100 KB, or by quality") },
  { group: "Images", name: "resize_image", does: msg("By width, height or percent; contain, cover, fill or pad") },
  { group: "Images", name: "convert_image", does: msg("To JPG, PNG, WebP or AVIF, including from HEIC and TIFF") },
  { group: "Images", name: "edit_image", does: msg("Crop, rotate, flip, grayscale, blur or sharpen") },
  { group: "Images", name: "list_files", does: msg("Find the PDFs and images in a folder, newest first") },
];

export type McpClient = {
  id: string;
  name: string;
  /** Where the snippet goes, with `code` spans. */
  where: string;
  lang: "json" | "toml" | "shell";
  snippet: string;
  note?: string;
};

/** Pretty JSON with short arrays kept on one line, as people write these configs. */
const json = (key: string, entry: object) =>
  JSON.stringify({ [key]: { kissthepdf: entry } }, null, 2).replace(/\[\s+([^\]]*?)\s+\]/g, (_, inner: string) => `[${inner.split(/,\s+/).join(", ")}]`);
const STDIO = { command: "npx", args: ["-y", MCP_PACKAGE] };

export const MCP_CLIENTS: McpClient[] = [
  {
    id: "claude-desktop",
    name: "Claude Desktop",
    where: msg("Settings → Developer → Edit Config opens `claude_desktop_config.json`. Add this, save, and restart Claude."),
    lang: "json",
    snippet: json("mcpServers", STDIO),
  },
  {
    id: "claude-code",
    name: "Claude Code",
    where: msg("Run this once in a terminal."),
    lang: "shell",
    snippet: `claude mcp add kissthepdf -- ${MCP_COMMAND}`,
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    where:
      msg("ChatGPT runs in the cloud, so it needs an HTTPS address that reaches your computer. Start the server in HTTP mode, open a tunnel you control, then add the printed address in ChatGPT: Settings → Apps & Connectors → Advanced → Developer mode → Create, with no authentication."),
    lang: "shell",
    snippet: `KISSTHEPDF_ALLOWED_DIRS=~/Documents/for-chatgpt ${MCP_COMMAND} --http --port 8787
# prints http://127.0.0.1:8787/mcp/<secret>

# in a second terminal, with a tunnel of your choice:
cloudflared tunnel --url http://127.0.0.1:8787
# connector URL: https://<tunnel-host>/mcp/<secret>`,
    note: msg("The secret in the URL is the key: anyone who has the full URL can use the tools on the allowed folder. Keep it private and stop the server when you're done."),
  },
  {
    id: "gemini-cli",
    name: "Gemini CLI",
    where: msg("Add to `~/.gemini/settings.json`."),
    lang: "json",
    snippet: json("mcpServers", STDIO),
  },
  {
    id: "codex",
    name: "Codex CLI",
    where: msg("Add to `~/.codex/config.toml`."),
    lang: "toml",
    snippet: `[mcp_servers.kissthepdf]\ncommand = "npx"\nargs = ["-y", "${MCP_PACKAGE}"]`,
  },
  {
    id: "cursor",
    name: "Cursor",
    where: msg("Add to `~/.cursor/mcp.json` for every project, or `.cursor/mcp.json` for one."),
    lang: "json",
    snippet: json("mcpServers", STDIO),
  },
  {
    id: "vscode",
    name: "VS Code",
    where: msg("Add to `.vscode/mcp.json`, then use the tools in Copilot agent mode."),
    lang: "json",
    snippet: json("servers", { type: "stdio", ...STDIO }),
  },
  {
    id: "windsurf",
    name: "Windsurf",
    where: msg("Add to `~/.codeium/windsurf/mcp_config.json`."),
    lang: "json",
    snippet: json("mcpServers", STDIO),
  },
  {
    id: "cline",
    name: "Cline",
    where: msg("MCP Servers → Configure opens `cline_mcp_settings.json`. Add:"),
    lang: "json",
    snippet: json("mcpServers", STDIO),
  },
  {
    id: "lm-studio",
    name: "LM Studio",
    where: msg("Program → Install → Edit `mcp.json`, then chat with a local model that supports tool calls."),
    lang: "json",
    snippet: json("mcpServers", STDIO),
  },
  {
    id: "zed",
    name: "Zed",
    where: msg("Add to Zed's `settings.json`."),
    lang: "json",
    snippet: json("context_servers", STDIO),
  },
];

export const MCP_ALLOWED_DIRS_SNIPPET = json("mcpServers", {
  ...STDIO,
  env: { KISSTHEPDF_ALLOWED_DIRS: "/Users/you/Documents:/Users/you/Downloads" },
});

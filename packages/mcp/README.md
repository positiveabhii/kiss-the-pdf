# KissThePDF MCP server

Let your AI app work on PDFs and images **on your own computer**. You can ask Claude, ChatGPT, Gemini, Cursor or any other app that supports MCP (Model Context Protocol) to *"merge these three PDFs"*, *"compress this photo under 100 KB"* or *"put a password on contract.pdf"*.

- **Local.** Files are read from and saved to folders on your computer. Nothing is uploaded to KissThePDF or anywhere else.
- **No account, no API key.** Your AI app does the thinking; this server only runs the file tools.
- **Safe by default.** Every result is saved as a new file next to the original. Originals are never changed or overwritten. Only files in your home folder can be used, or in the folders you choose.
- **Same engine as the website.** The PDF tools run the same code as [kissthepdf.space](https://www.kissthepdf.space), so results match the site.

Requires [Node.js](https://nodejs.org) 20 or newer.

## Tools

| PDF | Images |
| --- | --- |
| `pdf_info`: pages, size, password, properties | `image_info`: format, size, DPI, EXIF |
| `merge_pdfs`: combine, with page ranges per file | `compress_image`: to a target size in KB, or by quality |
| `split_pdf`: per page, every N pages, or by ranges | `resize_image`: by pixels or percent |
| `extract_pages` / `delete_pages` / `reorder_pages` | `convert_image`: JPG, PNG, WebP, AVIF (and from HEIC, TIFF, GIF) |
| `rotate_pages` | `edit_image`: crop, rotate, flip, grayscale, blur, sharpen |
| `compress_pdf`: levels or a target size | `images_to_pdf`: one image per page |
| `protect_pdf`: AES-256 password, permissions | `list_files`: find PDFs and images in a folder |
| `unlock_pdf`: remove a password you know | |
| `extract_pdf_text` · `pdf_to_excel` (xlsx/csv) | |
| `add_page_numbers` · `add_text_watermark` · `remove_pdf_metadata` | |

## Set up

Each app below starts the server with `npx -y kissthepdf-mcp`. Restart the app after you change its settings.

### Claude Desktop

Settings → Developer → Edit Config opens `claude_desktop_config.json`. Add:

```json
{
  "mcpServers": {
    "kissthepdf": { "command": "npx", "args": ["-y", "kissthepdf-mcp"] }
  }
}
```

### Claude Code

```sh
claude mcp add kissthepdf -- npx -y kissthepdf-mcp
```

### ChatGPT

ChatGPT runs in the cloud, so it can't start programs on your computer. It needs an HTTPS address that reaches the server. Run the server in HTTP mode and give it an address with a tunnel you control, such as Cloudflare Tunnel, ngrok or Tailscale Funnel:

```sh
KISSTHEPDF_ALLOWED_DIRS=~/Documents/for-chatgpt npx -y kissthepdf-mcp --http --port 8787
# prints: http://127.0.0.1:8787/mcp/<secret>
cloudflared tunnel --url http://127.0.0.1:8787        # or: ngrok http 8787
```

In ChatGPT, open Settings → Apps & Connectors → Advanced, turn on Developer mode, and create a connector:

- **URL:** `https://<your-tunnel-host>/mcp/<secret>`
- **Authentication:** none. The secret in the URL is the key.

The server only listens on 127.0.0.1. Anyone who has the full URL can use the tools on the allowed folders. Keep the URL private, limit `KISSTHEPDF_ALLOWED_DIRS` to one folder, and stop the server when you're done. To keep the same URL between runs, pass `--token <your-secret>`. Clients that can send headers can use `https://<host>/mcp` with `Authorization: Bearer <secret>` instead.

### Gemini CLI

`~/.gemini/settings.json`:

```json
{
  "mcpServers": {
    "kissthepdf": { "command": "npx", "args": ["-y", "kissthepdf-mcp"] }
  }
}
```

### OpenAI Codex CLI

`~/.codex/config.toml`:

```toml
[mcp_servers.kissthepdf]
command = "npx"
args = ["-y", "kissthepdf-mcp"]
```

### Cursor

`~/.cursor/mcp.json` (all projects) or `.cursor/mcp.json` (one project):

```json
{
  "mcpServers": {
    "kissthepdf": { "command": "npx", "args": ["-y", "kissthepdf-mcp"] }
  }
}
```

### VS Code (GitHub Copilot agent mode)

`.vscode/mcp.json`:

```json
{
  "servers": {
    "kissthepdf": { "type": "stdio", "command": "npx", "args": ["-y", "kissthepdf-mcp"] }
  }
}
```

### Windsurf, Cline, LM Studio and others

These apps use the same `mcpServers` block as Cursor:

- **Windsurf:** `~/.codeium/windsurf/mcp_config.json`
- **Cline:** MCP Servers → Configure → `cline_mcp_settings.json`
- **LM Studio:** Program → Install → Edit `mcp.json`

### Zed

`settings.json`:

```json
{
  "context_servers": {
    "kissthepdf": { "command": "npx", "args": ["-y", "kissthepdf-mcp"] }
  }
}
```

**Windows:** if an app can't find `npx`, use `"command": "cmd"` with `"args": ["/c", "npx", "-y", "kissthepdf-mcp"]`.

## Choose which folders it may use

By default the tools can read and write anywhere in your home folder. To narrow that, set `KISSTHEPDF_ALLOWED_DIRS`. Separate folders with `:`, or `;` on Windows:

```json
{
  "mcpServers": {
    "kissthepdf": {
      "command": "npx",
      "args": ["-y", "kissthepdf-mcp"],
      "env": { "KISSTHEPDF_ALLOWED_DIRS": "/Users/you/Documents:/Users/you/Downloads" }
    }
  }
}
```

Links that point outside the allowed folders are refused too. `KISSTHEPDF_DIR` sets the folder that relative paths start from.

## Things to know

- **Passwords.** When you ask for `protect_pdf` or `unlock_pdf`, the password you type goes through your AI app like any other message.
- **What isn't here.** OCR for scanned PDFs, PDF to Word and the visual editors are on the website: https://www.kissthepdf.space.
- **File size.** Files up to 300 MB each.

## From source

```sh
git clone https://github.com/positiveabhii/kiss-the-pdf.git
cd kiss-the-pdf/packages/mcp
npm install
npm run build
npm test
```

Then use `"command": "node"` with `"args": ["/full/path/to/kiss-the-pdf/packages/mcp/dist/index.js"]` in any of the configs above.

The server bundles the website's PDF code from `../../src`, which esbuild resolves through the `@/` alias. Each tool lives in `src/tools/`. Contributions are welcome.

## License

MIT

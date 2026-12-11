#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Upload each generated .xlsx in /public/templates/ to Google Drive converted
 * into a native Google Sheet (mimeType: application/vnd.google-apps.spreadsheet),
 * share read-only ("anyone with link can view") so /copy URLs work cleanly, and
 * write the resulting google_sheet_id back into /public/templates/templates.json.
 *
 * Zero extra npm packages required (uses Node 18+ built-in fetch + local OAuth loopback).
 *
 * Setup (one time):
 *   1. Create an OAuth 2.0 Client ID (Desktop App) in Google Cloud Console with
 *      Google Drive API enabled, and download/set:
 *        export GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
 *        export GOOGLE_CLIENT_SECRET="your-client-secret"
 *   2. Optionally set GOOGLE_DRIVE_FOLDER_ID to place sheets in a specific folder.
 *   3. Run:
 *        node scripts/upload-to-drive.js
 *      Complete Google OAuth sign-in once in your browser; tokens are cached in
 *      .gdrive-tokens.json (gitignored) for subsequent Stage 2 uploads.
 */

const crypto = require("node:crypto");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { execFile } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");
const TEMPLATES_DIR = path.join(ROOT, "public", "templates");
const MANIFEST_PATH = path.join(TEMPLATES_DIR, "templates.json");
const TOKEN_CACHE_PATH = path.join(ROOT, ".gdrive-tokens.json");

const SCOPES = ["https://www.googleapis.com/auth/drive.file"];
const FORCE = process.argv.includes("--force");

function openBrowser(url) {
  const opener = process.platform === "darwin" ? "open" : process.platform === "win32" ? "cmd" : "xdg-open";
  const args = process.platform === "win32" ? ["/c", "start", "", url] : [url];
  execFile(opener, args, () => {});
}

async function refreshAccessToken(clientId, clientSecret, refreshToken) {
  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
    grant_type: "refresh_token",
  });
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok) {
    throw new Error(`Token refresh failed (${res.status}): ${await res.text()}`);
  }
  return res.json();
}

async function authorizeInteractive(clientId, clientSecret) {
  const state = crypto.randomBytes(16).toString("hex");
  const server = http.createServer();

  const port = await new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve(server.address().port));
  });
  const redirectUri = `http://127.0.0.1:${port}/oauth2callback`;

  const codePromise = new Promise((resolve, reject) => {
    server.on("request", (req, res) => {
      const url = new URL(req.url, redirectUri);
      if (url.pathname !== "/oauth2callback") {
        res.writeHead(404).end();
        return;
      }
      if (url.searchParams.get("state") !== state) {
        res.writeHead(400).end("State mismatch.");
        reject(new Error("OAuth state mismatch"));
        return;
      }
      const err = url.searchParams.get("error");
      if (err) {
        res.writeHead(400).end(`Authorization failed: ${err}`);
        reject(new Error(`OAuth error: ${err}`));
        return;
      }
      const code = url.searchParams.get("code");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end("<h1>Google Drive connected</h1><p>You can close this window and return to your terminal.</p>");
      resolve(code);
    });
  });

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", SCOPES.join(" "));
  authUrl.searchParams.set("access_type", "offline");
  authUrl.searchParams.set("prompt", "consent");
  authUrl.searchParams.set("state", state);

  console.log("\nOpen this URL to authorize Google Drive upload:\n" + authUrl.toString() + "\n");
  openBrowser(authUrl.toString());

  const code = await codePromise;
  server.close();

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
    }),
  });
  if (!tokenRes.ok) {
    throw new Error(`Code exchange failed (${tokenRes.status}): ${await tokenRes.text()}`);
  }
  const tokens = await tokenRes.json();
  tokens.expires_at = Date.now() + (tokens.expires_in || 3600) * 1000;
  fs.writeFileSync(TOKEN_CACHE_PATH, JSON.stringify(tokens, null, 2));
  return tokens;
}

async function getAccessToken() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    console.error(
      "Missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET environment variables.\n" +
        "Set your Google Cloud OAuth Desktop credentials and re-run `node scripts/upload-to-drive.js`."
    );
    process.exit(1);
  }

  if (fs.existsSync(TOKEN_CACHE_PATH)) {
    const cached = JSON.parse(fs.readFileSync(TOKEN_CACHE_PATH, "utf8"));
    if (cached.access_token && cached.expires_at && cached.expires_at > Date.now() + 60_000) {
      return cached.access_token;
    }
    if (cached.refresh_token) {
      const updated = await refreshAccessToken(clientId, clientSecret, cached.refresh_token);
      const merged = {
        ...cached,
        ...updated,
        expires_at: Date.now() + (updated.expires_in || 3600) * 1000,
      };
      fs.writeFileSync(TOKEN_CACHE_PATH, JSON.stringify(merged, null, 2));
      return merged.access_token;
    }
  }

  const fresh = await authorizeInteractive(clientId, clientSecret);
  return fresh.access_token;
}

async function uploadXlsxAsSheet(accessToken, entry, folderId) {
  const xlsxPath = path.join(TEMPLATES_DIR, `${entry.slug}.xlsx`);
  const xlsxBytes = fs.readFileSync(xlsxPath);

  const metadata = {
    name: `${entry.title} (KissThePDF)`,
    mimeType: "application/vnd.google-apps.spreadsheet",
  };
  if (folderId) {
    metadata.parents = [folderId];
  }

  const boundary = `kissthepdf_${crypto.randomBytes(12).toString("hex")}`;
  const part1 = Buffer.from(
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n` +
      `--${boundary}\r\nContent-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet\r\n\r\n`,
    "utf8"
  );
  const closing = Buffer.from(`\r\n--${boundary}--\r\n`, "utf8");
  const body = Buffer.concat([part1, xlsxBytes, closing]);

  const uploadRes = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": `multipart/related; boundary=${boundary}`,
    },
    body,
  });

  if (!uploadRes.ok) {
    throw new Error(`Drive upload failed for ${entry.slug} (${uploadRes.status}): ${await uploadRes.text()}`);
  }
  const file = await uploadRes.json();

  // Allow anyone with link to copy/view cleanly via https://docs.google.com/spreadsheets/d/{ID}/copy
  const permRes = await fetch(`https://www.googleapis.com/drive/v3/files/${file.id}/permissions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ role: "reader", type: "anyone" }),
  });
  if (!permRes.ok) {
    console.warn(`Warning: failed to set anyone-read permission on ${entry.slug} (${file.id}): ${await permRes.text()}`);
  }

  return file.id;
}

async function main() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    throw new Error(`Missing manifest: ${MANIFEST_PATH}. Run python3 scripts/templates/generate.py first.`);
  }

  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
  const pending = manifest.filter((item) => FORCE || !item.google_sheet_id);
  if (pending.length === 0) {
    console.log("All templates already have a google_sheet_id. Pass --force to re-upload.");
    return;
  }

  const accessToken = await getAccessToken();
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID || "";

  for (const item of pending) {
    const id = await uploadXlsxAsSheet(accessToken, item, folderId);
    item.google_sheet_id = id;
    fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n");
    console.log(`Uploaded ${item.slug} -> https://docs.google.com/spreadsheets/d/${id}/copy`);
  }

  console.log(`\nDone. Updated ${MANIFEST_PATH}`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});

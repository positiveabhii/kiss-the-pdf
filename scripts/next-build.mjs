#!/usr/bin/env node
/**
 * `next build` with a larger Node heap, on any OS (an inline NODE_OPTIONS=…
 * prefix in package.json doesn't work on Windows). Next reads the limit from
 * NODE_OPTIONS. 6 GB fits the 8 GB containers Vercel and Cloudflare build in;
 * the default (about 2 GB) is too close to what this project needs. A limit
 * already set in NODE_OPTIONS is kept.
 */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const current = process.env.NODE_OPTIONS ?? "";
const NODE_OPTIONS = /max[-_]old[-_]space[-_]size/.test(current) ? current : `${current} --max-old-space-size=6144`.trim();
const next = createRequire(import.meta.url).resolve("next/dist/bin/next");

const child = spawn(process.execPath, [next, "build", ...process.argv.slice(2)], { stdio: "inherit", env: { ...process.env, NODE_OPTIONS } });
child.on("exit", (code, signal) => process.exit(signal ? 1 : (code ?? 1)));

// Gzip size budgets for a built site.
// A vendored player is measured separately: its stylesheet and script are not
// part of the page's own CSS/JS allowance.
//
//   bun scripts/kit/check-size.ts --root public
//   bun scripts/kit/check-size.ts --root public --css 45 --js 60
//
// CSS and site JS are measured gzipped per page (the sum of the stylesheets
// and scripts that page references, deduplicated). Fonts are raw bytes,
// because that is what crosses the wire. Home initial transfer adds the
// non-lazy images. Bun only, no dependencies.

import { existsSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";

const argv = process.argv.slice(2);
const valueOf = (name: string, fallback: number): number => {
  const index = argv.indexOf(name);
  return index === -1 ? fallback : Number(argv[index + 1]);
};
const rootIndex = argv.indexOf("--root");
const root = path.resolve(rootIndex === -1 ? "public" : argv[rootIndex + 1] ?? "public");
const CSS_BUDGET = valueOf("--css", 45) * 1024;
const JS_BUDGET = valueOf("--js", 60) * 1024;
const FONT_BUDGET = valueOf("--fonts", 220) * 1024;
const HOME_BUDGET = valueOf("--home", 700) * 1024;
const PLAYER_BUDGET = valueOf("--player", 250) * 1024;

if (!existsSync(root)) {
  console.error(`FAIL size — ${root} does not exist. Build the site first.`);
  process.exit(1);
}

const kb = (bytes: number): string => `${(bytes / 1024).toFixed(1)} KB`;
const gzipCache = new Map<string, number>();
const rawCache = new Map<string, number>();

const assetPath = (url: string): string | null => {
  const clean = url.trim().split("#")[0].split("?")[0];
  if (clean === "" || clean.startsWith("//")) return null;
  if (/^[a-z]+:/i.test(clean)) return null;
  const relative = clean.startsWith("/") ? clean.slice(1) : clean;
  return path.join(root, relative.split("/").join(path.sep));
};

const gzipped = async (file: string): Promise<number> => {
  const cached = gzipCache.get(file);
  if (cached !== undefined) return cached;
  const bytes = new Uint8Array(await Bun.file(file).arrayBuffer());
  const value = gzipSync(bytes).length;
  gzipCache.set(file, value);
  return value;
};

const rawSize = (file: string): number => {
  const cached = rawCache.get(file);
  if (cached !== undefined) return cached;
  const size = Bun.file(file).size;
  rawCache.set(file, size);
  return size;
};

const files: string[] = [];
const glob = new Bun.Glob("**/*.html");
for await (const file of glob.scan({ cwd: root, onlyFiles: true })) {
  files.push(file.split(path.sep).join("/"));
}
files.sort();

if (files.length === 0) {
  console.error(`FAIL size — no HTML under ${root}.`);
  process.exit(1);
}

const failures: string[] = [];
const rows: { page: string; css: number; js: number }[] = [];
const fontFiles = new Set<string>();
const playerFiles = new Set<string>();
let homeTransfer = 0;

for (const page of files) {
  const html = await Bun.file(path.join(root, page)).text();
  const styles = new Set<string>();
  const scripts = new Set<string>();
  const fonts = new Set<string>();
  const images = new Set<string>();

  for (const match of html.matchAll(/<link\b[^>]*>/gi)) {
    const tag = match[0];
    const rel = tag.match(/\brel\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)?.[1] ??
      tag.match(/\brel\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)?.[2] ??
      tag.match(/\brel\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)?.[3] ?? "";
    const href = tag.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)?.[1] ??
      tag.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)?.[2] ??
      tag.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)?.[3] ?? "";
    const file = assetPath(href);
    if (file === null) continue;
    if (file.includes(`${path.sep}vendor${path.sep}pq-trivia${path.sep}`)) {
      if (/\bstylesheet\b/i.test(rel) && file.endsWith(".css")) playerFiles.add(file);
      continue;
    }
    if (/\bstylesheet\b/i.test(rel) && file.endsWith(".css")) styles.add(file);
    if (/\bpreload\b/i.test(rel) && /\bas=["']?font/i.test(tag) && /\.[\w]+$/.test(file)) fonts.add(file);
  }

  for (const match of html.matchAll(/<script\b[^>]*\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
    const file = assetPath(match[1] ?? match[2] ?? match[3] ?? "");
    if (file === null || !file.endsWith(".js")) continue;
    if (file.includes(`${path.sep}vendor${path.sep}pq-trivia${path.sep}`)) {
      playerFiles.add(file);
    } else {
      scripts.add(file);
    }
  }

  const bytesOf = async (
    set: Set<string>,
    measure: (file: string) => Promise<number>,
  ): Promise<number> => {
    let total = 0;
    for (const file of set) if (existsSync(file)) total += await measure(file);
    return total;
  };

  const css = await bytesOf(styles, gzipped);
  const js = await bytesOf(scripts, gzipped);
  rows.push({ page, css, js });

  if (css > CSS_BUDGET) failures.push(`${page}: CSS ${kb(css)} over ${kb(CSS_BUDGET)}`);
  if (js > JS_BUDGET) failures.push(`${page}: JS ${kb(js)} over ${kb(JS_BUDGET)}`);

  // Font URLs declared by the page's stylesheets and preloads.
  for (const font of fonts) fontFiles.add(font);
  for (const sheet of styles) {
    if (!existsSync(sheet)) continue;
    const cssText = await Bun.file(sheet).text();
    for (const match of cssText.matchAll(/url\(\s*["']?([^"')]+\.woff2)["']?\s*\)/gi)) {
      const file = assetPath(match[1]);
      if (file !== null) fontFiles.add(file);
    }
  }

  if (page === "index.html") {
    homeTransfer = css + js;
    for (const font of fonts) if (existsSync(font)) homeTransfer += rawSize(font);
    for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
      const tag = match[0];
      if (/\bloading\s*=\s*["']?lazy/i.test(tag)) continue;
      const src = tag.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)?.[1] ??
        tag.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)?.[2] ??
        tag.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)?.[3] ?? "";
      const file = assetPath(src);
      if (file !== null && existsSync(file)) images.add(file);
    }
    for (const image of images) homeTransfer += rawSize(image);
  }
}

let playerCss = 0;
let playerJs = 0;
for (const file of playerFiles) {
  if (!existsSync(file)) continue;
  if (file.endsWith(".css")) playerCss += await gzipped(file);
  if (file.endsWith(".js")) playerJs += await gzipped(file);
}
if (playerJs > PLAYER_BUDGET) {
  failures.push(`player JS: ${kb(playerJs)} over ${kb(PLAYER_BUDGET)}`);
}

const fontsTotal = [...fontFiles].reduce((total, file) => total + rawSize(file), 0);
if (fontsTotal > FONT_BUDGET) {
  failures.push(`fonts: ${kb(fontsTotal)} over ${kb(FONT_BUDGET)}`);
}
if (homeTransfer > HOME_BUDGET) {
  failures.push(`home initial transfer: ${kb(homeTransfer)} over ${kb(HOME_BUDGET)}`);
}

const heaviestCss = rows.reduce((max, row) => (row.css > max.css ? row : max), rows[0]);
const heaviestJs = rows.reduce((max, row) => (row.js > max.js ? row : max), rows[0]);
console.log(
  `  ${rows.length} pages; heaviest CSS ${kb(heaviestCss.css)} (${heaviestCss.page}); ` +
    `heaviest JS ${kb(heaviestJs.js)} (${heaviestJs.page})`,
);
console.log(`  fonts ${kb(fontsTotal)}; home initial transfer ${kb(homeTransfer)}`);
console.log(`  player assets: CSS ${kb(playerCss)}, JS ${kb(playerJs)} (budget ${kb(PLAYER_BUDGET)})`);

if (failures.length > 0) {
  console.error("FAIL size:");
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}

console.log("PASS size");

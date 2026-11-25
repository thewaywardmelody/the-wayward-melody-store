// Crawl the built site for internal 404s and report how deep pages sit from the
// home page. Bun only, no dependencies and no network requests. Run from the
// repository root after a production build:
//   bun scripts/check-internal-links.ts _gen/v2
//
// Exits non-zero when an internal link points at a file that does not exist.
// Reachability depth is reported as information (M09 asks for three clicks).

import { existsSync } from "node:fs";
import path from "node:path";

const root = process.argv[2] ?? "website/public";
const baseUrl = "https://thewaywardmelody.com";

const glob = new Bun.Glob("**/*.html");
const pages: string[] = [];
for await (const file of glob.scan({ cwd: root, onlyFiles: true })) {
  pages.push(file.split(path.sep).join("/"));
}
pages.sort();

// Hugo aliases are redirect stubs, not content pages. They still resolve
// incoming links, but they are not crawlable pages and have no place in the
// reachability or click-depth counts. The 404 page is served on demand and is
// deliberately not linked from anywhere, so it is not a reachable page either.
const redirects: string[] = [];
for (const page of [...pages]) {
  const html = await Bun.file(path.join(root, page)).text();
  const isRedirect = /<meta[^>]+http-equiv=["']?refresh/i.test(html);
  if (isRedirect || page === "404.html" || page.endsWith("/404.html")) {
    if (isRedirect) redirects.push(page);
    pages.splice(pages.indexOf(page), 1);
  }
}

if (pages.length === 0) {
  console.error(`No HTML pages under ${root}. Build the site first.`);
  process.exit(1);
}

// Hugo's minifier removes quotes around values without spaces, so accept
// double-quoted, single-quoted and bare attribute values.
const linkPattern = /\b(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
const graph = new Map<string, string[]>();
const missing = new Map<string, Set<string>>();
let internalLinks = 0;
let externalLinks = 0;

const resolveTarget = (page: string, raw: string): string | null => {
  const trimmed = raw.trim();
  if (trimmed === "" || trimmed.startsWith("#")) return null;
  if (/^(?:mailto:|tel:|data:|javascript:)/i.test(trimmed)) return null;
  if (/^https?:\/\//i.test(trimmed)) {
    if (!trimmed.startsWith(baseUrl)) {
      externalLinks += 1;
      return null;
    }
    return trimmed.slice(baseUrl.length).split("#")[0].split("?")[0] || "/";
  }
  return trimmed.split("#")[0].split("?")[0];
};

const toFile = (target: string, page: string): string => {
  let candidate = target.startsWith("/") ? target.slice(1) : path.posix.join(path.posix.dirname(page), target);
  candidate = decodeURIComponent(candidate);
  if (candidate === "") return "index.html";
  if (candidate.endsWith("/")) candidate += "index.html";
  return candidate;
};

for (const page of pages) {
  const html = await Bun.file(path.join(root, page)).text();
  const targets: string[] = [];
  for (const match of html.matchAll(linkPattern)) {
    const resolved = resolveTarget(page, match[1] ?? match[2] ?? match[3] ?? "");
    if (resolved === null) continue;
    if (resolved.startsWith("/pagefind/")) continue;
    const file = toFile(resolved, page);
    internalLinks += 1;
    if (!existsSync(path.join(root, file))) {
      const sources = missing.get(file) ?? new Set<string>();
      sources.add(page);
      missing.set(file, sources);
      continue;
    }
    if (file.endsWith(".html")) targets.push(file);
  }
  graph.set(page, targets);
}

// Breadth-first search from the home page. Only HTML pages are nodes.
const depth = new Map<string, number>();
const queue: string[] = ["index.html"];
depth.set("index.html", 0);
while (queue.length > 0) {
  const current = queue.shift();
  if (current === undefined) break;
  const currentDepth = depth.get(current) ?? 0;
  for (const next of graph.get(current) ?? []) {
    if (depth.has(next)) continue;
    depth.set(next, currentDepth + 1);
    queue.push(next);
  }
}

const unreachable = pages.filter((page) => !depth.has(page));
const tooDeep = pages
  .filter((page) => (depth.get(page) ?? 0) > 3)
  .sort((a, b) => (depth.get(b) ?? 0) - (depth.get(a) ?? 0));

console.log(`Root: ${root}`);
console.log(`HTML pages: ${pages.length}; internal links checked: ${internalLinks}; external links skipped: ${externalLinks}`);
if (redirects.length > 0) console.log(`Redirect stubs skipped: ${redirects.length}`);
console.log(`Reachable from home: ${pages.length - unreachable.length}`);

if (missing.size > 0) {
  console.error(`\nBroken internal links (${missing.size}):`);
  for (const [file, sources] of [...missing].slice(0, 30)) {
    console.error(`  - /${file} (linked from ${[...sources].slice(0, 3).join(", ")})`);
  }
}
if (unreachable.length > 0) {
  console.warn(`\nUnreachable pages (${unreachable.length}):`);
  for (const page of unreachable.slice(0, 15)) console.warn(`  - /${page}`);
}
console.log(`\nPages more than 3 clicks from home: ${tooDeep.length}`);
for (const page of tooDeep.slice(0, 10)) console.log(`  - ${depth.get(page)} clicks: /${page}`);

if (missing.size > 0) {
  console.error("\nInternal link check failed.");
  process.exit(1);
}
console.log("\nNo broken internal links found.");

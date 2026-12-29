// Check every internal link in a built site.
//
//   bun scripts/kit/check-links.ts --root public [--base-url https://example.com]
//
// Bun only, no dependencies, no network requests. External links are counted
// and skipped. Run after a production build. Exits non-zero on a broken
// internal target. Reachability and click depth are information, not failures.

import { existsSync } from "node:fs";
import path from "node:path";

const argv = process.argv.slice(2);
const valueOf = (name: string): string | undefined => {
  const index = argv.indexOf(name);
  return index === -1 ? undefined : argv[index + 1];
};

const root = path.resolve(valueOf("--root") ?? "public");
const baseUrl = valueOf("--base-url")?.replace(/\/+$/, "") ?? "";

if (!existsSync(root)) {
  console.error(`FAIL links — ${root} does not exist. Build the site first.`);
  process.exit(1);
}

const glob = new Bun.Glob("**/*.html");
const pages: string[] = [];
for await (const file of glob.scan({ cwd: root, onlyFiles: true })) {
  pages.push(file.split(path.sep).join("/"));
}
pages.sort();

if (pages.length === 0) {
  console.error(`FAIL links — no HTML pages under ${root}. Build the site first.`);
  process.exit(1);
}

// Hugo aliases are redirect stubs. They resolve incoming links but are not
// crawlable pages, and the 404 page is served on demand.
const pagesToCheck: string[] = [];
for (const page of pages) {
  const html = await Bun.file(path.join(root, page)).text();
  const isRedirect = /<meta[^>]+http-equiv=["']?refresh/i.test(html);
  if (isRedirect || page === "404.html" || page.endsWith("/404.html")) continue;
  pagesToCheck.push(page);
}

const linkPattern = /\b(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
const srcsetPattern = /\bsrcset\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
// A player lists the files it fetches, comma separated.
const filenamesPattern = /\bfilenames\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
const graph = new Map<string, string[]>();
const missing = new Map<string, Set<string>>();
let internalLinks = 0;
let externalLinks = 0;

const resolveTarget = (raw: string): string | null => {
  const trimmed = raw.trim();
  if (trimmed === "" || trimmed.startsWith("#")) return null;
  if (/^(?:mailto:|tel:|data:|javascript:|blob:)/i.test(trimmed)) return null;
  if (trimmed.startsWith("//")) {
    externalLinks += 1;
    return null;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    if (baseUrl !== "" && trimmed.startsWith(`${baseUrl}/`)) {
      return trimmed.slice(baseUrl.length).split("#")[0].split("?")[0] || "/";
    }
    externalLinks += 1;
    return null;
  }
  return trimmed.split("#")[0].split("?")[0];
};

const toFile = (target: string, page: string): string[] => {
  let candidate = target.startsWith("/")
    ? target.slice(1)
    : path.posix.join(path.posix.dirname(page), target);
  try {
    candidate = decodeURIComponent(candidate);
  } catch {
    // Keep the raw path; the exists check below will report it.
  }
  if (candidate === "") return ["index.html"];
  if (candidate.endsWith("/")) return [`${candidate}index.html`];
  if (path.posix.extname(candidate) === "") return [candidate, `${candidate}/index.html`];
  return [candidate];
};

for (const page of pagesToCheck) {
  const html = await Bun.file(path.join(root, page)).text();
  const targets: string[] = [];
  const raws: string[] = [];

  for (const match of html.matchAll(linkPattern)) {
    raws.push(match[1] ?? match[2] ?? match[3] ?? "");
  }
  for (const match of html.matchAll(srcsetPattern)) {
    const value = match[1] ?? match[2] ?? match[3] ?? "";
    for (const entry of value.split(",")) {
      const url = entry.trim().split(/\s+/)[0];
      if (url) raws.push(url);
    }
  }

  for (const match of html.matchAll(filenamesPattern)) {
    raws.push(...(match[1] ?? match[2] ?? match[3] ?? "").split(",").filter((name) => name.trim() !== ""));
  }

  for (const raw of raws) {
    const resolved = resolveTarget(raw);
    if (resolved === null) continue;

    const candidates = toFile(resolved, page);
    internalLinks += 1;
    const found = candidates.find((candidate) => existsSync(path.join(root, candidate)));
    if (found === undefined) {
      const sources = missing.get(candidates[0]) ?? new Set<string>();
      sources.add(page);
      missing.set(candidates[0], sources);
      continue;
    }
    if (found.endsWith(".html")) targets.push(found);
  }
  graph.set(page, targets);
}

const depth = new Map<string, number>([["index.html", 0]]);
const queue: string[] = ["index.html"];
while (queue.length > 0) {
  const current = queue.shift() as string;
  const currentDepth = depth.get(current) ?? 0;
  for (const next of graph.get(current) ?? []) {
    if (depth.has(next)) continue;
    depth.set(next, currentDepth + 1);
    queue.push(next);
  }
}

const unreachable = pagesToCheck.filter((page) => !depth.has(page));
const tooDeep = pagesToCheck
  .filter((page) => (depth.get(page) ?? 0) > 3)
  .sort((a, b) => (depth.get(b) ?? 0) - (depth.get(a) ?? 0));

console.log(
  `  ${pagesToCheck.length} pages, ${internalLinks} internal links, ${externalLinks} external links skipped`,
);
if (unreachable.length > 0) {
  console.warn(`  unreachable: ${unreachable.length}`);
  for (const page of unreachable.slice(0, 10)) console.warn(`    - /${page}`);
}
if (tooDeep.length > 0) {
  console.warn(`  deeper than 3 clicks: ${tooDeep.length}`);
  for (const page of tooDeep.slice(0, 10)) console.warn(`    - ${depth.get(page)} clicks: /${page}`);
}

if (missing.size > 0) {
  console.error(`FAIL links — ${missing.size} broken internal target(s):`);
  for (const [file, sources] of [...missing].slice(0, 30)) {
    console.error(`    - /${file} (from ${[...sources].slice(0, 3).join(", ")})`);
  }
  process.exit(1);
}

console.log("PASS links");

// Style ownership and rendered-variant audit. Bun only, no dependencies.
//
// Run after a production build:
//   bun scripts/style-audit.ts _gen/stylecheck
//
// It checks the three failures that a build alone cannot see:
//   1. a component class defined in more than one SCSS file (one owner only);
//   2. a footer link or control that does not use the one footer recipe;
//   3. a card variant that is defined in CSS and documentation but never
//      actually rendered on a page.
//
// It also lists component classes that are rendered without CSS and component
// classes that CSS defines but no page uses. Those are warnings: some are state
// classes added by TypeScript.
//
// Exit status: 0 when every hard check passes, 1 when one fails.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const siteRoot = process.argv[2] ?? "_gen/stylecheck";
const themeRoot = process.argv[3] ?? "website/themes/thewaywardmelody-v2";
const sassRoot = path.join(themeRoot, "assets/sass");
const layoutsRoot = path.join(themeRoot, "layouts");

if (!existsSync(siteRoot)) {
  console.error(`No built site at ${siteRoot}. Run a build first.`);
  process.exit(1);
}

const walk = (dir: string, extension: string): string[] => {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) files.push(...walk(full, extension));
    else if (entry.endsWith(extension)) files.push(full);
  }
  return files;
};

const classAttribute =
  /\bclass\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i;

const classesInTag = (tag: string): string[] => {
  const match = tag.match(classAttribute);
  if (!match) return [];
  return (match[1] ?? match[2] ?? match[3] ?? "")
    .split(/\s+/)
    .filter(Boolean);
};

const classCounts = new Map<string, number>();
const pages = walk(siteRoot, ".html").filter((file) => {
  const stat = statSync(file);
  return stat.size > 0 && stat.size < 2_000_000;
});
let footerHtml = "";

for (const page of pages) {
  const html = readFileSync(page, "utf8");
  for (const match of html.matchAll(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
    for (const name of (match[1] ?? match[2] ?? match[3] ?? "").split(/\s+/)) {
      if (name) classCounts.set(name, (classCounts.get(name) ?? 0) + 1);
    }
  }
  if (!footerHtml && html.includes("site-footer")) footerHtml = html;
}

const stripDeclarations = (css: string): string => {
  let current = css;
  for (;;) {
    const next = current.replace(/\{[^{}]*\}/g, "{}");
    if (next === current) return current;
    current = next;
  }
};

const cssFiles = existsSync(path.join(siteRoot, "css"))
  ? walk(path.join(siteRoot, "css"), ".css")
  : [];
if (cssFiles.length === 0) {
  console.error(`No compiled CSS under ${path.join(siteRoot, "css")}.`);
  process.exit(1);
}
const css = cssFiles.map((file) => readFileSync(file, "utf8")).join("\n");
const cssClasses = new Set<string>();
for (const match of stripDeclarations(css).matchAll(/(?<![\w-])\.([a-zA-Z_][\w-]*)/g)) {
  cssClasses.add(match[1]);
}

// A class is owned by the file with a rule whose selector is the class itself
// (pseudo-classes and attribute states allowed). A contextual selector
// (".nav-factions-panel .faction-list", ".footer-link:hover .icon") styles a
// place, not the class, and does not claim ownership. Print and motion are
// deliberately additive override layers, so they are not owners either.
const sassFiles = walk(sassRoot, ".scss").filter((file) => {
  const name = path.basename(file);
  return ![
    "_utilities.scss",
    "_tokens.scss",
    "_themes.scss",
    "_layers.scss",
    "_print.scss",
    "_motion.scss",
    "main.scss",
  ].includes(name);
});
const owners = new Map<string, Set<string>>();
for (const file of sassFiles) {
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) continue;
    const brace = line.indexOf("{");
    if (brace < 0) continue;
    const selector = line.slice(0, brace).trim();
    if (!selector.startsWith(".") || selector.includes("&")) continue;
    const match = selector.match(/^\.([a-zA-Z_][\w-]*)(?::[a-zA-Z-]+(?:\([^)]*\))?)*(?:\[[^\]]*\])*$/);
    if (!match) continue;
    const owner = path.relative(sassRoot, file).replace(/\\/g, "/");
    if (!owners.has(match[1])) owners.set(match[1], new Set());
    owners.get(match[1])!.add(owner);
  }
}
const duplicateOwners = [...owners.entries()]
  .filter(([, files]) => files.size > 1)
  .sort(([a], [b]) => a.localeCompare(b));

const failures: string[] = [];
const warnings: string[] = [];

if (duplicateOwners.length > 0) {
  failures.push(`duplicate component ownership: ${duplicateOwners.length}`);
  for (const [name, files] of duplicateOwners) {
    failures.push(`  .${name} — ${[...files].join(", ")}`);
  }
}

// Footer: every sitemap link and control must carry the one recipe class.
const linkFailures: string[] = [];
if (footerHtml) {
  const footer = footerHtml.slice(
    footerHtml.indexOf("site-footer"),
    footerHtml.indexOf("</footer>", footerHtml.indexOf("site-footer")),
  );
  const gridStart = footer.indexOf("footer-grid");
  const gridEnd = footer.indexOf("footer-browse");
  const grid = gridStart >= 0 && gridEnd > gridStart ? footer.slice(gridStart, gridEnd) : "";
  const taxonomyStart = footer.indexOf("footer-browse");
  const metaStart = footer.indexOf("footer-meta");
  const taxonomy = taxonomyStart >= 0 && metaStart > taxonomyStart
    ? footer.slice(taxonomyStart, metaStart)
    : "";
  const meta = metaStart >= 0 ? footer.slice(metaStart) : "";

  const auditRegion = (region: string, expected: string, label: string) => {
    for (const match of region.matchAll(/<(a|button)\b[^>]*>/gi)) {
      const tag = match[0];
      if (!classesInTag(tag).includes(expected)) {
        linkFailures.push(`  ${label}: <${match[1]}> without .${expected} — ${tag.slice(0, 120)}`);
      }
    }
  };

  auditRegion(grid, "footer-link", "footer sitemap");
  auditRegion(taxonomy, "footer-link", "footer browse row");
  auditRegion(meta, "footer-meta-link", "footer meta row");

  for (const cls of ["navigation-link", "hover_brighten", "underline"]) {
    if (new RegExp(`class\\s*=\\s*(?:"[^"]*\\b${cls}\\b|'[^']*\\b${cls}\\b|${cls}[\\s>])`).test(footer)) {
      linkFailures.push(`  footer still uses .${cls}; the footer recipe is .footer-link / .footer-meta-link`);
    }
  }
} else {
  linkFailures.push("  no rendered page with .site-footer was found");
}

if (linkFailures.length > 0) {
  failures.push(`footer link recipe: ${linkFailures.length}`);
  failures.push(...linkFailures);
}

// Card variants: both shapes must exist in the rendered site, not only in CSS.
const horizontal = classCounts.get("product-summary--horizontal") ?? 0;
const vertical = classCounts.get("product-summary--vertical") ?? 0;
const cssDefinesHorizontal = /\.product-summary--horizontal\b/.test(css);
const cssDefinesVertical = /\.product-summary--vertical\b/.test(css);
if (cssDefinesHorizontal && horizontal === 0) {
  failures.push("product card: --horizontal is defined in CSS but no page renders it");
}
if (cssDefinesVertical && vertical === 0) {
  failures.push("product card: --vertical is defined in CSS but no page renders it");
}
if ((horizontal > 0) !== (vertical > 0)) {
  warnings.push(`product card variants: ${vertical} vertical, ${horizontal} horizontal`);
}

// Hard-coded presentation in templates.
const inlineStyles = new Map<string, number>();
for (const file of walk(layoutsRoot, ".html")) {
  const html = readFileSync(file, "utf8");
  const count = (html.match(/\sstyle\s*=/gi) ?? []).length;
  if (count > 0) inlineStyles.set(path.relative(themeRoot, file).replace(/\\/g, "/"), count);
}
if (inlineStyles.size > 0) {
  warnings.push(`inline style= in ${inlineStyles.size} template(s) (allowed only for documented dynamic custom properties)`);
  for (const [file, count] of inlineStyles) warnings.push(`  ${file}: ${count}`);
}

// Component classes rendered without CSS, and CSS with no rendered use.
const componentPrefixes = ["product-summary", "footer-", "staff-banner", "home-", "character-"];
const variantMarkers = new Set(["product-summary--horizontal", "product-summary--vertical"]);
const missingCss = [...classCounts.keys()]
  .filter((name) => componentPrefixes.some((prefix) => name.startsWith(prefix)))
  .filter((name) => !variantMarkers.has(name) && !cssClasses.has(name))
  .sort();
if (missingCss.length > 0) {
  warnings.push(`component classes rendered without CSS: ${missingCss.length}`);
  for (const name of missingCss.slice(0, 30)) warnings.push(`  .${name}`);
}
const unusedCss = [...cssClasses]
  .filter((name) => componentPrefixes.some((prefix) => name.startsWith(prefix)))
  .filter((name) => !classCounts.has(name))
  .sort();
if (unusedCss.length > 0) {
  warnings.push(`component classes in CSS but never rendered: ${unusedCss.length}`);
  for (const name of unusedCss.slice(0, 30)) warnings.push(`  .${name}`);
}

console.log(`Style audit — ${siteRoot}`);
console.log(`  pages: ${pages.length}`);
console.log(`  classes: ${classCounts.size} rendered, ${cssClasses.size} in CSS`);
console.log(`  cards: ${vertical} vertical, ${horizontal} horizontal`);
console.log("");

if (warnings.length > 0) {
  console.log("WARN");
  for (const line of warnings) console.log(line);
  console.log("");
}

if (failures.length > 0) {
  console.log("FAIL");
  for (const line of failures) console.log(line);
  process.exit(1);
}

console.log("PASS — one owner per component class, one footer link recipe, both card variants rendered.");

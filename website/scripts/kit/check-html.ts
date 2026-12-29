// Cheap structural checks on built HTML.
//
//   bun scripts/kit/check-html.ts --root public
//
// One <main>, one <h1>, no duplicate id, an explicit alt on every image (an
// empty alt must be marked decorative), no href="#" without role="button",
// balanced tags and no skipped heading level. Bun only, no dependencies.

import { existsSync } from "node:fs";
import path from "node:path";

const argv = process.argv.slice(2);
const rootIndex = argv.indexOf("--root");
const root = path.resolve(rootIndex === -1 ? "public" : argv[rootIndex + 1] ?? "public");

if (!existsSync(root)) {
  console.error(`FAIL html — ${root} does not exist. Build the site first.`);
  process.exit(1);
}

const VOID = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta",
  "param", "source", "track", "wbr",
]);
const OPTIONAL_CLOSE = new Set([
  "p", "li", "dt", "dd", "tr", "td", "th", "thead", "tbody", "tfoot",
  "option", "optgroup", "colgroup", "rt", "rp", "html", "head", "body",
]);
// In HTML a trailing slash on a non-void element is ignored, and the minifier
// writes unquoted values, so `<a href=/examples/>` is an opening anchor. Only
// foreign (SVG) elements may legitimately self-close.
const FOREIGN_SELF_CLOSING = new Set([
  "path", "circle", "line", "rect", "polygon", "polyline", "ellipse", "stop", "use",
]);

type Token = { name: string; closing: boolean; selfClosing: boolean; raw: string; index: number };

const lineOf = (html: string, index: number): number => html.slice(0, index).split("\n").length;

const parseAttributes = (raw: string): Map<string, string> => {
  const attributes = new Map<string, string>();
  const body = raw.replace(/^[a-zA-Z][\w:-]*/, "");
  const pattern = /([:\w-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  for (const match of body.matchAll(pattern)) {
    const name = match[1].toLowerCase();
    if (attributes.has(name)) continue;
    attributes.set(name, match[2] ?? match[3] ?? match[4] ?? "");
  }
  return attributes;
};

const tokens = (html: string): Token[] => {
  const result: Token[] = [];
  let i = 0;
  while ((i = html.indexOf("<", i)) !== -1) {
    if (html.startsWith("<!--", i)) {
      const end = html.indexOf("-->", i + 4);
      i = end === -1 ? html.length : end + 3;
      continue;
    }
    if (html.startsWith("<!", i) || html.startsWith("<?", i)) {
      const end = html.indexOf(">", i);
      i = end === -1 ? html.length : end + 1;
      continue;
    }

    let j = i + 1;
    let quote = "";
    while (j < html.length) {
      const char = html[j];
      if (quote) {
        if (char === quote) quote = "";
      } else if (char === '"' || char === "'") {
        quote = char;
      } else if (char === ">") {
        break;
      }
      j += 1;
    }
    if (j >= html.length) break;

    const raw = html.slice(i + 1, j);
    const closing = raw.startsWith("/");
    const nameMatch = raw.replace(/^\//, "").match(/^([a-zA-Z][\w:-]*)/);
    if (nameMatch) {
      const name = nameMatch[1].toLowerCase();
      result.push({
        name,
        closing,
        selfClosing: raw.trimEnd().endsWith("/") && (VOID.has(name) || FOREIGN_SELF_CLOSING.has(name)),
        raw: raw.replace(/^\//, ""),
        index: i,
      });
    }
    i = j + 1;
  }
  return result;
};

const files: string[] = [];
const glob = new Bun.Glob("**/*.html");
for await (const file of glob.scan({ cwd: root, onlyFiles: true })) {
  files.push(file.split(path.sep).join("/"));
}
files.sort();

if (files.length === 0) {
  console.error(`FAIL html — no HTML under ${root}.`);
  process.exit(1);
}

const errors: string[] = [];
let checked = 0;

for (const file of files) {
  const source = await Bun.file(path.join(root, file)).text();
  if (/<meta[^>]+http-equiv=["']?refresh/i.test(source)) continue;

  checked += 1;
  const report = (message: string, index?: number): void => {
    errors.push(`${file}${index === undefined ? "" : `:${lineOf(source, index)}`}: ${message}`);
  };

  const html = source
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "");

  const openTags = [...html.matchAll(/<main\b/gi)].length;
  if (openTags !== 1) report(`expected one <main>, found ${openTags}`);
  const h1Count = [...html.matchAll(/<h1\b/gi)].length;
  if (h1Count !== 1) report(`expected one <h1>, found ${h1Count}`);
  if (!/<title>\s*[^<]/.test(html)) report("empty or missing <title>");

  const ids = new Map<string, number>();
  let previousHeading = 0;
  const stack: Token[] = [];

  for (const token of tokens(html)) {
    if (!token.closing && !token.selfClosing && !VOID.has(token.name)) {
      stack.push(token);
    } else if (token.closing) {
      if (stack.length === 0) {
        report(`unexpected closing </${token.name}>`, token.index);
        continue;
      }
      if (stack[stack.length - 1].name === token.name) {
        stack.pop();
      } else {
        let match = -1;
        for (let index = stack.length - 1; index >= 0; index -= 1) {
          if (stack[index].name === token.name) {
            match = index;
            break;
          }
        }
        if (match === -1) {
          report(`closing </${token.name}> has no opening tag`, token.index);
          continue;
        }
        const unclosed = stack.slice(match + 1);
        if (unclosed.every((entry) => OPTIONAL_CLOSE.has(entry.name))) {
          stack.length = match;
        } else {
          report(
            `closing </${token.name}> while <${unclosed[unclosed.length - 1].name}> is open`,
            token.index,
          );
          stack.length = match;
        }
      }
      continue;
    }

    if (token.name === "h1" || token.name === "h2" || token.name === "h3" ||
        token.name === "h4" || token.name === "h5" || token.name === "h6") {
      const level = Number(token.name[1]);
      if (previousHeading > 0 && level > previousHeading + 1) {
        report(`heading level jumps from h${previousHeading} to h${level}`, token.index);
      }
      previousHeading = level;
    }

    if (token.name === "img") {
      const attributes = parseAttributes(token.raw);
      if (!attributes.has("alt")) {
        report("<img> has no alt attribute", token.index);
      } else if (attributes.get("alt") === "" &&
                 attributes.get("aria-hidden") !== "true" &&
                 attributes.get("role") !== "presentation") {
        report('empty alt must be explicitly decorative (aria-hidden="true")', token.index);
      }
    }

    if (token.name === "a") {
      const attributes = parseAttributes(token.raw);
      if (attributes.get("href") === "#" && attributes.get("role") !== "button") {
        report('href="#" is a dead link unless role="button"', token.index);
      }
    }

    for (const [name, value] of parseAttributes(token.raw)) {
      if (name !== "id") continue;
      if (value === "") {
        report("empty id attribute", token.index);
        continue;
      }
      const seen = ids.get(value);
      if (seen !== undefined) report(`duplicate id "${value}" (first at line ${seen})`, token.index);
      else ids.set(value, lineOf(source, token.index));
    }
  }

  const leftover = stack.filter((entry) => !OPTIONAL_CLOSE.has(entry.name));
  if (leftover.length > 0) {
    report(`unclosed <${leftover[leftover.length - 1].name}>`);
  }
}

if (errors.length > 0) {
  console.error(`FAIL html — ${errors.length} problem(s) across ${checked} page(s):`);
  for (const error of errors.slice(0, 40)) console.error(`  ${error}`);
  if (errors.length > 40) console.error(`  … and ${errors.length - 40} more`);
  process.exit(1);
}

console.log(`PASS html — ${checked} pages.`);

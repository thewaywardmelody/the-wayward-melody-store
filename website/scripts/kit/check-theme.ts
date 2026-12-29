import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";

const flag = process.argv.indexOf("--root");
const root = path.resolve(flag > 0 ? (process.argv[flag + 1] ?? ".") : ".");
const theme = path.join(root, "assets/theme/theme.css");

const declared = async (file: string): Promise<string[]> => {
  const css = (await readFile(file, "utf8")).replace(/\/\*[\s\S]*?\*\//g, "");
  return [...css.matchAll(/(?<=[{;]\s*)(--[\w-]+)\s*:/g)].map(([, name]) => name as string);
};

if (!existsSync(theme)) {
  console.log("PASS theme: no assets/theme/theme.css");
  process.exit(0);
}

const known = new Set((await Promise.all(["tokens", "surfaces"].map((name) => declared(path.join(root, `assets/design-kit/css/${name}.css`))))).flat());
const invented = [...new Set((await declared(theme)).filter((name) => !known.has(name)))];

if (invented.length > 0) {
  console.error(`FAIL theme
WHAT: assets/theme/theme.css invents ${invented.join(", ")}
WHY:  a theme only gives the kit's tokens new values; a new token is read by no component and splits the shared look
HOW:  use a token from assets/design-kit/css/tokens.css, or add the token to shared-kit if two sites need it`);
  process.exit(1);
}
console.log("PASS theme: only kit tokens");

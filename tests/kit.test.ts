import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const WEBSITE = join(import.meta.dir, "..", "website");
const THEME = join(WEBSITE, "themes/thewaywardmelody-v2");
const KIT = join(import.meta.dir, "../../../ecosystem/shared-kit");

const read = (folder: string, pattern: string) =>
  [...new Bun.Glob(pattern).scanSync(folder)].map((file) => ({ file, text: readFileSync(join(folder, file), "utf8") }));

const styles = read(join(THEME, "assets/sass"), "*.scss");
const code = [...styles, ...read(join(THEME, "assets/js"), "**/*.ts"), ...read(join(THEME, "layouts"), "**/*.html")];
const kitStyles = read(join(KIT, "css"), "**/*.css");

const defined = (sheets: { text: string }[]) => new Set(sheets.flatMap(({ text }) => [...text.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]!)));

const PLACE_VALUES = ["--hue", "--cloth-hue", "--level-bg", "--level-text"];

describe("the store takes its look from the kit", () => {
  test("the kit in the store is the kit of today", () => {
    const run = Bun.spawnSync(["bun", join(KIT, "scripts/check-kit.ts"), WEBSITE]);
    expect(`${run.stdout}${run.stderr}`).toContain("PASS");
  });

  test("the store gives no kit token a second value", () => {
    const kit = defined(kitStyles.filter(({ file }) => /^(tokens|surfaces)\.css$/.test(file)));
    const twice = [...defined(styles.filter(({ file }) => file !== "_print.scss"))].filter((name) => kit.has(name) && !PLACE_VALUES.includes(name));
    expect(twice).toEqual([]);
  });

  test("every variable the store asks for exists", () => {
    const known = defined([...styles, ...kitStyles]);
    const missing = styles.flatMap(({ file, text }) =>
      [...text.matchAll(/var\((--[\w-]+)\)/g)].filter((match) => !known.has(match[1]!)).map((match) => `${file} ${match[1]}`),
    );
    expect([...new Set(missing)]).toEqual([]);
  });

  test("light, dark and high contrast are chosen as on every other site", () => {
    const old = code.filter(({ text }) => /\.(light-mode|dark-mode|high-contrast)\b|classList\.\w+\("(light-mode|dark-mode|high-contrast)"|"theme-mode"/.test(text));
    expect(old.map(({ file }) => file)).toEqual([]);
    expect(existsSync(join(THEME, "assets/sass/_themes.scss"))).toBe(false);
  });
});

test("no script of the store is a copy of a kit script", () => {
  const plain = (text: string) => text.replaceAll("\r\n", "\n");
  const kit = new Set(read(join(KIT, "js"), "**/*.{ts,js}").map(({ text }) => plain(text)));
  const copies = read(join(THEME, "assets/js"), "**/*.{ts,js}").filter(({ text }) => kit.has(plain(text)));
  expect(copies.map(({ file }) => file)).toEqual([]);
});

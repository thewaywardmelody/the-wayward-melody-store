import { afterAll, describe, expect, test } from "bun:test";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const WEBSITE = join(import.meta.dir, "..", "website");
const HUGO_TIMEOUT = 120_000;

const site = mkdtempSync(join(tmpdir(), "store-sources-"));
afterAll(() => rmSync(site, { recursive: true, force: true }));

const put = (path: string, content: string) => {
  mkdirSync(dirname(join(site, path)), { recursive: true });
  writeFileSync(join(site, path), content);
};

const product = (id: string, line: string) => `---\ntype: "product"\ntitle: "${id}"\nid: "${id}"\nprice: 0\nai: []\ncontents:\n- "${line}"\n---\n\nText.\n`;

const build = () => {
  for (const folder of ["assets", "data", "i18n", "layouts"]) cpSync(join(WEBSITE, folder), join(site, folder), { recursive: true });
  cpSync(join(WEBSITE, "hugo.toml"), join(site, "hugo.toml"));
  for (const file of ["info/faq/index.md", "info/faq/index.nl.md"]) put(`content/${file}`, readFileSync(join(WEBSITE, "content", file), "utf8"));
  put("content/shop/open/index.md", product("open", "Original Source Files (`.af` files)"));
  put("content/shop/open/index.nl.md", product("open", "De originele bestanden om zelf aan te passen"));
  put("content/shop/closed/index.md", product("closed", "25 puzzles as a PDF"));
  const args = ["hugo", "--source", site, "--themesDir", join(WEBSITE, "themes"), "-e", "development"];
  const run = Bun.spawnSync(args, { timeout: HUGO_TIMEOUT });
  return { ok: run.exitCode === 0, out: `${run.stdout}${run.stderr}` };
};

const built = (path: string) => {
  const file = join(site, "public", path, "index.html");
  return existsSync(file) ? readFileSync(file, "utf8") : "";
};

describe("the editable source files are said out loud", () => {
  const run = build();

  test("the fixture builds", () => {
    expect(run.out.split("\n").filter((line) => line.includes("ERROR"))).toEqual([]);
  });

  test("a product that lists them says so, in both languages", () => {
    expect(built("shop/open")).toContain("You also get the editable source files.");
    expect(built("nl/shop/open")).toContain("Je krijgt ook de bewerkbare bronbestanden.");
  });

  test("a product without them does not", () => {
    expect(built("shop/closed")).toContain("25 puzzles");
    expect(built("shop/closed")).not.toContain("You also get the editable source files.");
  });
});

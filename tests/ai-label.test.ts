import { afterAll, describe, expect, test } from "bun:test";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const WEBSITE = join(import.meta.dir, "..", "website");
const CONTENT = join(WEBSITE, "content");
const HUGO_TIMEOUT = 120_000;
const PARTS = ["text", "illustrations", "music", "voice", "code", "cover", "textures", "sounds"];
const AMOUNTS = ["some", "most"];

const site = mkdtempSync(join(tmpdir(), "store-ai-"));
afterAll(() => rmSync(site, { recursive: true, force: true }));

const put = (path: string, text: string) => {
  mkdirSync(dirname(join(site, path)), { recursive: true });
  writeFileSync(join(site, path), text);
};

const use = (part: string, amount: string, edited?: boolean) =>
  `{ part: "${part}", amount: "${amount}"${edited === undefined ? "" : `, edited: ${edited}`} }`;

const CASES = [
  { id: "none", ai: [], level: "none", en: "Made without AI", nl: "Gemaakt zonder AI" },
  {
    id: "some",
    ai: [use("illustrations", "some")],
    level: "light",
    en: "Light AI use: the illustrations",
    nl: "Licht AI-gebruik: de illustraties",
  },
  {
    id: "cover",
    ai: [use("cover", "most", true)],
    level: "light",
    en: "Light AI use: the cover, reworked by hand",
    nl: "Licht AI-gebruik: de omslag, met de hand bewerkt",
  },
  {
    id: "textures",
    ai: [use("textures", "most"), use("sounds", "most")],
    level: "light",
    en: "Light AI use: the textures and the sounds",
    nl: "Licht AI-gebruik: de texturen en de geluiden",
  },
  {
    id: "mixed",
    ai: [use("cover", "most", true), use("illustrations", "some")],
    level: "light",
    en: "Light AI use: the cover (reworked by hand) and the illustrations",
    nl: "Licht AI-gebruik: de omslag (met de hand bewerkt) en de illustraties",
  },
  {
    id: "medium",
    ai: [use("voice", "most")],
    level: "medium",
    en: "Medium AI use: the voices",
    nl: "Gemiddeld AI-gebruik: de stemmen",
  },
  {
    id: "text",
    ai: [use("text", "most")],
    level: "heavy",
    en: "Heavy AI use: the text",
    nl: "Veel AI-gebruik: de tekst",
  },
  {
    id: "two",
    ai: [use("music", "most"), use("code", "most"), use("cover", "some")],
    level: "heavy",
    en: "Heavy AI use: the music, the code and the cover",
    nl: "Veel AI-gebruik: de muziek, de code en de omslag",
  },
];

const page = (id: string, ai: string) =>
  `---\ntype: "product"\ntitle: "${id}"\nid: "${id}"\nprice: 0\nlanguage: "en"\nai: ${ai}\n---\n\nText.\n`;

const build = () => {
  for (const folder of ["assets", "data", "i18n", "layouts"]) cpSync(join(WEBSITE, folder), join(site, folder), { recursive: true });
  cpSync(join(WEBSITE, "hugo.toml"), join(site, "hugo.toml"));
  for (const file of ["info/faq/index.md", "info/faq/index.nl.md", "info/ai-levels/index.md", "info/ai-levels/index.nl.md"]) put(`content/${file}`, existsSync(join(CONTENT, file)) ? readFileSync(join(CONTENT, file), "utf8") : "");
  for (const suffix of ["md", "nl.md"]) {
    put(`content/shop/unanswered/index.${suffix}`, page("unanswered", "null"));
    for (const entry of CASES) put(`content/shop/${entry.id}/index.${suffix}`, page(entry.id, `[${entry.ai.join(", ")}]`));
  }
  const args = ["hugo", "--minify", "--source", site, "--themesDir", join(WEBSITE, "themes"), "-e", "development"];
  const run = Bun.spawnSync(args, { timeout: HUGO_TIMEOUT });
  return { ok: run.exitCode === 0, out: `${run.stdout}${run.stderr}` };
};

const built = (path: string) => readFileSync(join(site, "public", path, "index.html"), "utf8");
const label = (path: string) => built(path).match(/<p class="?product-ai"? data-ai-level="?(\w+)"?><a [^>]*>([^<]*)<\/a><\/p>/);

const headOf = (file: string) => {
  const head = readFileSync(join(CONTENT, file), "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1];
  return (head ? Bun.YAML.parse(head) : {}) as { type?: string; draft?: boolean; ai?: unknown };
};

const isUse = (entry: any) => PARTS.includes(entry?.part) && AMOUNTS.includes(entry?.amount);

const isWrong = ({ draft, ai }: { draft?: boolean; ai?: unknown }) => {
  if (ai === null) return draft !== true;
  return !Array.isArray(ai) || !ai.every(isUse);
};

describe("AI label on a product page", () => {
  const run = build();

  test("the fixture builds", () => {
    expect(run.out).not.toContain("ERROR");
    expect(run.ok).toBe(true);
  });

  for (const { id, level, en, nl } of CASES) {
    test(`${id} shows level ${level} in both languages`, () => {
      expect(label(`shop/${id}`)?.slice(1)).toEqual([level, en]);
      expect(label(`nl/shop/${id}`)?.slice(1)).toEqual([level, nl]);
    });
  }

  test("the label links to the page about the levels, in its own language", () => {
    expect(built("shop/none")).toMatch(/product-ai"?[^>]*><a href="?[^" >]*\/info\/ai-levels\/"?>/);
    expect(built("nl/shop/none")).toMatch(/product-ai"?[^>]*><a href="?[^" >]*\/nl\/info\/ai-levels\/"?>/);
  });

  test("that page explains every level", () => {
    for (const word of ["Made without AI", "Light", "Medium", "Heavy"]) expect(built("info/ai-levels")).toContain(word);
    for (const word of ["Gemaakt zonder AI", "Licht", "Gemiddeld", "Veel"]) expect(built("nl/info/ai-levels")).toContain(word);
  });

  test("an unanswered page shows nothing", () => {
    expect(built("shop/unanswered")).not.toContain("product-ai");
  });
});

const products = [...new Bun.Glob("**/*.md").scanSync(CONTENT)]
  .map((file) => ({ file: file.replaceAll("\\", "/"), head: headOf(file) }))
  .filter(({ head }) => head.type === "product");

test("every product page says which AI it used", () => {
  const wrong = products.filter(({ head }) => isWrong(head)).map(({ file }) => file);

  expect(products.length).toBeGreaterThan(300);
  expect(
    wrong,
    'These product pages have no valid "ai" field. Why: visitors are told openly which part AI made (D16). ' +
      'Fix: add ai: [] or a list of { part, amount: "some" | "most" }; null is only allowed on a draft.',
  ).toEqual([]);
});

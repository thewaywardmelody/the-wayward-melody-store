import { afterAll, describe, expect, test } from "bun:test";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const WEBSITE = join(import.meta.dir, "..", "website");
const CONTENT = join(WEBSITE, "content");
const SCRIPT = join(WEBSITE, "themes/thewaywardmelody-v2/assets/js/help.ts");
const HUGO_TIMEOUT = 120_000;

const LANGUAGES = [
  {
    suffix: "md",
    prefix: "",
    questions: ["I lost my download", "I bought something in the old shop", "It does not open or print", "I found a mistake", "I bought the wrong thing", "How do I install this?"],
  },
  {
    suffix: "nl.md",
    prefix: "nl/",
    questions: ["Ik ben mijn download kwijt", "Ik heb iets gekocht in de oude winkel", "Het gaat niet open of print niet", "Ik heb een fout gevonden", "Ik heb het verkeerde gekocht", "Hoe installeer ik dit?"],
  },
];

const site = mkdtempSync(join(tmpdir(), "store-help-"));
afterAll(() => rmSync(site, { recursive: true, force: true }));

const put = (path: string, content: string) => {
  mkdirSync(dirname(join(site, path)), { recursive: true });
  writeFileSync(join(site, path), content);
};

const build = () => {
  for (const folder of ["assets", "data", "i18n", "layouts"]) cpSync(join(WEBSITE, folder), join(site, folder), { recursive: true });
  cpSync(join(WEBSITE, "hugo.toml"), join(site, "hugo.toml"));
  for (const page of ["help", "faq", "contact"]) {
    for (const { suffix } of LANGUAGES) {
      const file = `info/${page}/index.${suffix}`;
      if (existsSync(join(CONTENT, file))) put(`content/${file}`, readFileSync(join(CONTENT, file), "utf8"));
    }
  }
  for (const { suffix } of LANGUAGES) put(`content/shop/thing/index.${suffix}`, `---\ntype: "product"\ntitle: "Thing"\nid: "a-thing_2"\nprice: 0\nlanguage: "en"\nai: []\n---\n\nText.\n`);
  const args = ["hugo", "--source", site, "--themesDir", join(WEBSITE, "themes"), "-e", "development"];
  const run = Bun.spawnSync(args, { timeout: HUGO_TIMEOUT });
  return { ok: run.exitCode === 0, out: `${run.stdout}${run.stderr}` };
};

const built = (path: string) => {
  const file = join(site, "public", path, "index.html");
  return existsSync(file) ? readFileSync(file, "utf8") : "";
};

const headings = (html: string) => [...html.matchAll(/<h2 id=[^>]*>([^<]*)/g)].map((match) => match[1]!.trim());
const links = (html: string) => [...html.matchAll(/href="?([^" >]+)/g)].map((match) => match[1]!);
const goesTo = (html: string, path: string) => links(html).some((link) => link.replace(/^https?:\/\/[^/]+/, "") === path);

describe("help when something goes wrong", () => {
  const run = build();

  test("the fixture builds", () => {
    expect(run.out).not.toContain("ERROR");
    expect(run.ok).toBe(true);
  });

  for (const { prefix, questions } of LANGUAGES) {
    const help = `/${prefix}info/help/`;

    test(`${help} answers the six questions`, () => {
      expect(headings(built(help))).toEqual(expect.arrayContaining(questions));
    });

    test(`${help} can start a mail about a mistake, and loads the script that fills in the product`, () => {
      expect(built(help)).toMatch(/<a [^>]*data-report-mistake[^>]*>/);
      expect(built(help)).toContain("mailto:harmonize@thewaywardmelody.com?subject=");
      expect(built(help)).toMatch(/<script [^>]*src="?[^" >]*\/js\/help\./);
    });

    test(`a product page leads to ${help} with its id`, () => {
      expect(goesTo(built(`${prefix}shop/thing`), `${help}?id=a-thing_2`)).toBe(true);
    });

    for (const page of [`${prefix}shop/thing`, `${prefix}info/faq`, `${prefix}info/contact`]) {
      test(`${page} links to the help page`, () => {
        expect(goesTo(built(page), help)).toBe(true);
      });
    }
  }
});

describe("the mail about a mistake", () => {
  const load = () => import(SCRIPT);
  const link = "mailto:harmonize@thewaywardmelody.com?subject=Mistake&body=Product%3A%20";

  test("names the product the visitor came from", async () => {
    const { withProduct } = await load();
    expect(withProduct(link, "?id=a-thing_2")).toBe("mailto:harmonize@thewaywardmelody.com?subject=Mistake%3A%20a-thing_2&body=Product%3A%20a-thing_2");
  });

  test("stays as it is without a product, or with something that is no product id", async () => {
    const { withProduct } = await load();
    for (const search of ["", "?id=", "?id=%0Abcc%3Asomeone%40example.com", "?id=a%20b"]) expect(withProduct(link, search)).toBe(link);
  });
});

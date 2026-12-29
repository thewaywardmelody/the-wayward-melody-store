import { afterAll, describe, expect, test } from "bun:test";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const WEBSITE = join(import.meta.dir, "..", "website");
const THEME = join(WEBSITE, "themes", "thewaywardmelody-v2");
const KEY = "pk_test_fixture";
const HUGO_TIMEOUT = 120_000;
const made: string[] = [];

afterAll(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const read = (...parts: string[]) => readFileSync(join(...parts), "utf8");

const put = (root: string, path: string, text: string) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
};

const product = (id: string, extra: string) =>
  `---\ntype: "product"\ntitle: "${id}"\nid: "${id}"\n${extra}\nlanguage: "en"\n---\n\nText.\n`;

interface Options {
  key?: string;
  environment?: string;
  pages?: Record<string, string>;
  drafts?: boolean;
}

const build = ({ key = KEY, environment = "production", pages = {}, drafts = false }: Options = {}) => {
  const site = mkdtempSync(join(tmpdir(), "store-commerce-"));
  made.push(site);
  for (const folder of ["assets", "data", "i18n", "layouts"]) cpSync(join(WEBSITE, folder), join(site, folder), { recursive: true });
  cpSync(join(WEBSITE, "hugo.toml"), join(site, "hugo.toml"));
  for (const file of ["info/faq/index.md", "info/faq/index.nl.md", "catalogue/index.md"]) {
    put(site, `content/${file}`, read(WEBSITE, "content", file));
  }
  put(site, "content/shop/paid/index.md", product("paid-thing", 'price: 12.95\nfile: "paid-file"'));
  put(site, "content/shop/free/index.md", product("free-thing", 'price: 0\nfree: true\nfile: "free-file"'));
  for (const [path, text] of Object.entries(pages)) put(site, `content/${path}`, text);
  const settings = join(site, "data", "commerce.toml");
  writeFileSync(settings, read(settings).replace(/public_api_key = "@TODO"/, `public_api_key = "${key}"`));

  const args = ["hugo", "--minify", "--source", site, "--themesDir", join(WEBSITE, "themes"), "-e", environment];
  const run = Bun.spawnSync(drafts ? [...args, "--buildDrafts"] : args, { timeout: HUGO_TIMEOUT });
  const out = `${run.stdout}${run.stderr}`;
  const page = (path: string) => read(site, "public", path, "index.html");
  return { ok: run.exitCode === 0, out, page, site };
};

const buyButton = (html: string) => html.match(/<button[^>]*data-commerce-buy[^>]*>[^<]*<\/button>/)?.[0] ?? "";

describe("built store", () => {
  const good = build();

  test("builds with a key", () => {
    expect(good.out).not.toContain("ERROR");
    expect(good.ok).toBe(true);
  });

  for (const [path, id, price] of [["shop/paid", "paid-thing", "12.95"], ["shop/free", "free-thing", "0"]]) {
    test(`${id} has the right id, price and button`, () => {
      const button = buyButton(good.page(path));
      expect(button).toContain("checkoutearth-add-item");
      expect(button).toContain(`data-item-id=${id}`);
      expect(button).toMatch(new RegExp(`data-item-price="?${price.replace(".", "\\.")}[" >]`));
      expect(button).toContain(`(&euro;${price})`);
    });
  }

  test("loads the pinned CheckoutEarth script with the key", () => {
    const html = good.page("shop/paid");
    expect(html).toContain("https://cdn.checkoutearth.com/v1.0.2/ce.js");
    expect(html).toContain(`data-store=${KEY}`);
    expect(html).toContain("data-theme=checkoutearth");
    expect(html).toContain("<ce-account>");
    expect(html).toContain("https://api.checkoutearth.com");
    expect(html.toLowerCase()).not.toContain("snipcart");
  });

  test("the catalogue has no price filter between 0 and 10", () => {
    const html = good.page("catalogue");
    expect(html).not.toContain("under-10");
    expect(html).not.toContain("€1–€9.99");
    expect(html).toContain("10-20");
  });

  for (const path of ["info/faq", "nl/info/faq"]) {
    test(`${path} names the minimum and links to the reason`, () => {
      const html = good.page(path);
      expect(html).toContain("€10");
      expect(html).not.toContain("€35");
      expect(html).toContain("https://checkoutearth.com/principles/why-a-minimum-order/");
    });
  }
});

describe("build checks", () => {
  test("a production build fails while the key is @TODO", () => {
    const run = build({ key: "@TODO" });
    expect(run.ok).toBe(false);
    expect(run.out).toContain("public_api_key is still @TODO");
  });

  test("a development build works with @TODO, and drafts may hold any price", () => {
    const run = build({
      key: "@TODO",
      environment: "development",
      drafts: true,
      pages: { "shop/draft/index.md": product("draft-thing", "draft: true\nprice: 9.95") },
    });
    expect(run.out).not.toContain("ERROR");
    expect(run.ok).toBe(true);
  });

  for (const [name, front] of [
    ["price", "price: 5"],
    ["variant price", 'price: 12\nproducts:\n  - sku: "a"\n    price: 9.99'],
  ]) {
    test(`fails for a ${name} between 0 and 10`, () => {
      const run = build({ pages: { "shop/cheap/index.md": product("cheap-thing", front) } });
      expect(run.ok).toBe(false);
      expect(run.out).toContain("between 0 and 10");
      expect(run.out).toContain("cheap");
    });
  }

  for (const file of ["info/faq/index.md", "info/faq/index.nl.md"]) {
    test(`fails when ${file} names another minimum`, () => {
      const text = read(WEBSITE, "content", file).replaceAll("€10", "€12");
      const run = build({ pages: { [file]: text } });
      expect(run.ok).toBe(false);
      expect(run.out).toContain("minimum_order_cost");
    });
  }
});

describe("repository", () => {
  test("the security headers allow CheckoutEarth", () => {
    const headers = read(WEBSITE, "static", "_headers");
    expect(headers).toContain("Content-Security-Policy-Report-Only:");
    expect(headers).toMatch(/script-src [^;]*https:\/\/cdn\.checkoutearth\.com/);
    expect(headers).toMatch(/connect-src [^;]*https:\/\/api\.checkoutearth\.com/);
    expect(headers.toLowerCase()).not.toContain("snipcart");
  });

  test("SnipCart is gone from the theme", () => {
    expect(existsSync(join(THEME, "layouts/_partials/commerce/providers/snipcart"))).toBe(false);
    expect(existsSync(join(THEME, "assets/js/commerce/providers/snipcart"))).toBe(false);
    expect(existsSync(join(THEME, "assets/js/commerce/providers/snipcart.ts"))).toBe(false);
  });
});

describe("cart adapter", () => {
  const calls: unknown[][] = [];
  const lines = [{ id: "uuid-1", slug: "paid-thing" }];
  const cart = {
    add: async (item: unknown) => void calls.push(["add", item]),
    remove: async (id: string) => void calls.push(["remove", id]),
    get: async () => ({ lines }),
  };

  test("adds, lists and removes through window.CheckoutEarth", async () => {
    Object.assign(globalThis, {
      window: { CheckoutEarth: { cart }, location: { href: "https://example.test/bundle/" } },
      document: { documentElement: { dataset: { commerceProvider: "checkoutearth" } } },
    });
    const commerce = await import(join(THEME, "assets/js/commerce/index.ts"));

    const item = { id: "paid-thing", name: "Paid", price: "12.95", url: "/shop/paid/", quantity: 1 };
    expect(await commerce.addItemsToCart([item])).toBe(true);
    expect([...(await commerce.getCartItemIds())]).toEqual(["uuid-1", "paid-thing"]);
    expect(await commerce.removeItemsFromCart(["paid-thing"])).toBe(true);
    expect(calls).toEqual([
      ["add", { id: "paid-thing", quantity: 1, claim: { name: "Paid", price: "12.95", url: "https://example.test/shop/paid/" } }],
      ["remove", "paid-thing"],
    ]);
  });
});

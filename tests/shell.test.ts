import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";
import { buildFixture, serve, SHOTS } from "./fixture/look";

const THEME = join(import.meta.dir, "..", "website", "themes/thewaywardmelody-v2");
const site = buildFixture();
const server = serve(site.public);
const browser = await chromium.launch();

afterAll(async () => {
  await browser.close();
  server.stop(true);
  site.remove();
});

const read = (address: string) => readFileSync(join(site.public, address, "index.html"), "utf8");
const between = (html: string, from: string, to: string) => html.slice(html.indexOf(from), html.indexOf(to, html.indexOf(from)));

const visit = async <T>(path: string, width: number, look: () => T) => {
  const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: "reduce" });
  try {
    await page.goto(`http://localhost:${server.port}${path}`, { waitUntil: "load" });
    await page.waitForTimeout(600);
    return await page.evaluate(look);
  } finally {
    await page.close();
  }
};

describe("the header and footer are the kit's", () => {
  test("the store has no header, footer or menu script of its own", () => {
    const gone = ["layouts/_partials/navigation/header.html", "assets/js/navigation.ts", "assets/js/light-dark-mode.ts"];
    expect(gone.filter((file) => existsSync(join(THEME, file)))).toEqual([]);
    const footer = join(THEME, "layouts/_partials/navigation/footer.html");
    expect(existsSync(footer)).toBe(false);
  });

  test("one row with the mark, at most four words, the search field, the cart and one look drawer", () => {
    const header = between(read("/"), "<header class=", "</header>");
    const inline = between(header, "site-nav-inline", "</nav>").replace(/<details[\s\S]*?<\/details>/g, "");
    expect(header).toContain("dreamcatcher");
    expect(header).toContain("site-search-form");
    expect(header).toContain("checkoutearth-checkout");
    expect(header).toContain("look-drawer");
    expect(header).toContain("nav-factions");
    expect(inline.match(/<li[\s>]/g)!.length).toBeLessThanOrEqual(4);
  });

  test("the notice is one line you can open, in both languages", () => {
    for (const address of ["/", "/nl/"]) expect(read(address)).toMatch(/<details class="?site-notice"?>\s*<summary/);
  });

  test("the footer keeps the shop's promise, its sitemap and the owner's line", () => {
    const footer = read("/").slice(read("/").indexOf('<footer class='));
    for (const part of ["We're magic!", "What started as the dream of one person", "footer-taxonomy-list", "site-footer-grid"]) expect(footer).toContain(part);
  });
});

describe("what was wrong is gone", () => {
  const measure = () => ({
    wide: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    header: document.querySelector(".site-header-inner")!.getBoundingClientRect().height,
  });

  for (const width of [360, 960, 1440]) {
    test(`at ${width} px the header is one row and nothing scrolls sideways`, async () => {
      for (const { path } of [...SHOTS, { path: "/nl/" }]) {
        const { wide, header } = await visit(path, width, measure);
        expect({ path, wide }).toEqual({ path, wide: 0 });
        expect(header).toBeLessThan(130);
      }
    }, 60_000);
  }
});

describe("the staff is the kit's", () => {
  test("the store draws no staff of its own", () => {
    const gone = ["assets/js/staff-banner.ts", "assets/js/heading-staff.ts"];
    expect(gone.filter((file) => existsSync(join(THEME, file)))).toEqual([]);
  });

  test("banners carry the kit's sheet music and no button floats for its sound", () => {
    for (const address of ["/", "/quizmasters/"]) {
      expect(read(address)).toContain("data-sheet-music");
      expect(read(address)).not.toContain("data-staff");
    }
  });

  test("the big headings get a staff in the browser, without errors", async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 800 }, reducedMotion: "reduce" });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`http://localhost:${server.port}/`, { waitUntil: "load" });
    const found = await page.evaluate(() => ({
      drawn: document.querySelectorAll(".staff-banner .sheet-music[data-enhanced]").length,
      headings: document.querySelectorAll("main h2.sheet-heading").length,
    }));
    await page.close();
    expect(found.drawn).toBeGreaterThan(0);
    expect(found.headings).toBeGreaterThan(2);
    expect(errors).toEqual([]);
  }, 30_000);
});

describe("the sparks are the kit's", () => {
  test("the store draws no sparks of its own", () => {
    const gone = ["assets/js/spark-transition.ts", "layouts/_partials/views/spark-transition.html"];
    expect(gone.filter((file) => existsSync(join(THEME, file)))).toEqual([]);
    expect(read("/")).toContain("edge-star");
  });

  for (const width of [360, 1440]) {
    test(`at ${width} px no line of text stands among the stars above the footer`, async () => {
      for (const { path } of SHOTS) {
        const found = await visit(path, width, () => {
          const band = document.querySelector(".spark-transition--footer")!.getBoundingClientRect();
          const low = [...document.querySelectorAll("main :is(h1, h2, h3, p, li, a, button, input, summary)")]
            .map((part) => part.getBoundingClientRect())
            .filter((box) => box.height > 1 && box.width > 1)
            .reduce((most, box) => Math.max(most, box.bottom), 0);
          return { over: Math.max(0, Math.round(low - band.top)), across: Math.round(band.width) >= document.documentElement.clientWidth };
        });
        expect({ path, ...found }).toEqual({ path, over: 0, across: true });
      }
    }, 60_000);
  }
});

describe("the stars of the hero", () => {
  for (const width of [360, 1440]) {
    test(`fill the sky and stay off the words at ${width} px`, async () => {
      const found = await visit("/", width, () => {
        const boxes = (names: string) => [...document.querySelectorAll(names)].map((part) => part.getBoundingClientRect());
        const words = boxes(".store-hero .kicker, .store-hero .phrase, .store-hero .flourish, .store-hero .hero-lede, .store-hero .hero-actions");
        const stars = boxes(".store-hero .sky .spark");
        const hero = document.querySelector(".store-hero")!.getBoundingClientRect();
        return {
          sky: document.querySelector(".store-hero .sky")!.getBoundingClientRect().height / hero.height,
          stars: stars.length,
          across: stars.filter((star) => words.some((word) => star.left < word.right && star.right > word.left && star.top < word.bottom && star.bottom > word.top)).length,
        };
      });
      expect(found.sky).toBeGreaterThan(0.95);
      expect(found.stars).toBeGreaterThan(3);
      expect(found.across).toBe(0);
    }, 20000);
  }
});

// Catalogue filter audit with Playwright. Bun only, no browser-server setup.
//
//   bun scripts/catalogue-audit.ts _gen/stylecheck
//
// The script serves the built site on a random loopback port and checks the
// catalogue's behaviour against the DOM itself: the expected count for every
// filter and option is recomputed here from the card data attributes, never
// read back from the page's own counter. It covers initial incremental
// loading, OR/AND matching, facet counts, clearing, URL restore, sorting,
// keyboard toggling, the no-JavaScript state, the Catalogue entry in the
// narrow-screen Menu, the 250 KB gzip weight budget and 360 px overflow.
//
// It also writes the screenshots the visual review needs to _gen/visual/
// (default, filter rail, filtered grid and empty state at 1440/768/360 in
// light and dark mode).
//
// Exit status: 0 when every check passes, 1 when one fails.

import { chromium, type Browser, type Page } from "playwright";
import { mkdirSync } from "node:fs";
import path from "node:path";

const siteRoot = process.argv[2] ?? "_gen/stylecheck";
const screenshotRoot = "_gen/visual";
const baseUrl = "http://127.0.0.1";
const PAGE_SIZE = 10;

// The pagination trigger from ADR 0026: if the catalogue's HTML passes this
// compressed, the single-document approach is costing more than it saves and
// the data-driven rewrite is due. Enforced here so it is not just remembered.
const WEIGHT_BUDGET = 250 * 1024;

const kb = (bytes: number): string => `${(bytes / 1024).toFixed(1)} KB`;

const measureHtml = async (): Promise<{ raw: number; gzip: number } | null> => {
  const file = Bun.file(path.join(siteRoot, "catalogue/index.html"));
  if (!(await file.exists())) return null;
  const bytes = new Uint8Array(await file.arrayBuffer());
  return { raw: bytes.byteLength, gzip: Bun.gzipSync(bytes).byteLength };
};

type Item = {
  age: string;
  subjects: string[];
  charms: string[];
  levels: string[];
  price: string;
  format: string;
  faction: string;
  title: string;
  levelSort: number;
  priceSort: number;
  ageSort: number;
  date: string;
};

type Selection = Record<string, string[]>;

type Ui = {
  total: number;
  visible: number;
  count: string;
  moreHidden: boolean;
  selected: string[];
  chips: string[];
  sort: string;
  url: string;
  emptyShown: boolean;
  active: string;
};

const server = Bun.serve({
  port: 0,
  hostname: "127.0.0.1",
  async fetch(request) {
    const url = new URL(request.url);
    let pathname = decodeURIComponent(url.pathname);
    if (pathname.endsWith("/")) pathname += "index.html";
    let file = Bun.file(path.join(siteRoot, pathname));
    if (!(await file.exists()) && !pathname.endsWith(".html")) {
      file = Bun.file(path.join(siteRoot, pathname, "index.html"));
    }
    if (await file.exists()) return new Response(file);
    return new Response("Not found", { status: 404 });
  },
});

const origin = `${baseUrl}:${server.port}`;
const issues: string[] = [];
let checks = 0;

const expectEqual = (label: string, actual: unknown, expected: unknown) => {
  checks += 1;
  if (actual !== expected) {
    issues.push(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
};

const expectTrue = (label: string, value: boolean, detail = "") => {
  checks += 1;
  if (!value) issues.push(`${label}${detail ? `: ${detail}` : ""}`);
};

const readItems = (page: Page): Promise<Item[]> =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("[data-catalogue-item]")].map((element) => {
      const numbers = (value: string | undefined) => (value ? Number(value) : Number.POSITIVE_INFINITY);
      return {
        age: element.dataset.age ?? "",
        subjects: (element.dataset.subjects ?? "").split(/\s+/).filter(Boolean),
        charms: (element.dataset.charms ?? "").split(/\s+/).filter(Boolean),
        levels: (element.dataset.levels ?? "").split(/\s+/).filter(Boolean),
        price: element.dataset.priceBucket ?? "",
        format: element.dataset.format ?? "",
        faction: element.dataset.faction ?? "",
        title: element.dataset.title ?? "",
        levelSort: numbers(element.dataset.levelSort),
        priceSort: numbers(element.dataset.priceSort),
        ageSort: numbers(element.dataset.ageSort),
        date: element.dataset.date ?? "",
      };
    }),
  );

const readUi = (page: Page): Promise<Ui> =>
  page.evaluate(() => ({
    total: document.querySelectorAll("[data-catalogue-item]").length,
    visible: [...document.querySelectorAll<HTMLElement>("[data-catalogue-item]")].filter(
      (element) => !element.hidden,
    ).length,
    count: document.querySelector("[data-catalogue-count]")?.textContent?.trim() ?? "",
    moreHidden:
      document.querySelector<HTMLElement>("[data-catalogue-more]")?.hidden ?? true,
    selected: [
      ...document.querySelectorAll<HTMLInputElement>("[data-catalogue-option]:checked"),
    ].map((element) => `${element.dataset.group}:${element.dataset.value}`),
    chips: [...document.querySelectorAll(".catalogue-chip")].map(
      (chip) => chip.textContent?.trim() ?? "",
    ),
    sort: document.querySelector<HTMLSelectElement>("[data-catalogue-sort]")?.value ?? "",
    url: window.location.search,
    emptyShown: !(document.querySelector<HTMLElement>("[data-catalogue-empty]")?.hidden ?? true),
    active: document.querySelector("[data-catalogue-active]")?.textContent?.trim() ?? "",
  }));

const valuesOf = (item: Item, group: string): string[] => {
  switch (group) {
    case "age":
      return [item.age];
    case "subject":
      return item.subjects;
    case "charm":
      return item.charms;
    case "level":
      return item.levels;
    case "price":
      return [item.price];
    case "format":
      return [item.format];
    case "faction":
      return [item.faction];
    default:
      return [];
  }
};

// An independent reducer: OR inside a group, AND across groups.
const matches = (item: Item, selection: Selection, except?: string): boolean =>
  Object.entries(selection).every(([group, values]) => {
    if (group === except || values.length === 0) return true;
    return valuesOf(item, group).some((value) => values.includes(value));
  });

const countMatching = (items: Item[], selection: Selection): number =>
  items.filter((item) => matches(item, selection)).length;

const countFor = (items: Item[], selection: Selection, group: string, value: string): number =>
  items.filter(
    (item) =>
      valuesOf(item, group).includes(value) && matches(item, selection, group),
  ).length;

const clickOption = (page: Page, group: string, value: string) =>
  page.evaluate(
    ([wantedGroup, wantedValue]) =>
      document
        .querySelector<HTMLInputElement>(
          `input[data-group="${wantedGroup}"][data-value="${wantedValue}"]`,
        )
        ?.click(),
    [group, value],
  );

const clearAll = (page: Page) =>
  page.evaluate(() => {
    document
      .querySelectorAll<HTMLButtonElement>("[data-catalogue-clear]")
      .forEach((button) => {
        if (!button.hidden) button.click();
      });
  });

const currentSelection = (ui: Ui): Selection => {
  const selection: Selection = {};
  for (const entry of ui.selected) {
    const [group, value] = entry.split(":");
    (selection[group] ??= []).push(value);
  }
  return selection;
};

const runFunctional = async (browser: Browser): Promise<number> => {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    colorScheme: "dark",
  });
  const page = await context.newPage();
  try {
    await page.goto(`${origin}/catalogue/`, { waitUntil: "networkidle" });
    const items = await readItems(page);
    const total = items.length;
    expectTrue("catalogue has products", total > PAGE_SIZE, `found ${total}`);

    // 1. Initial state: every card in the HTML, only the first batch shown.
    let ui = await readUi(page);
    expectEqual("initial total", ui.total, total);
    expectEqual("initial visible", ui.visible, PAGE_SIZE);
    expectEqual("initial count label", ui.count, String(total));
    expectEqual("initial url", ui.url, "");
    expectTrue("initial load-more visible", !ui.moreHidden);
    expectTrue("initial empty state hidden", !ui.emptyShown);

    // 2. Incremental loading.
    await page.click("[data-catalogue-more-button]");
    ui = await readUi(page);
    expectEqual("one load more", ui.visible, PAGE_SIZE * 2);
    await page.click("[data-catalogue-more-button]");
    ui = await readUi(page);
    expectEqual("two load more", ui.visible, PAGE_SIZE * 3);

    // 3. One age value: AND is trivial, OR is not yet in play.
    await clearAll(page);
    await clickOption(page, "age", "2-5");
    let selection: Selection = { age: ["2-5"] };
    ui = await readUi(page);
    expectEqual("age total", ui.count, String(countMatching(items, selection)));
    expectEqual(
      "age visible",
      ui.visible,
      Math.min(PAGE_SIZE, countMatching(items, selection)),
    );
    expectEqual("age url", ui.url, "?age=2-5");

    // 4. A second age value is OR.
    await clickOption(page, "age", "6-8");
    selection = { age: ["2-5", "6-8"] };
    ui = await readUi(page);
    expectEqual("age OR total", ui.count, String(countMatching(items, selection)));
    expectEqual("age OR url", ui.url, "?age=2-5&age=6-8");

    // 5. A subject is AND.
    await clickOption(page, "subject", "mathematics");
    selection = { age: ["2-5", "6-8"], subject: ["mathematics"] };
    ui = await readUi(page);
    expectEqual("subject AND total", ui.count, String(countMatching(items, selection)));
    expectEqual(
      "subject AND visible",
      ui.visible,
      Math.min(PAGE_SIZE, countMatching(items, selection)),
    );
    expectEqual("chips", ui.chips.length, 3);
    expectEqual("active count", ui.active, "(3)");

    // 6. Every option count must match the independent reducer, and an
    //    option with zero matches must be disabled unless it is selected.
    const options = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLInputElement>("[data-catalogue-option]")].map(
        (element) => ({
          group: element.dataset.group ?? "",
          value: element.dataset.value ?? "",
          checked: element.checked,
          disabled: element.disabled,
          count: Number(
            document.querySelector(
              `[data-catalogue-count-for="${element.dataset.group}:${element.dataset.value}"]`,
            )?.textContent ?? "NaN",
          ),
        }),
      ),
    );
    expectTrue("rail has options", options.length > 40, `found ${options.length}`);
    for (const option of options) {
      const expected = countFor(items, selection, option.group, option.value);
      expectEqual(`count ${option.group}:${option.value}`, option.count, expected);
      expectEqual(
        `disabled ${option.group}:${option.value}`,
        option.disabled,
        expected === 0 && !option.checked,
      );
    }

    // 7. Price bucket.
    await clearAll(page);
    await clickOption(page, "price", "free");
    selection = { price: ["free"] };
    ui = await readUi(page);
    expectEqual("price free total", ui.count, String(countMatching(items, selection)));
    expectTrue(
      "price free is not everything",
      countMatching(items, selection) < total,
      `${countMatching(items, selection)} of ${total}`,
    );

    // 8. Format. Digital has every product today; Physical and Bundle are
    //    rendered with a zero count and disabled.
    await clearAll(page);
    await clickOption(page, "format", "digital");
    selection = { format: ["digital"] };
    ui = await readUi(page);
    expectEqual("format digital total", ui.count, String(countMatching(items, selection)));
    const formats = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLInputElement>('input[data-group="format"]')].map(
        (element) => ({
          value: element.dataset.value ?? "",
          disabled: element.disabled,
          count: document
            .querySelector(`[data-catalogue-count-for="format:${element.dataset.value}"]`)
            ?.textContent?.trim(),
        }),
      ),
    );
    expectEqual("format options", formats.length, 3);
    for (const format of formats) {
      const expected = countFor(items, selection, "format", format.value);
      expectEqual(`format ${format.value} count`, Number(format.count), expected);
      expectEqual(
        `format ${format.value} disabled`,
        format.disabled,
        expected === 0 && format.value !== "digital",
      );
    }

    // 9. Clear restores the catalogue and the first batch.
    await clearAll(page);
    ui = await readUi(page);
    expectEqual("clear total", ui.count, String(total));
    expectEqual("clear visible", ui.visible, PAGE_SIZE);
    expectEqual("clear url", ui.url, "");
    expectEqual("clear chips", ui.chips.length, 0);

    // 10. URL restore, including a value that does not exist.
    await page.goto(
      `${origin}/catalogue/?age=2-5&age=6-8&subject=mathematics&sort=price-desc&age=99`,
      { waitUntil: "networkidle" },
    );
    selection = { age: ["2-5", "6-8"], subject: ["mathematics"] };
    ui = await readUi(page);
    expectEqual("restore selected", ui.selected.sort().join(","), [
      "age:2-5",
      "age:6-8",
      "subject:mathematics",
    ].join(","));
    expectEqual("restore total", ui.count, String(countMatching(items, selection)));
    expectEqual("restore sort", ui.sort, "price-desc");
    expectTrue("restore drops unknown value", !ui.url.includes("age=99"), ui.url);

    // 11. Sorting. Read the shown cards back in DOM order.
    const readShown = (key: string) =>
      page.evaluate((dataKey) =>
        [...document.querySelectorAll<HTMLElement>("[data-catalogue-item]")]
          .filter((element) => !element.hidden)
          .slice(0, 10)
          .map((element) => element.dataset[dataKey] ?? ""),
        key,
      );

    await clearAll(page);
    const selectSort = async (value: string) => {
      await page.selectOption("[data-catalogue-sort]", value);
      await page.waitForTimeout(20);
      const url = (await readUi(page)).url;
      if (value === "curriculum") {
        expectTrue(`sort url ${value}`, !url.includes("sort="), url);
      } else {
        expectTrue(`sort url ${value}`, url.includes(`sort=${value}`), url);
      }
    };

    const ascending = (values: number[]) => values.every((value, index) => index === 0 || values[index - 1] <= value);

    await selectSort("price-asc");
    const priceAsc = (await readShown("priceSort")).map(Number);
    expectTrue("price ascending", ascending(priceAsc), JSON.stringify(priceAsc));

    await selectSort("price-desc");
    const priceDesc = (await readShown("priceSort")).map(Number);
    expectTrue(
      "price descending",
      priceDesc.every((value, index) => index === 0 || priceDesc[index - 1] >= value),
      JSON.stringify(priceDesc),
    );

    await selectSort("newest");
    const newest = await readShown("date");
    expectTrue(
      "newest first",
      newest.every((value, index) => index === 0 || newest[index - 1] >= value),
      JSON.stringify(newest),
    );

    await selectSort("curriculum");
    const levels = (await readShown("levelSort")).map(Number);
    expectTrue("curriculum order", ascending(levels), JSON.stringify(levels));

    // 12. Keyboard: Space toggles and focus stays on the checkbox.
    await clearAll(page);
    const target = 'input[data-group="age"][data-value="2-5"]';
    await page.focus(target);
    await page.keyboard.press("Space");
    const keyboard = await page.evaluate((selector) => {
      const input = document.querySelector<HTMLInputElement>(selector);
      return {
        checked: input?.checked ?? false,
        focused: document.activeElement === input,
        count: document.querySelector("[data-catalogue-count]")?.textContent?.trim() ?? "",
      };
    }, target);
    expectTrue("keyboard checks", keyboard.checked);
    expectTrue("keyboard keeps focus", keyboard.focused);
    expectEqual(
      "keyboard updates count",
      keyboard.count,
      String(countMatching(items, { age: ["2-5"] })),
    );

    // 13. 360 px: the rail collapses above the grid and nothing overflows.
    await page.setViewportSize({ width: 360, height: 900 });
    await page.waitForTimeout(80);
    await clearAll(page);
    const mobile = await page.evaluate(() => {
      const toggle = document.querySelector<HTMLButtonElement>("[data-catalogue-toggle]");
      return {
        expanded: toggle?.getAttribute("aria-expanded"),
        toggleVisible: toggle ? getComputedStyle(toggle).display !== "none" : false,
        overflow: document.documentElement.scrollWidth > window.innerWidth,
      };
    });
    expectEqual("360 rail collapsed", mobile.expanded, "false");
    expectTrue("360 toggle visible", mobile.toggleVisible);
    expectTrue("360 no overflow", !mobile.overflow);
    return total;
  } finally {
    await context.close();
  }
};

const runNoJs = async (browser: Browser, total: number): Promise<void> => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 1440, height: 1000 },
    colorScheme: "light",
  });
  const page = await context.newPage();
  try {
    await page.goto(`${origin}/catalogue/`, { waitUntil: "networkidle" });
    const state = await page.evaluate(() => ({
      items: document.querySelectorAll("[data-catalogue-item]").length,
      hidden: [...document.querySelectorAll<HTMLElement>("[data-catalogue-item]")].filter(
        (element) => element.hidden,
      ).length,
      count: document.querySelector("[data-catalogue-count]")?.textContent?.trim() ?? "",
      filters: document.querySelector<HTMLElement>(".catalogue-filters")
        ? getComputedStyle(document.querySelector<HTMLElement>(".catalogue-filters")!).display
        : "missing",
      more: document.querySelector<HTMLElement>(".catalogue-more")
        ? getComputedStyle(document.querySelector<HTMLElement>(".catalogue-more")!).display
        : "missing",
      sort: document.querySelector<HTMLElement>(".catalogue-sort")
        ? getComputedStyle(document.querySelector<HTMLElement>(".catalogue-sort")!).display
        : "missing",
      noscript: document.querySelector(".catalogue-noscript") !== null,
    }));
    expectEqual("no-js cards", state.items, total);
    expectEqual("no-js hidden cards", state.hidden, 0);
    expectEqual("no-js count label", state.count, String(total));
    expectEqual("no-js filters", state.filters, "none");
    expectEqual("no-js load-more", state.more, "none");
    expectEqual("no-js sort", state.sort, "none");
    expectTrue("no-js note", state.noscript);
  } finally {
    await context.close();
  }
};

// The desktop nav and the narrow-screen Menu are separate elements: the link
// crawler sees the written-out links, not the panel. On narrow screens the
// Menu is the only route to the catalogue from the header, so its entry is
// opened and asserted here rather than checked by hand.
const runMenu = async (browser: Browser): Promise<void> => {
  const context = await browser.newContext({
    viewport: { width: 768, height: 1000 },
    colorScheme: "dark",
  });
  const page = await context.newPage();
  try {
    await page.goto(`${origin}/catalogue/`, { waitUntil: "networkidle" });
    const toggle = page.locator("[data-menu-toggle]");
    expectTrue("768 menu toggle visible", await toggle.isVisible());
    expectEqual("768 menu starts closed", await toggle.getAttribute("aria-expanded"), "false");
    await toggle.click();

    const menu = await page.evaluate(() => {
      const panel = document.getElementById("site-menu");
      const styles = panel ? getComputedStyle(panel) : null;
      // Scope to the primary nav: the language picker above it also links to
      // this page (as "English", aria-current="true") and would match by href.
      const nav = panel?.querySelector("nav.site-nav");
      const link = [...(nav?.querySelectorAll<HTMLAnchorElement>("a[href]") ?? [])].find(
        (anchor) => new URL(anchor.href).pathname === "/catalogue/",
      );
      const rect = link?.getBoundingClientRect();
      return {
        open: document.querySelector<HTMLElement>("[data-site-header]")?.dataset.menuOpen === "true",
        expanded: document.querySelector("[data-menu-toggle]")?.getAttribute("aria-expanded"),
        shown: styles !== null && styles.display !== "none" && styles.visibility !== "hidden",
        found: Boolean(link),
        label: link?.textContent?.trim() ?? "",
        current: link?.getAttribute("aria-current") ?? "",
        sized: Boolean(rect && rect.width > 0 && rect.height > 0),
      };
    });

    expectTrue("768 menu opens", menu.open);
    expectEqual("768 menu expanded", menu.expanded, "true");
    expectTrue("768 menu is shown", menu.shown);
    expectTrue("768 menu has a catalogue link", menu.found);
    expectEqual("768 catalogue label", menu.label, "Catalogue");
    expectEqual("768 catalogue is current", menu.current, "page");
    expectTrue("768 catalogue link is laid out", menu.sized);

    // Escape closes it again: the panel is not a trap for the next visitor.
    await page.keyboard.press("Escape");
    expectEqual("768 escape closes menu", await toggle.getAttribute("aria-expanded"), "false");
  } finally {
    await context.close();
  }
};

const runScreenshots = async (browser: Browser): Promise<void> => {
  const modes = ["light", "dark"] as const;
  const viewports = [
    { name: "1440", width: 1440, height: 1000 },
    { name: "768", width: 768, height: 1000 },
    { name: "360", width: 360, height: 900 },
  ];

  for (const mode of modes) {
    for (const viewport of viewports) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        colorScheme: mode,
        deviceScaleFactor: 1,
      });
      // The site stores the visitor's mode explicitly; prefers-color-scheme
      // alone does not switch it, so the screenshot has to boot as that mode.
      await context.addInitScript((theme) => {
        try {
          window.localStorage.setItem("theme-mode", theme);
        } catch {
          // Private mode: the default theme is fine.
        }
      }, mode);
      const page = await context.newPage();
      try {
        await page.goto(`${origin}/catalogue/`, { waitUntil: "networkidle" });
        await page.evaluate(() => document.fonts.ready);
        const slug = `${mode}-${viewport.name}`;

        await page.screenshot({
          path: path.join(screenshotRoot, `catalogue-default-${slug}.png`),
        });

        if (viewport.width < 960) {
          await page.evaluate(() =>
            document
              .querySelector<HTMLButtonElement>("[data-catalogue-toggle]")
              ?.click(),
          );
        }
        await page
          .locator(".catalogue-filters")
          .screenshot({ path: path.join(screenshotRoot, `catalogue-rail-${slug}.png`) });

        await page.evaluate(() =>
          document.querySelector(".catalogue-more")?.scrollIntoView({ block: "center" }),
        );
        await page.waitForTimeout(80);
        await page.screenshot({
          path: path.join(screenshotRoot, `catalogue-more-${slug}.png`),
        });

        await clearAll(page);
        await clickOption(page, "age", "2-5");
        await clickOption(page, "subject", "mathematics");
        await clickOption(page, "charm", "board-game");
        await page.evaluate(() =>
          document.querySelector("#catalogue-results")?.scrollIntoView({ block: "start" }),
        );
        await page.waitForTimeout(80);
        await page.screenshot({
          path: path.join(screenshotRoot, `catalogue-filtered-${slug}.png`),
        });

        await clearAll(page);
        await clickOption(page, "age", "12-plus");
        await page.evaluate(() => {
          const language = document.querySelector<HTMLInputElement>(
            'input[data-group="subject"][data-value="language"]',
          );
          if (language) {
            language.checked = true;
            language.dispatchEvent(new Event("change", { bubbles: true }));
          }
        });
        await page.evaluate(() =>
          document.querySelector("#catalogue-results")?.scrollIntoView({ block: "start" }),
        );
        await page.waitForTimeout(80);
        await page.screenshot({
          path: path.join(screenshotRoot, `catalogue-empty-${slug}.png`),
        });
      } finally {
        await context.close();
      }
    }
  }
};

const run = async () => {
  mkdirSync(screenshotRoot, { recursive: true });
  const browser = await chromium.launch();
  let total = 0;
  try {
    total = await runFunctional(browser);
    await runNoJs(browser, total);
    await runMenu(browser);
    await runScreenshots(browser);
  } finally {
    await browser.close();
    server.stop(true);
  }
  return total;
};

const weight = await measureHtml();
expectTrue(
  "catalogue html weight",
  weight !== null && weight.gzip <= WEIGHT_BUDGET,
  weight === null
    ? "catalogue/index.html is missing"
    : `${kb(weight.gzip)} gzip of a ${kb(WEIGHT_BUDGET)} budget`,
);

const total = await run();

console.log(`Catalogue audit — ${siteRoot}`);
console.log(
  `  html: ${weight ? `${weight.raw.toLocaleString("en-GB")} B raw / ${kb(weight.gzip)} gzip` : "missing"} (budget ${kb(WEIGHT_BUDGET)})`,
);
console.log(`  products: ${total}; checks: ${checks}`);
console.log(`  screenshots: ${screenshotRoot}/catalogue-*.png`);
if (issues.length > 0) {
  console.log("");
  console.log("FAIL");
  for (const issue of issues) console.log(`  ${issue}`);
  process.exit(1);
}
console.log("PASS — filters, counts, URL, sort, keyboard, the narrow-screen Menu, no-JS and incremental loading agree with the DOM.");

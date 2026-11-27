// Visual and geometry audit with Playwright. Bun only, no browser-server setup.
//
//   bun scripts/visual-audit.ts _gen/stylecheck
//
// The script serves the built site on a random loopback port, opens the real
// pages in Chromium at 1440 / 768 / 360, and checks the things a build cannot:
// footer icon/text alignment, one link recipe, visible icons, card geometry,
// image loading and horizontal overflow. It also writes viewport screenshots
// to _gen/visual/ for a human to compare after a style change.
//
// It is deliberately a geometry audit, not a pixel-diff service. A pixel
// baseline needs an approved baseline directory and a review workflow; this
// catches the structural drift that caused the footer and card regressions.
//
// Exit status: 0 when every check passes, 1 when one fails.

import { chromium, type Browser, type Page } from "playwright";
import { mkdirSync } from "node:fs";
import path from "node:path";

const siteRoot = process.argv[2] ?? "_gen/stylecheck";
const screenshotRoot = "_gen/visual";
const baseUrl = "http://127.0.0.1";
const tolerance = 1.5;

type Viewport = { name: string; width: number; height: number };
type Issue = { page: string; viewport: string; check: string; detail: string };

const viewports: Viewport[] = [
  { name: "1440", width: 1440, height: 1000 },
  { name: "768", width: 768, height: 1000 },
  { name: "360", width: 360, height: 900 },
];

const pages = [
  { path: "/", name: "home" },
  { path: "/teachers/", name: "teachers" },
  { path: "/charm/activity-aid/", name: "charm" },
  { path: "/info/library/", name: "library" },
  { path: "/nl/", name: "dutch-home" },
  { path: "/explorers/music/dawn/", name: "product" },
];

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
    const notFound = Bun.file(path.join(siteRoot, "404.html"));
    if (await notFound.exists()) return new Response(notFound, { status: 404 });
    return new Response("Not found", { status: 404 });
  },
});

const origin = `${baseUrl}:${server.port}`;
const issues: Issue[] = [];
let checks = 0;

const record = (issue: Issue) => issues.push(issue);
const near = (a: number, b: number) => Math.abs(a - b) <= tolerance;
const round = (value: number) => Math.round(value * 10) / 10;

const openPage = async (browser: Browser, colorScheme: "light" | "dark", url: string, viewport: Viewport): Promise<Page> => {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    colorScheme,
    deviceScaleFactor: 1,
  });
  // The site stores the reader's choice; it does not follow the OS preference.
  // Without this seed the "light" pass would still load the default dark theme.
  await context.addInitScript((mode) => {
    try {
      window.localStorage.setItem("theme-mode", mode);
    } catch (error) {
      // A document without storage still renders its default theme.
    }
  }, colorScheme);
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  return page;
};

const checkOverflow = async (page: Page, pageName: string, viewport: string) => {
  checks += 1;
  // The root sets overflow-x: clip so decorative SVG ink can extend past the
  // viewport without producing a scrollbar. Programmatic scrollTo can still
  // report a position under clip, so test a real horizontal wheel gesture, the
  // thing a reader can actually do.
  await page.mouse.wheel(120, 0);
  await page.waitForTimeout(80);
  const result = await page.evaluate(() => {
    const width = window.innerWidth;
    const scrollWidth = document.documentElement.scrollWidth;
    const scrolledX = window.scrollX;
    window.scrollTo(0, 0);
    return { width, scrollWidth, scrolledX };
  });
  if (result.scrolledX > 0) {
    record({ page: pageName, viewport, check: "horizontal scroll", detail: `page scrolled to x=${result.scrolledX} (scrollWidth ${result.scrollWidth}, viewport ${result.width})` });
  }
};

// A page has one vertical scrollbar, the document's. Anything inside main that
// sets overflow-y: auto/scroll and is actually overflowing creates a second,
// nested one. Run on every audited page so a new panel or table cannot ship
// with its own scrollbar.
const checkNestedScroll = async (page: Page, pageName: string, viewport: string) => {
  checks += 1;
  const result = await page.evaluate(() => {
    const main = document.querySelector<HTMLElement>("main");
    if (!main) return { missing: true, scrollers: [] as { tag: string; cls: string; overflowY: string; scrollHeight: number; clientHeight: number }[] };
    const candidates = [main, ...main.querySelectorAll<HTMLElement>("*")];
    const scrollers = candidates.flatMap((element) => {
      const style = getComputedStyle(element);
      if (style.overflowY !== "auto" && style.overflowY !== "scroll") return [];
      if (element.scrollHeight - element.clientHeight <= 1) return [];
      return [{
        tag: element.tagName.toLowerCase(),
        cls: typeof element.className === "string" ? element.className : "",
        overflowY: style.overflowY,
        scrollHeight: element.scrollHeight,
        clientHeight: element.clientHeight,
      }];
    });
    return { missing: false, scrollers };
  });

  if (result.missing) {
    record({ page: pageName, viewport, check: "main landmark", detail: "no <main> on the page" });
    return;
  }
  for (const scroller of result.scrollers) {
    record({
      page: pageName,
      viewport,
      check: "nested vertical scroll",
      detail: `${scroller.tag}.${scroller.cls || "(none)"} ${scroller.overflowY} ${scroller.scrollHeight}/${scroller.clientHeight}`,
    });
  }
};

// Icons are black sprites. Light mode must show them unfiltered and dark mode
// must invert them, except on the summary band, which stays a light pastel in
// both modes. A new icon on a light surface therefore cannot silently arrive
// white in light mode.
const checkIconMode = async (page: Page, pageName: string, viewport: string) => {
  checks += 1;
  const wrong = await page.evaluate(() => {
    const light = document.documentElement.classList.contains("light-mode");
    return [...document.querySelectorAll<HTMLElement>(".icon, .icon-big")].flatMap((icon) => {
      const filter = getComputedStyle(icon).filter;
      const pinned = icon.closest(".product-summary-band") !== null;
      // The Miscellaneous fallback is a text glyph that follows currentColor.
      const textFallback = icon.classList.contains("subject-icon-miscellaneous");
      const expected = light || pinned || textFallback ? "none" : "invert(1)";
      if (filter === expected) return [];
      return [{ cls: typeof icon.className === "string" ? icon.className : "", filter, expected }];
    });
  });
  for (const icon of wrong) {
    record({ page: pageName, viewport, check: "icon colour mode", detail: `.${icon.cls} is ${icon.filter}, expected ${icon.expected}` });
  }
};

// Every compact product card (related shelf, curriculum alternatives and the
// date-driven promo) uses one full-bleed image strip and one row height. Their
// source images have different aspect ratios, so only the rendered geometry can
// prove the cards still match.
const checkSmallCards = async (page: Page, pageName: string, viewport: string) => {
  checks += 1;
  const groups = await page.evaluate(() => {
    return [...document.querySelectorAll<HTMLElement>(".product-list-small")].map((list) => ({
      name: list.className,
      cards: [...list.querySelectorAll<HTMLElement>(":scope > li")].flatMap((item) => {
        const card = item.firstElementChild as HTMLElement | null;
        if (!card) return [];
        const media = card.querySelector<HTMLElement>(".product-summary-small-media");
        const image = card.querySelector<HTMLImageElement>("img");
        const cardRect = card.getBoundingClientRect();
        const mediaRect = media?.getBoundingClientRect();
        return [{
          height: cardRect.height,
          innerHeight: card.clientHeight,
          mediaHeight: mediaRect?.height ?? 0,
          mediaLeft: mediaRect?.left ?? 0,
          cardLeft: cardRect.left,
          fit: image ? getComputedStyle(image).objectFit : "missing",
        }];
      }),
    }));
  });

  for (const group of groups) {
    if (group.cards.length === 0) continue;
    const heights = group.cards.map((card) => round(card.height));
    if (heights.length > 1 && Math.max(...heights) - Math.min(...heights) > tolerance) {
      record({ page: pageName, viewport, check: "small card heights", detail: `${group.name}: ${heights.join(", ")}` });
    }
    for (const card of group.cards) {
      if (card.fit !== "cover") {
        record({ page: pageName, viewport, check: "small card image fit", detail: `${card.fit} on ${group.name}` });
      }
      if (Math.abs(card.mediaHeight - card.innerHeight) > tolerance) {
        record({ page: pageName, viewport, check: "small card image height", detail: `${round(card.mediaHeight)}px media in ${round(card.innerHeight)}px card on ${group.name}` });
      }
      if (card.mediaLeft > card.cardLeft + tolerance * 2) {
        record({ page: pageName, viewport, check: "small card image edge", detail: `${round(card.mediaLeft - card.cardLeft)}px inset on ${group.name}` });
      }
    }
  }
};

const checkFooter = async (page: Page, pageName: string, viewport: string, viewportWidth: number, expectIcons: boolean) => {
  const result = await page.evaluate(() => {
    const sitemap = document.querySelector<HTMLElement>(".footer-sitemap");
    if (!sitemap) return null;
    const groups = [...sitemap.children].filter((child): child is HTMLElement => child instanceof HTMLElement);
    const data = groups.map((group) => {
      const heading = group.querySelector<HTMLElement>(".footer-heading");
      const links = [...group.querySelectorAll<HTMLElement>(".footer-link")];
      const first = links[0];
      if (!heading || !first) return null;
      const icon = first.querySelector<HTMLElement>(".icon");
      const range = document.createRange();
      range.selectNodeContents(first);
      const textRect = range.getBoundingClientRect();
      const firstRect = first.getBoundingClientRect();
      const second = links[1]?.getBoundingClientRect();
      const headingX = heading.getBoundingClientRect().x;
      return {
        heading: heading.textContent?.trim() ?? "",
        headingX,
        iconX: icon ? icon.getBoundingClientRect().x : null,
        iconDisplay: icon ? getComputedStyle(icon).display : "missing",
        iconWidth: icon ? icon.getBoundingClientRect().width : 0,
        textOffset: textRect.x - headingX,
        font: getComputedStyle(first).fontFamily,
        firstY: firstRect.y,
        pitch: second ? second.y - firstRect.y : null,
        linkCount: links.length,
      };
    }).filter((item): item is NonNullable<typeof item> => item !== null);

    const quick = document.querySelector<HTMLElement>(".footer-quick-grid");
    const quickGroups = quick ? [...quick.children].filter((child): child is HTMLElement => child instanceof HTMLElement).map((group) => {
      const heading = group.querySelector<HTMLElement>(".footer-heading");
      const links = [...group.querySelectorAll<HTMLElement>(".footer-link")];
      const icon = links[0]?.querySelector<HTMLElement>(".icon");
      return {
        links: links.length,
        icons: links.filter((link) => link.querySelector<HTMLElement>(".icon") !== null).length,
        headingX: heading?.getBoundingClientRect().x ?? null,
        firstIconX: icon?.getBoundingClientRect().x ?? null,
      };
    }) : [];

    return {
      groups: data,
      favorites: document.querySelectorAll(".footer-favorites-list .footer-link").length,
      quickGroups,
    };
  });

  if (!result) return;
  checks += 1;
  if (result.groups.length !== 4) {
    record({ page: pageName, viewport, check: "footer groups", detail: `expected 4, found ${result.groups.length}` });
  }
  if (result.favorites < 8) {
    record({ page: pageName, viewport, check: "A Wizard's Favorites", detail: `expected >= 8 rendered links, found ${result.favorites}` });
  }
  if (result.quickGroups.length !== 4 || result.quickGroups.some((group) => group.links === 0)) {
    record({ page: pageName, viewport, check: "quick links", detail: `groups with links: ${JSON.stringify(result.quickGroups)}` });
  }
  if (result.quickGroups.some((group) => group.icons !== group.links)) {
    record({ page: pageName, viewport, check: "quick-link icons", detail: JSON.stringify(result.quickGroups) });
  }

  const fonts = new Set(result.groups.map((group) => group.font));
  const pitches = result.groups.map((group) => group.pitch).filter((value): value is number => value !== null);
  const offsets = result.groups.map((group) => group.textOffset);

  if (fonts.size > 1) {
    record({ page: pageName, viewport, check: "footer link font", detail: [...fonts].join(" | ") });
  }
  if (pitches.length > 1 && new Set(pitches.map(round)).size > 1) {
    record({ page: pageName, viewport, check: "footer row pitch", detail: JSON.stringify(pitches.map(round)) });
  }
  if (offsets.length > 1 && new Set(offsets.map(round)).size > 1) {
    record({ page: pageName, viewport, check: "footer text offset", detail: JSON.stringify(result.groups.map((group) => [group.heading, round(group.textOffset)])) });
  }
  if (viewportWidth >= 960 && result.groups.some((group) => !near(group.firstY, result.groups[0].firstY))) {
    record({ page: pageName, viewport, check: "footer first row", detail: JSON.stringify(result.groups.map((group) => [group.heading, round(group.firstY)])) });
  }
  if (expectIcons) {
    for (const group of result.groups) {
      if (group.iconDisplay === "missing" || group.iconWidth < 2) {
        record({ page: pageName, viewport, check: "footer icon missing", detail: `${group.heading}: ${group.iconDisplay}, ${group.iconWidth}px` });
      }
      if (group.iconX !== null && !near(group.iconX, group.headingX)) {
        record({ page: pageName, viewport, check: "footer icon left edge", detail: `${group.heading}: heading ${round(group.headingX)}, icon ${round(group.iconX)}` });
      }
    }
    for (const group of result.quickGroups) {
      if (group.firstIconX === null || group.headingX === null || !near(group.firstIconX, group.headingX)) {
        record({ page: pageName, viewport, check: "quick-link icon left edge", detail: `${group.headingX} / ${group.firstIconX}` });
      }
    }
  }
};

const checkCards = async (page: Page, pageName: string, viewport: string) => {
  const cards = await page.evaluate(() => {
    return [...document.querySelectorAll<HTMLElement>(".product-summary")].map((card) => {
      const media = card.querySelector<HTMLElement>(".product-summary-media");
      const body = card.querySelector<HTMLElement>(".product-summary-body");
      const image = card.querySelector<HTMLImageElement>(".product-summary-image");
      if (!media || !body || !image) return null;
      const cardRect = card.getBoundingClientRect();
      const mediaRect = media.getBoundingClientRect();
      return {
        horizontal: card.classList.contains("product-summary--horizontal"),
        cardWidth: cardRect.width,
        innerWidth: card.clientWidth,
        cardHeight: cardRect.height,
        mediaWidth: mediaRect.width,
        mediaHeight: mediaRect.height,
        bodyWidth: body.getBoundingClientRect().width,
        fit: getComputedStyle(image).objectFit,
        natural: image.naturalWidth,
        grid: getComputedStyle(card).gridTemplateColumns,
      };
    }).filter((item): item is NonNullable<typeof item> => item !== null);
  });

  const horizontal = cards.filter((card) => card.horizontal);
  const vertical = cards.filter((card) => !card.horizontal);
  checks += 1;

  if (cards.length > 0 && horizontal.length === 0) {
    record({ page: pageName, viewport, check: "card variants", detail: "no horizontal card on this listing" });
  }

  // The horizontal card's split now follows its own track (32rem), not the
  // viewport, and a two-track card fills both tracks instead of a fixed 50rem.
  // Compare it with the vertical cards on the same page so the check follows
  // the fluid grid instead of a remembered pixel width.
  const splitThreshold = 512;
  for (const card of horizontal) {
    if (card.cardWidth >= splitThreshold) {
      const ratio = card.mediaWidth / card.innerWidth;
      if (ratio < 0.44 || ratio > 0.56) {
        record({ page: pageName, viewport, check: "horizontal card split", detail: `media ${round(ratio * 100)}% of card` });
      }
      // The card may share a row with a taller vertical card in the fluid
      // grid. This is only a runaway guard, not a target height.
      if (card.cardHeight > 1200) {
        record({ page: pageName, viewport, check: "horizontal card stretch", detail: `${round(card.cardHeight)}px tall` });
      }
      if (card.fit !== "contain") {
        record({ page: pageName, viewport, check: "horizontal card image fit", detail: card.fit });
      }
    } else if (!near(card.mediaWidth, card.innerWidth)) {
      record({ page: pageName, viewport, check: "stacked horizontal card", detail: `media ${round(card.mediaWidth)} / card ${round(card.innerWidth)}` });
    }
  }

  const reference = vertical[0]?.cardWidth ?? 0;
  if (reference > 0) {
    for (const card of horizontal) {
      if (card.cardWidth < reference * 1.5) continue;
      const ratio = card.cardWidth / reference;
      if (ratio < 1.85 || ratio > 2.25) {
        record({ page: pageName, viewport, check: "horizontal card span", detail: `${round(card.cardWidth)}px vs ${round(reference)}px vertical (${round(ratio * 100) / 100}x)` });
      }
    }
  }

  for (const card of vertical) {
    if (!near(card.mediaWidth, card.innerWidth)) {
      record({ page: pageName, viewport, check: "vertical card image width", detail: `${round(card.mediaWidth)} / ${round(card.innerWidth)}` });
    }
  }

  checks += 1;
  const broken = await page.evaluate(() => [...document.images]
    .filter((image) => image.complete && image.naturalWidth === 0)
    .map((image) => image.getAttribute("src") ?? ""));
  if (broken.length > 0) {
    record({ page: pageName, viewport, check: "images", detail: broken.slice(0, 4).join(", ") });
  }
};

const run = async () => {
  mkdirSync(screenshotRoot, { recursive: true });
  const browser = await chromium.launch();
  try {
    for (const colorScheme of ["light", "dark"] as const) {
      const schemePages = colorScheme === "light" ? pages : pages.filter((page) => page.name === "teachers");
      for (const viewport of viewports) {
        for (const target of schemePages) {
          const page = await openPage(browser, colorScheme, `${origin}${target.path}`, viewport);
          const label = `${colorScheme}-${viewport.name}`;
          try {
            await checkOverflow(page, target.name, label);
            await checkNestedScroll(page, target.name, label);
            await checkIconMode(page, target.name, label);
            await checkSmallCards(page, target.name, label);
            await checkFooter(page, target.name, label, viewport.width, true);
            if (target.name === "home" || target.name === "teachers") {
              await checkCards(page, target.name, label);
            }
            await page.screenshot({
              path: path.join(screenshotRoot, `${target.name}-${label}.png`),
              fullPage: false,
            });
            if (target.name === "home") {
              await page.locator(".site-footer").screenshot({
                path: path.join(screenshotRoot, `footer-${label}.png`),
              });
            }
          } finally {
            await page.context().close();
          }
        }
      }
    }
  } finally {
    await browser.close();
    server.stop(true);
  }
};

await run();

console.log(`Visual audit — ${siteRoot}`);
console.log(`  pages: ${pages.length}; viewports: ${viewports.map((viewport) => viewport.name).join(", ")}; light + dark`);
console.log(`  checks: ${checks}`);
console.log(`  screenshots: ${screenshotRoot}/`);
if (issues.length > 0) {
  console.log("");
  console.log("FAIL");
  for (const issue of issues) {
    console.log(`  ${issue.page} @ ${issue.viewport} — ${issue.check}: ${issue.detail}`);
  }
  process.exit(1);
}
console.log("PASS — no overflow or nested scrollbar, footer rows aligned, icons visible, card geometry within bounds.");

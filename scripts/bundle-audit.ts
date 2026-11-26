// Bundle page audit with Playwright. Bun only, no browser-server setup.
//
//   cd website
//   hugo --buildDrafts --gc --minify --destination ../_gen/bundle-audit
//   cd ..
//   bun scripts/bundle-audit.ts _gen/bundle-audit
//
// or simply `bun run audit:bundle`, which runs that build first.
//
// Bundle pages are drafts, so this audit needs the draft build. It serves the
// built site on a loopback port and checks the two things that a normal build
// cannot: every buy button inside a bundle card still carries
// `data-commerce-images` (the gallery/variant path needs it), and Add Bundle
// adds exactly the button selected in each card's variant dropdown rather than
// every variant in the card.
//
// The fixture is permanent: website/content/magimerchants/test-bundle/ has a
// two-variant item and a single-variant item, both drafts. Do not replace it
// with an ad-hoc page when touching bundle code.
//
// Exit status: 0 when every check passes, 1 when one fails.

import { chromium, type Browser, type BrowserContext, type Page } from "playwright";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const siteRoot = process.argv[2] ?? "_gen/bundle-audit";
const baseUrl = "http://127.0.0.1";

type BundleCard = {
  index: number;
  dropdownValue: string;
  options: string[];
  buttons: { id: string; images: string[]; hidden: boolean }[];
  selectedId: string;
  selectedImages: string[];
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

const expectTrue = (label: string, value: boolean, detail = "") => {
  checks += 1;
  if (!value) issues.push(`${label}${detail ? `: ${detail}` : ""}`);
};

const expectEqual = (label: string, actual: unknown, expected: unknown) => {
  checks += 1;
  if (actual !== expected) {
    issues.push(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
};

const walk = (dir: string): string[] => {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) files.push(...walk(full));
    else if (entry === "index.html") files.push(full);
  }
  return files;
};

const findBundlePages = (): string[] => {
  const pages: string[] = [];
  for (const file of walk(siteRoot)) {
    const html = readFileSync(file, "utf8");
    if (!html.includes("data-commerce-bundle-add")) continue;
    const relative = path.dirname(path.relative(siteRoot, file)).replace(/\\/g, "/");
    pages.push(relative === "." ? "/" : `/${relative}/`);
  }
  return pages.sort();
};

const readCards = (page: Page): Promise<BundleCard[]> =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("[data-bundle-product]")].map((card, index) => {
      const buttons = [...card.querySelectorAll<HTMLButtonElement>("[data-commerce-buy]")];
      const dropdown = card.querySelector<HTMLSelectElement>(".product-variant-dropdown");
      const selected = dropdown
        ? buttons.find((button) => button.dataset.commerceId === dropdown.value)
        : buttons[0];
      const imagesOf = (button: HTMLButtonElement | undefined): string[] =>
        (button?.dataset.commerceImages ?? "").split("|").filter(Boolean);
      return {
        index,
        dropdownValue: dropdown?.value ?? "",
        options: dropdown ? [...dropdown.options].map((option) => option.value) : [],
        buttons: buttons.map((button) => ({
          id: button.dataset.commerceId ?? "",
          images: imagesOf(button),
          hidden: button.hidden,
        })),
        selectedId: selected?.dataset.commerceId ?? "",
        selectedImages: imagesOf(selected),
      };
    }),
  );

// Install the provider stub before any page script runs, and block the real
// client so it cannot replace the stub after load.
const stubCommerce = async (context: BrowserContext): Promise<void> => {
  await context.addInitScript(() => {
    const state = { added: [] as { id: string }[] };
    (window as unknown as { __bundleAuditAdded: typeof state.added }).__bundleAuditAdded =
      state.added;
    Object.defineProperty(window, "Snipcart", {
      configurable: true,
      writable: true,
      value: {
        store: { getState: () => ({ cart: { items: { items: [] } } }) },
        api: {
          cart: {
            items: {
              add: (...items: { id: string }[]) => {
                state.added.push(...items);
                return Promise.resolve();
              },
              remove: () => Promise.resolve(),
            },
          },
        },
      },
    });
  });
};

const auditPage = async (browser: Browser, url: string): Promise<boolean> => {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    colorScheme: "dark",
  });
  await pageRoute(context);
  await stubCommerce(context);
  const page = await context.newPage();
  let exercisedVariant = false;
  try {
    await page.goto(`${origin}${url}`, { waitUntil: "networkidle" });
    // The bundle script is deferred; give the static cards a moment before
    // reading them, so a slow first paint cannot look like a missing bundle.
    await page.waitForSelector("[data-bundle-product]", { timeout: 5000 }).catch(() => undefined);
    const cards = await readCards(page);
    const loaded = await page.evaluate(() => ({
      url: window.location.href,
      title: document.title,
      text: document.body.textContent?.trim().slice(0, 120) ?? "",
    }));
    expectTrue(
      `${url} has bundle cards`,
      cards.length >= 2,
      `found ${cards.length} at ${loaded.url} (${loaded.title}) "${loaded.text}"`,
    );
    if (cards.length === 0) return false;

    for (const card of cards) {
      expectTrue(
        `${url} card ${card.index + 1} has a buy button`,
        card.buttons.length > 0,
        "no [data-commerce-buy]",
      );
      for (const button of card.buttons) {
        expectTrue(
          `${url} card ${card.index + 1} button ${button.id} keeps data-commerce-images`,
          button.images.length > 0,
          "attribute missing or empty",
        );
      }
      expectTrue(
        `${url} card ${card.index + 1} resolves a selected button`,
        card.selectedId.length > 0,
        `dropdown=${card.dropdownValue || "(none)"}`,
      );
      expectTrue(
        `${url} card ${card.index + 1} selected button keeps images`,
        card.selectedImages.length > 0,
        card.selectedId,
      );
    }

    // Pick a real second variant, so the check cannot pass by adding the
    // default button that every code path would reach anyway.
    const variantCard = cards.find((card) => card.options.length > 1);
    if (variantCard) {
      const previous = variantCard.dropdownValue;
      const chosen = variantCard.options.find((value) => value !== previous) ?? "";
      expectTrue(`${url} has a second variant to choose`, chosen.length > 0);

      if (chosen) {
        await page.evaluate(
          ({ index, value }) => {
            const card = document.querySelectorAll<HTMLElement>("[data-bundle-product]")[index];
            const dropdown = card.querySelector<HTMLSelectElement>(".product-variant-dropdown");
            if (!dropdown) return;
            dropdown.value = value;
            dropdown.dispatchEvent(new Event("change", { bubbles: true }));
          },
          { index: variantCard.index, value: chosen },
        );
        await page.waitForTimeout(50);

        const after = await readCards(page);
        expectEqual(`${url} dropdown selects the chosen variant`, after[variantCard.index].dropdownValue, chosen);
        expectEqual(`${url} chosen variant is the selected button`, after[variantCard.index].selectedId, chosen);
        expectTrue(
          `${url} only the chosen variant button is visible`,
          after[variantCard.index].buttons.filter((button) => !button.hidden).length === 1,
          JSON.stringify(after[variantCard.index].buttons),
        );

        const expected = after.map((card) => card.selectedId);
        await page.click("[data-commerce-bundle-add]");
        try {
          await page.waitForFunction(
            (count) =>
              ((window as unknown as { __bundleAuditAdded?: unknown[] }).__bundleAuditAdded
                ?.length ?? 0) >= count,
            expected.length,
            { timeout: 5000 },
          );
        } catch {
          issues.push(`${url} Add Bundle did not finish within 5s`);
          checks += 1;
        }

        const added = await page.evaluate(
          () =>
            (
              window as unknown as { __bundleAuditAdded?: { id: string }[] }
            ).__bundleAuditAdded?.map((item) => item.id) ?? [],
        );
        expectEqual(`${url} Add Bundle adds one item per card`, added.length, expected.length);
        expectEqual(`${url} Add Bundle adds the selected variants`, added.join(","), expected.join(","));
        expectTrue(`${url} chosen variant reached the cart`, added.includes(chosen));
        expectTrue(
          `${url} the other variant stayed out of the cart`,
          previous === chosen || !added.includes(previous),
          `previous=${previous} added=${added.join(",")}`,
        );
        exercisedVariant = true;
      }
    }
  } finally {
    await context.close();
  }
  return exercisedVariant;
};

const pageRoute = async (context: BrowserContext): Promise<void> => {
  await context.route("**/*snipcart*", (route) => route.abort());
};

const run = async (): Promise<void> => {
  if (!(await Bun.file(path.join(siteRoot, "index.html")).exists())) {
    console.log(`Bundle audit — no built site at ${siteRoot}.`);
    console.log("  Build the draft site first (hugo --buildDrafts).");
    process.exit(1);
  }

  const pages = findBundlePages();
  expectTrue("bundle pages in the draft build", pages.length > 0, "none has data-commerce-bundle-add");

  let exercisedVariant = false;
  const browser = await chromium.launch();
  try {
    for (const url of pages) {
      const exercised = await auditPage(browser, url);
      exercisedVariant = exercisedVariant || exercised;
    }
  } finally {
    await browser.close();
    server.stop(true);
  }

  expectTrue("a bundle page exercised a variant choice", exercisedVariant);

  console.log(`Bundle audit — ${siteRoot}`);
  console.log(`  bundle pages: ${pages.length}${pages.length > 0 ? ` (${pages.join(", ")})` : ""}`);
  console.log(`  checks: ${checks}`);
  if (issues.length > 0) {
    console.log("");
    console.log("FAIL");
    for (const issue of issues) console.log(`  ${issue}`);
    process.exit(1);
  }
  console.log(
    "PASS — every bundle card keeps data-commerce-images, and Add Bundle adds only the selected variant.",
  );
};

await run();

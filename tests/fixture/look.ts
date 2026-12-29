import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import { chromium } from "playwright";

const WEBSITE = join(import.meta.dir, "..", "..", "website");
const HUGO_TIMEOUT = 240_000;

export const PAGES = [
  "_index.md",
  "_index.nl.md",
  "quizmasters/_index.md",
  "quizmasters/level-1/language/quiz-of-sound",
  "quizmasters/level-1/language/quiz-of-rhyme",
  "quizmasters/level-1/language/quiz-of-phonemes",
  "puzzlepages/_index.md",
  "puzzlepages/level-1/maths/parking-problems",
  "puzzlepages/level-1/language/phoneme-home",
  "info/help",
  "info/faq",
];

export const SHOTS = [
  { name: "home", path: "/" },
  { name: "shelf", path: "/quizmasters/" },
  { name: "short", path: "/puzzlepages/level-1/maths/parking-problems/" },
  { name: "long", path: "/puzzlepages/level-1/language/phoneme-home/" },
];

export const FREE = ["quizmasters/level-1/language/quiz-of-alliteration"];

export const WIDTHS = [360, 1440];

export const buildFixture = (extra: string[] = []) => {
  const site = mkdtempSync(join(tmpdir(), "store-look-"));
  const folders = ["assets", "data", "i18n", "layouts", "static", "functions"].filter((name) => existsSync(join(WEBSITE, name)));
  for (const name of [...folders, "hugo.toml"]) cpSync(join(WEBSITE, name), join(site, name), { recursive: true });
  for (const page of [...PAGES, ...extra]) {
    mkdirSync(join(site, "content", page, ".."), { recursive: true });
    cpSync(join(WEBSITE, "content", page), join(site, "content", page), { recursive: true });
  }
  const args = ["hugo", "--source", site, "--themesDir", process.env.LOOK_THEMES ?? join(WEBSITE, "themes"), "-e", "development"];
  const run = Bun.spawnSync(args, { timeout: HUGO_TIMEOUT });
  return {
    ok: run.exitCode === 0,
    out: `${run.stdout}${run.stderr}`,
    public: join(site, "public"),
    remove: () => rmSync(site, { recursive: true, force: true }),
  };
};

export const addresses = (folder: string) =>
  [...new Bun.Glob("**/index.html").scanSync(folder)].map((file) => `/${file.split(sep).join("/").replace(/index\.html$/, "")}`).sort();

export const serve = (folder: string) =>
  Bun.serve({
    port: 0,
    async fetch(request) {
      const path = decodeURIComponent(new URL(request.url).pathname);
      const file = Bun.file(join(folder, path.endsWith("/") ? `${path}index.html` : path));
      return (await file.exists()) ? new Response(file) : new Response("missing", { status: 404 });
    },
  });

const shoot = async (out: string, suffix: string) => {
  const site = buildFixture(FREE);
  if (!site.ok) throw new Error(site.out);
  const server = serve(site.public);
  const browser = await chromium.launch();
  try {
    for (const width of WIDTHS) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce", colorScheme: "dark" });
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      for (const { name, path } of SHOTS.filter((shot) => !process.env.LOOK_ONLY || shot.name === process.env.LOOK_ONLY)) {
        await page.goto(`http://localhost:${server.port}${path}`, { waitUntil: "load" });
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 700) {
            window.scrollTo(0, y);
            await new Promise((done) => setTimeout(done, 40));
          }
          window.scrollTo(0, 0);
        });
        await page.waitForTimeout(400);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        await page.screenshot({ path: join(out, `store-${name}-${width}-${suffix}.jpg`), fullPage: true, type: "jpeg", quality: 70 });
        console.log(`${name} ${width}: overflow ${wide}px, errors ${problems.splice(0).join(" | ") || "none"}`);
      }
      await page.close();
    }
  } finally {
    await browser.close();
    server.stop(true);
    site.remove();
  }
};

if (import.meta.main) {
  const [out, suffix] = process.argv.slice(2);
  if (!out || !suffix) throw new Error("usage: bun tests/fixture/look.ts <folder> <suffix>");
  if (!existsSync(resolve(out))) mkdirSync(resolve(out), { recursive: true });
  await shoot(resolve(out), suffix);
}

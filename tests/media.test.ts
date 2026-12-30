import { afterAll, describe, expect, test } from "bun:test";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { crc32, deflateSync } from "node:zlib";

const WEBSITE = join(import.meta.dir, "..", "website");
const CONTENT = join(WEBSITE, "content");
const PRODUCTS = join(import.meta.dir, "../../../ecosystem/catalogue/data/products.json");
const STORE = "https://store.thewaywardmelody.com/";
const HUGO_TIMEOUT = 120_000;

const site = mkdtempSync(join(tmpdir(), "store-media-"));
afterAll(() => rmSync(site, { recursive: true, force: true }));

const put = (path: string, content: string | Uint8Array) => {
  mkdirSync(dirname(join(site, path)), { recursive: true });
  writeFileSync(join(site, path), content);
};

const chunk = (type: string, data: Buffer) => {
  const body = Buffer.concat([Buffer.from(type), data]);
  const frame = Buffer.alloc(8);
  frame.writeUInt32BE(data.length, 0);
  frame.writeUInt32BE(crc32(body), 4);
  return Buffer.concat([frame.subarray(0, 4), body, frame.subarray(4)]);
};

const png = (width: number, height: number) => {
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head.set([8, 0], 8);
  const pixels = deflateSync(Buffer.alloc((width + 1) * height));
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([signature, chunk("IHDR", head), chunk("IDAT", pixels), chunk("IEND", Buffer.alloc(0))]);
};

const webpWidth = (path: string) => {
  const file = readFileSync(join(site, "public", path));
  const form = file.toString("ascii", 12, 16);
  if (form === "VP8 ") return file.readUInt16LE(26) & 0x3fff;
  if (form === "VP8L") return (file.readUInt16LE(21) & 0x3fff) + 1;
  return file.readUIntLE(24, 3) + 1;
};

const page = (id: string, image: string, extra = "") =>
  `---\ntype: "product"\ntitle: "${id}"\nid: "${id}"\nprice: 0\nlanguage: "en"\nimage: ${image}\n${extra}ai: []\n---\n\nText.\n`;

const build = () => {
  for (const folder of ["assets", "data", "i18n", "layouts"]) cpSync(join(WEBSITE, folder), join(site, folder), { recursive: true });
  cpSync(join(WEBSITE, "hugo.toml"), join(site, "hugo.toml"));
  for (const file of ["info/faq/index.md", "info/faq/index.nl.md"]) put(`content/${file}`, readFileSync(join(CONTENT, file), "utf8"));
  for (const suffix of ["md", "nl.md"]) put(`content/shop/big/index.${suffix}`, page("big-one", "[clip.webm, gone.png, wide.png, other.png]"));
  put("content/shop/big/wide.png", png(1000, 500));
  put("content/shop/big/other.png", png(50, 50));
  put("content/shop/big/clip.webm", "not a picture");
  put("content/shop/small/index.md", page("small-one", "narrow.png"));
  put("content/shop/small/narrow.png", png(200, 100));
  put("content/shop/draft/index.md", page("hidden", "wide.png", "draft: true\n"));
  put("content/shop/draft/wide.png", png(1000, 500));
  const args = ["hugo", "--source", site, "--themesDir", join(WEBSITE, "themes"), "-e", "development"];
  const run = Bun.spawnSync(args, { timeout: HUGO_TIMEOUT });
  return { ok: run.exitCode === 0, out: `${run.stdout}${run.stderr}` };
};

describe("product pictures at fixed addresses", () => {
  const run = build();

  test("the fixture builds", () => {
    expect(run.out).not.toContain("ERROR");
    expect(run.ok).toBe(true);
  });

  test("the first picture of the list is published 800 and 400 wide", () => {
    expect(webpWidth("media/big-one/cover.webp")).toBe(800);
    expect(webpWidth("media/big-one/card.webp")).toBe(400);
  });

  test("a narrow picture is not stretched", () => {
    expect(webpWidth("media/small-one/cover.webp")).toBe(200);
    expect(webpWidth("media/small-one/card.webp")).toBe(200);
  });

  test("nothing else is published", () => {
    const themeFolders = ["characters", "factions", "subjects"];
    const published = readdirSync(join(site, "public/media")).filter((name) => !themeFolders.includes(name));
    expect(published.sort()).toEqual(["big-one", "small-one"]);
    expect(existsSync(join(site, "public/nl/media"))).toBe(false);
  });
});

const isImage = (name: string) => /\.(webp|png|jpe?g|gif|avif|jxl)$/i.test(name);

const headOf = (file: string) => {
  const head = readFileSync(join(CONTENT, file), "utf8").match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---/)?.[1];
  return (head ? Bun.YAML.parse(head) : {}) as { type?: string; draft?: boolean; id?: string; image?: unknown; layout?: string };
};

const picturesOf = (file: string, image: unknown) => {
  const files = readdirSync(dirname(join(CONTENT, file)));
  const first = [image].flat().map(String).find((name) => isImage(name) && files.includes(name));
  return first ? [`${dirname(file)}/${first}`] : [];
};

test("every picture address in the catalogue matches exactly one picture in the store", () => {
  const pages = [...new Bun.Glob("**/index*.md").scanSync(CONTENT)]
    .map((file) => ({ file: file.replaceAll("\\", "/"), head: headOf(file) }))
    .filter(({ head }) => head.type === "product" && head.draft !== true);
  const found = Map.groupBy(
    pages.flatMap(({ file, head }) => picturesOf(file, head.image).map((picture) => ({ id: head.id, picture }))),
    ({ id }) => id,
  );
  const products: { id: string; image: string }[] = JSON.parse(readFileSync(PRODUCTS, "utf8"));
  const addresses = products.filter(({ image }) => image.startsWith(`${STORE}media/`));
  const wrong = addresses.filter(({ id, image }) => {
    const pictures = new Set((found.get(id) ?? []).map(({ picture }) => picture));
    return image !== `${STORE}media/${id}/card.webp` || pictures.size !== 1;
  });

  expect(addresses.length).toBeGreaterThan(300);
  expect(wrong.map(({ id }) => id), "These addresses have no picture, or two. Fix the image field of the page.").toEqual([]);
  const english = new Set(pages.filter(({ file }) => file.endsWith("/index.md")).map(({ head }) => head.id));
  expect(pages.filter(({ head }) => !english.has(head.id)).map(({ file }) => file), "Only the English page publishes pictures.").toEqual([]);
  expect(pages.filter(({ head }) => head.layout).map(({ file }) => file), "Only single.html publishes pictures.").toEqual([]);
});

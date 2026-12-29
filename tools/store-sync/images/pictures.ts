import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type Browser, chromium, type Page } from "playwright";
import type { Item } from "../src/core/types.ts";
import { dataUri, sharedStyle } from "./assets.ts";
import { PACK_LIMIT_BYTES, PACK_QUALITIES, PACK_SIZE, lettering, packDocument, pdfPainter, packName, placeName, previewOf } from "./pack.ts";
import { contents, cover, documentOf, type Fit, type Picture, realPage, SIZE } from "./templates.ts";
import { type Words, wordsOf } from "./words.ts";

const LIMIT_BYTES = 40_000;
const QUALITIES = [0.9, 0.82, 0.72, 0.62, 0.5];
const CHANNELS = ["msedge", "chrome"];
const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACwAAAAAAQABAAACAkQBADs=";

const open = async (): Promise<Browser> => {
	const reasons: string[] = [];
	for (const channel of CHANNELS) {
		try {
			return await chromium.launch({ channel, args: ["--force-color-profile=srgb", "--font-render-hinting=none", "--disable-gpu"] });
		} catch (error) {
			reasons.push(error instanceof Error ? error.message.split("\n")[0]! : String(error));
		}
	}
	throw new Error(`WHAT: no browser could be started for the pictures. WHY: ${reasons.join("; ")}. HOW: install Microsoft Edge or Google Chrome.`);
};

const fitted = (page: Page, sizes: number[]) =>
	page.evaluate(async (sizes) => {
		await document.fonts.ready;
		await Promise.all([...document.images].map((image) => image.decode()));
		const text = document.querySelector<HTMLElement>(".fitted")!;
		const box = text.parentElement!;
		if (text.children.length > Number(text.dataset.most ?? Infinity)) return false;
		const fits = () =>
			text.offsetHeight <= box.clientHeight && box.scrollWidth <= box.clientWidth && text.scrollWidth <= text.clientWidth;
		return sizes.some((size) => (text.style.setProperty("--size", `${size}px`), fits()));
	}, sizes);

const refusal = (item: Item, { part, fix }: Fit) =>
	new Error(
		`WHAT: the ${part} of "${item.id}" does not fit on its picture. WHY: a picture never cuts text off and must stay readable as a thumbnail. HOW: ${fix}.`,
	);

const toWebp = (page: Page, png: string, qualities: number[], limit: number) =>
	page.evaluate(
		async ({ png, qualities, limit }) => {
			const image = new Image();
			image.src = `data:image/png;base64,${png}`;
			await image.decode();
			const canvas = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height });
			canvas.getContext("2d", { alpha: false })!.drawImage(image, 0, 0);
			const made = qualities.map((quality) => canvas.toDataURL("image/webp", quality).split(",")[1]!);
			return made.find((data) => atob(data).length <= limit) ?? null;
		},
		{ png, qualities, limit },
	);

export const pictureMaker = (outDir: string) => {
	let started: Promise<{ browser: Browser; page: Page; encoder: Page }> | undefined;
	const painter = pdfPainter();

	const start = async () => {
		const browser = await open();
		const tab = () => browser.newPage({ viewport: SIZE, deviceScaleFactor: 1, reducedMotion: "reduce" });
		return { browser, page: await tab(), encoder: await tab() };
	};

	const save = async (item: Item, name: string, qualities: number[], limit: number) => {
		const { page, encoder } = await (started ??= start());
		const webp = await toWebp(encoder, (await page.screenshot({ type: "png" })).toString("base64"), qualities, limit);
		if (webp === null)
			throw new Error(`WHAT: ${name} of "${item.id}" is larger than ${limit} bytes. WHY: the store must load fast. HOW: use a calmer page picture.`);
		await mkdir(outDir, { recursive: true });
		const path = join(outDir, name);
		await writeFile(path, Buffer.from(webp, "base64"));
		return path;
	};

	const letter = async (screenshot: string, names: string[]) => {
		const { page } = await (started ??= start());
		await page.setViewportSize(PACK_SIZE);
		await page.setContent(await packDocument(screenshot));
		return page.evaluate(placeName, lettering(names));
	};

	const pack = async (item: Item) => {
		const [found] = await letter(await previewOf(item, painter.paint), [packName(item)]);
		if (!found) throw refusal(item, { sizes: [], part: "title", fix: "make the title shorter where the source sets it" });
		return { ...found, path: await save(item, `${item.id}-header.webp`, PACK_QUALITIES, PACK_LIMIT_BYTES) };
	};

	const render = async (item: Item, words: Words, picture: Picture, name: string) => {
		const { page } = await (started ??= start());
		await page.setViewportSize(SIZE);
		await page.setContent(documentOf(await sharedStyle(), words, picture));
		if (!(await fitted(page, picture.fit.sizes))) throw refusal(item, picture.fit);
		return save(item, name, QUALITIES, LIMIT_BYTES);
	};

	const first = async (item: Item, words: Words) =>
		item.charm === "lesson-material" ? (await pack(item)).path : render(item, words, cover(words), `${item.id}-header.webp`);

	return {
		pack,
		layout: (names: string[]) => letter(BLANK, names),
		make: async (item: Item) => {
			const words = wordsOf(item);
			return [
				await first(item, words),
				await render(item, words, contents(words), `${item.id}-contents.webp`),
			];
		},
		page: async (item: Item, image: string) => {
			const words = wordsOf(item);
			return render(item, words, realPage(words, await dataUri(image)), `${item.id}-page.webp`);
		},
		close: async () => {
			await painter.close();
			const running = await started?.catch(() => undefined);
			started = undefined;
			await running?.browser.close();
		},
	};
};

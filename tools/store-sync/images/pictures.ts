import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type Browser, chromium, type Page } from "playwright";
import type { Item } from "../src/core/types.ts";
import { dataUri, sharedStyle } from "./assets.ts";
import { contents, cover, documentOf, type Fit, type Picture, realPage, SIZE } from "./templates.ts";
import { type Words, wordsOf } from "./words.ts";

const LIMIT_BYTES = 40_000;
const QUALITIES = [0.9, 0.82, 0.72, 0.62, 0.5];
const CHANNELS = ["msedge", "chrome"];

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

const toWebp = (page: Page, png: string) =>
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
		{ png, qualities: QUALITIES, limit: LIMIT_BYTES },
	);

export const pictureMaker = (outDir: string) => {
	let started: Promise<{ browser: Browser; page: Page; encoder: Page }> | undefined;

	const start = async () => {
		const browser = await open();
		const tab = () => browser.newPage({ viewport: SIZE, deviceScaleFactor: 1, reducedMotion: "reduce" });
		return { browser, page: await tab(), encoder: await tab() };
	};

	const render = async (item: Item, words: Words, picture: Picture, name: string) => {
		const { page, encoder } = await (started ??= start());
		await page.setContent(documentOf(await sharedStyle(), words, picture));
		if (!(await fitted(page, picture.fit.sizes))) throw refusal(item, picture.fit);
		const webp = await toWebp(encoder, (await page.screenshot({ type: "png" })).toString("base64"));
		if (webp === null)
			throw new Error(
				`WHAT: ${name} of "${item.id}" is larger than ${LIMIT_BYTES} bytes. WHY: the store must load fast. HOW: use a calmer page picture.`,
			);
		await mkdir(outDir, { recursive: true });
		const path = join(outDir, name);
		await writeFile(path, Buffer.from(webp, "base64"));
		return path;
	};

	return {
		make: async (item: Item) => {
			const words = wordsOf(item);
			return [
				await render(item, words, cover(words), `${item.id}-header.webp`),
				await render(item, words, contents(words), `${item.id}-contents.webp`),
			];
		},
		page: async (item: Item, image: string) => {
			const words = wordsOf(item);
			return render(item, words, realPage(words, await dataUri(image)), `${item.id}-page.webp`);
		},
		close: async () => {
			const running = await started?.catch(() => undefined);
			started = undefined;
			await running?.browser.close();
		},
	};
};

import { join } from "node:path";
import type { Item } from "../src/core/types.ts";
import { openZip } from "../src/ports/files.ts";
import { dataUri, displayFace } from "./assets.ts";
import { wordsOf } from "./words.ts";

export const PACK_SIZE = { width: 1080, height: 825 };
export const PACK_LIMIT_BYTES = 150_000;
export const PACK_QUALITIES = [0.92, 0.86, 0.8, 0.72, 0.62, 0.5];

const BACKGROUND = join(import.meta.dir, "..", "..", "..", "..", "teachers", "pq-teachers", "worksheet-pipeline", "marketing-images", "worksheet-background.webp");
const PREVIEW = /^English\/printables\/preview[^/]*\.png$/;
const SMALL_WORDS = new Set(["a", "an", "and", "as", "at", "by", "for", "from", "in", "of", "on", "or", "the", "to", "with"]);
const SHEET = { left: 363, top: 49, width: 354, height: 500 };
const TITLE = { centre: 540, middle: 480, width: 580, size: 150, twoLines: 108, threeLines: 118, fourLines: 90, smallest: 64, step: 2, leading: 0.72 };

export const titleCased = (name: string) =>
	name
		.split(" ")
		.map((word, at) => (at > 0 && SMALL_WORDS.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)))
		.join(" ");

export const previewOf = async (item: Item) => {
	const zip = await openZip(item.file);
	const [first] = zip.names.filter((name) => PREVIEW.test(name)).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
	if (first === undefined)
		throw new Error(
			`WHAT: the pack of "${item.id}" has no English screenshot. WHY: the first picture shows the real English worksheet from the ZIP. HOW: build the ZIP again with --preview-pages 1, so it holds English/printables/preview-1.png.`,
		);
	return `data:image/png;base64,${Buffer.from(await zip.read(first)).toString("base64")}`;
};

export const packDocument = async (screenshot: string) => `<!doctype html><html><head><meta charset="utf-8"><style>
${await displayFace()}
*{margin:0;padding:0}
body{width:${PACK_SIZE.width}px;height:${PACK_SIZE.height}px;overflow:hidden;position:relative}
.sheet{position:absolute;left:${SHEET.left}px;top:${SHEET.top}px;width:${SHEET.width}px;height:${SHEET.height}px;object-fit:cover;object-position:top;background:#fff}
.back{position:absolute;inset:0}
svg{position:absolute;inset:0;overflow:visible}
text{font-family:"Astral Flourish";text-anchor:middle}
.shadow{filter:drop-shadow(3px 4px 3px rgb(0 0 0/.34))}
.outline{fill:#fff;stroke:#fff;stroke-width:15px;stroke-linejoin:round}
.name{fill:url(#leaf)}
</style></head><body><img class="back" src="${await dataUri(BACKGROUND)}" alt=""><img class="sheet" src="${screenshot}" alt="">
<svg width="${PACK_SIZE.width}" height="${PACK_SIZE.height}">
<linearGradient id="leaf" gradientUnits="userSpaceOnUse" x1="260" y1="0" x2="820" y2="0"><stop offset="0" stop-color="#8fcd1c"/><stop offset="1" stop-color="#32cc1c"/></linearGradient>
<g class="shadow"><g class="outline"></g><g class="name"></g></g>
</svg></body></html>`;

export const placeName = async ({ name, title }: { name: string; title: typeof TITLE }) => {
	await document.fonts.load('100px "Astral Flourish"');
	await document.fonts.ready;
	await Promise.all([...document.images].map((image) => image.decode()));
	const context = document.createElement("canvas").getContext("2d")!;
	context.font = '100px "Astral Flourish"';
	const words = name.split(" ");
	const splits = (count: number, from = 0): string[][] =>
		count === 1
			? [[words.slice(from).join(" ")]]
			: words.slice(from + 1).flatMap((_, at) => splits(count - 1, from + at + 1).map((rest) => [words.slice(from, from + at + 1).join(" "), ...rest]));
	const widest = (lines: string[]) => Math.max(...lines.map((line) => context.measureText(line).width));
	const sizes = Array.from({ length: (title.size - title.smallest) / title.step + 1 }, (_, at) => title.size - at * title.step);
	const tries = [...sizes.filter((size) => size >= title.twoLines).map((size) => ({ size, most: 2 })), ...sizes.filter((size) => size <= title.threeLines).map((size) => ({ size, most: 3 })), ...sizes.filter((size) => size <= title.fourLines).map((size) => ({ size, most: 4 }))];
	const linesAt = ({ size, most }: { size: number; most: number }) =>
		Array.from({ length: most }, (_, at) => splits(at + 1).sort((a, b) => widest(a) - widest(b))[0])
			.find((lines) => lines !== undefined && (widest(lines) * size) / 100 <= title.width);
	const chosen = tries.find((one) => linesAt(one) !== undefined);
	if (chosen === undefined) return null;
	const lines = linesAt(chosen)!;
	const height = chosen.size * title.leading;
	const first = title.middle + height / 2 - ((lines.length - 1) * height) / 2;
	for (const group of document.querySelectorAll(".outline, .name"))
		group.replaceChildren(
			...lines.map((line, at) => {
				const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
				for (const [key, value] of Object.entries({ x: title.centre, y: first + at * height, "font-size": chosen.size })) text.setAttribute(key, String(value));
				text.textContent = line;
				return text;
			}),
		);
	const found = document.querySelector<SVGGElement>(".outline")!.getBBox();
	return { left: found.x, top: found.y, right: found.x + found.width, bottom: found.y + found.height, lines: lines.length, size: chosen.size };
};

export const packName = (item: Item) => ({ name: titleCased(wordsOf(item).heading), title: TITLE });

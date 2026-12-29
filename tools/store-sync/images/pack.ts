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
const WORKSHEET = /^English\/printables\/worksheet[^/]*\.pdf$/;
const PAINTER = join(import.meta.dir, "pdf-page.py");
const SMALL_WORDS = new Set(["a", "an", "and", "as", "at", "by", "for", "from", "in", "of", "on", "or", "the", "to", "with"]);
const SHEET = { left: 363, top: 49, width: 354, height: 500 };
const SHARPNESS = 2;
const TITLE = {
	centre: 540,
	drift: 100,
	side: 70,
	farSide: 1010,
	baselines: Array.from({ length: 17 }, (_, at) => 625 - at * 5),
	fewerLines: 0.9,
	floor: 668,
	ceiling: 325,
	highest: 290,
	size: 170,
	smallest: 64,
	step: 2,
	leading: 1.06,
	foot: 3,
	white: 0.062,
	edge: 0.014,
	taken: [
		[0, 0, 325, 282],
		[735, 0, 1080, 282],
		[0, 290, 273, 401],
		[831, 290, 1080, 413],
		[0, 583, 240, 825],
	],
};
export const PACK_SOURCES = [join(import.meta.dir, "pack.ts"), PAINTER, BACKGROUND, ...["list", "make", "frame", "tool"].map((part) => join(import.meta.dir, "inside", `${part}.ts`))];

export const titleCased = (name: string) =>
	name
		.split(" ")
		.map((word, at) => (at > 0 && SMALL_WORDS.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)))
		.join(" ");

export const pdfPainter = () => {
	const start = () => {
		const child = Bun.spawn(["python", PAINTER, String(SHEET.width * SHARPNESS), String(SHEET.height * SHARPNESS)], { stdin: "pipe", stdout: "pipe", stderr: "inherit" });
		return { child, out: child.stdout.getReader(), text: new TextDecoder(), rest: "" };
	};
	let running: ReturnType<typeof start> | undefined;

	const ask = async (kind: string, pdf: Uint8Array) => {
		const python = (running ??= start());
		python.child.stdin.write(`${kind} ${Buffer.from(pdf).toString("base64")}\n`);
		await python.child.stdin.flush();
		while (!python.rest.includes("\n")) {
			const { value, done } = await python.out.read();
			if (done) throw new Error("WHAT: the PDF painter stopped. WHY: it needs Python with PyMuPDF. HOW: run pip install pymupdf.");
			python.rest += python.text.decode(value, { stream: true });
		}
		const end = python.rest.indexOf("\n");
		const answer = python.rest.slice(0, end).trim();
		python.rest = python.rest.slice(end + 1);
		if (answer.startsWith("!")) throw new Error(`WHAT: a PDF could not be drawn. WHY: ${answer.slice(1)}. HOW: build the ZIP again.`);
		return answer;
	};

	const close = async () => {
		const python = running;
		running = undefined;
		await python?.child.stdin.end();
		await python?.child.exited;
	};

	const sheets = async (kind: string, pdf: Uint8Array) =>
		(await ask(kind, pdf)).split(" ").map((one) => {
			const [number, wide, high, png] = one.split(":");
			return { number: Number(number), width: Number(wide), height: Number(high), png: png! };
		});

	return {
		paint: (pdf: Uint8Array) => ask("banner", pdf),
		later: (pdf: Uint8Array) => sheets("later", pdf),
		key: async (pdf: Uint8Array) => (await sheets("key", pdf))[0]!,
		close,
	};
};

const firstOf = (names: string[], pattern: RegExp) =>
	names.filter((name) => pattern.test(name)).sort((a, b) => a.localeCompare(b, "en", { numeric: true }))[0];

export const previewOf = async (item: Item, paint: (pdf: Uint8Array) => Promise<string>) => {
	const zip = await openZip(item.file);
	const picture = firstOf(zip.names, PREVIEW);
	if (picture !== undefined) return `data:image/png;base64,${Buffer.from(await zip.read(picture)).toString("base64")}`;
	const pdf = firstOf(zip.names, WORKSHEET);
	if (pdf === undefined)
		throw new Error(
			`WHAT: the pack of "${item.id}" has no English screenshot. WHY: the first picture shows the real English worksheet from the ZIP. HOW: build the ZIP again, so it holds English/printables/worksheet.pdf.`,
		);
	return `data:image/png;base64,${await paint(await zip.read(pdf))}`;
};

export const packDocument = async (screenshot: string) => `<!doctype html><html><head><meta charset="utf-8"><style>
${await displayFace()}
*{margin:0;padding:0}
body{width:${PACK_SIZE.width}px;height:${PACK_SIZE.height}px;overflow:hidden;position:relative}
.sheet{position:absolute;left:${SHEET.left}px;top:${SHEET.top}px;width:${SHEET.width}px;height:${SHEET.height}px;object-fit:contain;object-position:top;background:#fff}
.back{position:absolute;inset:0}
svg{position:absolute;inset:0;overflow:visible}
text{font-family:"Astral Flourish";text-anchor:middle;stroke-linejoin:round}
.shadow{filter:drop-shadow(0 7px 5px rgb(0 30 40/.42)) drop-shadow(0 2px 2px rgb(0 30 40/.3))}
.outline{fill:#fff;stroke:#fff}
.edge{fill:url(#rim);stroke:url(#rim)}
.name{fill:url(#leaf)}
.shine{fill:url(#light)}
</style></head><body><img class="back" src="${await dataUri(BACKGROUND)}" alt=""><img class="sheet" src="${screenshot}" alt="">
<svg width="${PACK_SIZE.width}" height="${PACK_SIZE.height}">
<linearGradient id="leaf" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#5bb50f"/><stop offset=".5" stop-color="#1fa138"/><stop offset="1" stop-color="#0a8c6a"/></linearGradient>
<linearGradient id="rim" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2f6d08"/><stop offset=".5" stop-color="#0b5f28"/><stop offset="1" stop-color="#075346"/></linearGradient>
<linearGradient id="light" x1="0" y1="0" x2="0" y2="1"><stop offset=".1" stop-color="#fff" stop-opacity=".22"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>
<g class="shadow"><g class="outline"></g><g class="edge"></g><g class="name"></g><g class="shine"></g></g>
</svg></body></html>`;

export const placeName = async ({ names, title }: { names: string[]; title: typeof TITLE }) => {
	await document.fonts.load('100px "Astral Flourish"');
	await document.fonts.ready;
	await Promise.all([...document.images].map((image) => image.decode()));
	const context = document.createElement("canvas").getContext("2d")!;
	context.font = '100px "Astral Flourish"';
	const measured = new Map<string, TextMetrics>();
	const metrics = (line: string) => measured.get(line) ?? measured.set(line, context.measureText(line)).get(line)!;

	const splits = (words: string[], count: number): string[][] =>
		count === 1
			? [[words.join(" ")]]
			: words.slice(1).flatMap((_, at) => splits(words.slice(at + 1), count - 1).map((rest) => [words.slice(0, at + 1).join(" "), ...rest]));

	const placed = (lines: string[], size: number, lowest: number) => {
		const around = size * (title.white + title.edge);
		let least = title.centre - title.drift;
		let most = title.centre + title.drift;
		const rows = lines.map((line, at) => {
			const found = metrics(line);
			const baseline = lowest - (lines.length - 1 - at) * size * title.leading;
			const half = (found.width * size) / 200 + around;
			const top = baseline - (found.actualBoundingBoxAscent * size) / 100 - around;
			const bottom = baseline + (found.actualBoundingBoxDescent * size) / 100 + around;
			let [left, right] = [title.side, title.farSide];
			const foot = baseline + (metrics(line.slice(0, title.foot)).actualBoundingBoxDescent * size) / 100 + around;
			for (const [x0, y0, x1, y1] of title.taken) {
				const low = x0! + x1! < 2 * title.centre ? foot : bottom;
				if (low <= y0! || top >= y1!) continue;
				if (x0! + x1! < 2 * title.centre) left = Math.max(left, x1!);
				else right = Math.min(right, x0!);
			}
			least = Math.max(least, left + half);
			most = Math.min(most, right - half);
			return { baseline, half, top, bottom, foot };
		});
		const ceiling = lines.length > 2 ? title.highest : title.ceiling;
		if (least > most || rows[0]!.top < ceiling || rows.at(-1)!.bottom > title.floor) return null;
		const x = Math.min(Math.max(title.centre, least), most);
		return { lines, size, x, rows };
	};

	const sizes = Array.from({ length: (title.size - title.smallest) / title.step + 1 }, (_, at) => title.size - at * title.step);

	const largest = (words: string[], count: number) => {
		const options = splits(words, count).filter((lines) => !lines.some((line) => line.includes(": ")));
		for (const size of sizes) {
			const fitting = options.flatMap((lines) => title.baselines.flatMap((lowest) => placed(lines, size, lowest) ?? []).slice(0, 1));
			const narrowness = (one: (typeof fitting)[number]) => Math.max(...one.rows.map((row) => row.half));
			if (fitting.length > 0) return fitting.sort((a, b) => narrowness(a) - narrowness(b))[0]!;
		}
		return null;
	};

	const bestOf = (name: string) => {
		const words = name.split(" ");
		const [one, two, three, four] = [1, 2, 3, 4].map((count) => largest(words, count));
		const short = [two, one].flatMap((found) => found ?? []).sort((a, b) => b.size - a.size)[0];
		if (three && (short?.size ?? 0) < three.size * title.fewerLines) return three;
		return short ?? four ?? null;
	};

	const boxOf = (selector: string) => {
		const { x, y, width, height } = document.querySelector<SVGGElement>(selector)!.getBBox();
		return { left: x, top: y, right: x + width, bottom: y + height };
	};

	return names.map((name) => {
		const chosen = bestOf(name);
		if (chosen === null) return null;
		const { lines, size, x, rows } = chosen;
		const strokes: Record<string, number> = { outline: 2 * size * (title.white + title.edge), edge: 2 * size * title.edge, name: 0, shine: 0 };
		for (const [group, stroke] of Object.entries(strokes))
			document.querySelector(`.${group}`)!.replaceChildren(
				...lines.map((line, at) => {
					const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
					for (const [key, value] of Object.entries({ x, y: rows[at]!.baseline, "font-size": size, "stroke-width": stroke }))
						text.setAttribute(key, String(value));
					text.textContent = line.replace(/:$/, "");
					return text;
				}),
			);
		const ink = boxOf(".name");
		for (const colours of document.querySelectorAll("#leaf, #rim"))
			for (const [key, value] of Object.entries({ x1: ink.left, y1: ink.top, x2: ink.right, y2: ink.bottom })) colours.setAttribute(key, String(value));
		const leaf = document.querySelector("#leaf")!;
		const [left, top, right, bottom] = ["x1", "y1", "x2", "y2"].map((key) => Number(leaf.getAttribute(key)));
		const boxes = rows.map((row) => ({ baseline: row.baseline, foot: row.foot, left: x - row.half, top: row.top, right: x + row.half, bottom: row.bottom }));
		const box = {
			left: Math.min(...boxes.map((one) => one.left)),
			top: boxes[0]!.top,
			right: Math.max(...boxes.map((one) => one.right)),
			bottom: boxes.at(-1)!.bottom,
		};
		return { box, rows: boxes, ink, lines, gradient: { left: left!, top: top!, right: right!, bottom: bottom! }, size };
	});
};

export const lettering = (names: string[]) => ({ names, title: TITLE });

export const packName = (item: Item) => titleCased(wordsOf(item).heading);

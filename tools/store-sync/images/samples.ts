import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Item } from "../src/core/types.ts";
import { packZip } from "./pack-fixtures.ts";
import { pictureMaker } from "./pictures.ts";

const CONTENT = join(import.meta.dir, "..", "..", "..", "website", "content");
const PUZZLES = join(CONTENT, "puzzlepages", "level-1", "language");

const sample = (id: string, title: string, charm: string, level: number, contents: string[]): Item => ({
	id,
	title,
	searchTitle: title,
	text: title,
	contents,
	price: 10,
	shelf: "samples",
	level,
	subject: "language",
	topics: [],
	ai: [],
	languages: ["en"],
	file: "",
	charm,
});

const SAMPLES: Array<[Item, string]> = [
	[
		sample("sample-worksheet", "Percent applications worksheet maker, Grade 7", "lesson-material", 4, [
			"Ready-made A4 worksheet (PDF)",
			"Answer key (PDF)",
			"Browser version of the worksheet",
			"Editable worksheet file",
			"Guide to opening, editing and printing (PDF)",
		]),
		join(PUZZLES, "crossyllabi-pre-reader", "crossyllabi-pre-reader-screenshot-1.webp"),
	],
	[
		sample("sample-game", "Rabbit Rhymes", "board-game", 1, ["Rules of the game", "Game boards to print", "Rhyme cards to cut out"]),
		join(CONTENT, "gamiverses", "level-1", "language", "rabbit-rhymes", "rabbit-rhymes-1.webp"),
	],
	[
		sample("sample-puzzle", "Cows & Effox", "educational-puzzle", 1, ["Explainer page: how to play", "14 pages with a story puzzle each"]),
		join(PUZZLES, "cows-and-effox", "cows-and-effox-1.webp"),
	],
];

SAMPLES[0]![0].file = await packZip(SAMPLES[0]![1]);

const TIMED = 20;

const timed = async () => {
	const folder = await mkdtemp(join(tmpdir(), "store-sync-timed-"));
	const maker = pictureMaker(folder);
	const started = performance.now();
	try {
		for (let n = 0; n < TIMED; n += 1) {
			const [first] = SAMPLES[n % SAMPLES.length]!;
			await maker.make({ ...first, id: `timed-${n}` });
		}
		console.log(`${TIMED} products (cover and contents): ${((performance.now() - started) / 1000).toFixed(1)} s`);
	} finally {
		await maker.close();
		await rm(folder, { recursive: true, force: true });
	}
};

const samples = async () => {
	const maker = pictureMaker(join(import.meta.dir, "..", "samples"));
	try {
		for (const [item, page] of SAMPLES) {
			for (const path of [...(await maker.make(item)), await maker.page(item, page)]) console.log(path, Bun.file(path).size);
		}
	} finally {
		await maker.close();
	}
};

if (process.argv.includes("--timed")) await timed();
else await samples();

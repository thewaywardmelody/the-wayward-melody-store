import { describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { run } from "../src/core/run.ts";
import { hugoPages } from "../src/ports/page.ts";
import { bundles } from "../src/sources/bundles/index.ts";
import { fakeStore, tempDir } from "./helpers.ts";

const bundle = {
	id: "quiz-of-shape",
	title: "Quiz of Shape",
	summary: "Circles.",
	languages: ["en"],
	topics: ["shapes"],
	ai: [],
	store: { price: 10, contents: ["Digital quiz"], shelf: "quizmasters/level-2/maths", level: 2, subject: "maths" },
};

const outbox = async () => {
	const dir = await tempDir();
	const folder = join(dir, "bundles", bundle.id);
	await Bun.write(join(folder, "bundle.json"), JSON.stringify(bundle));
	await Bun.write(join(folder, `${bundle.id}-header.webp`), "header");
	await Bun.write(join(folder, `${bundle.id}-1.webp`), "shot");
	await Bun.write(join(folder, `${bundle.id}.zip`), Buffer.from("504b0506000000000000000000000000000000000000", "hex"));
	const { store: _, ...free } = bundle;
	await Bun.write(join(dir, "bundles", "free-one", "bundle.json"), JSON.stringify({ ...free, id: "free-one" }));
	return dir;
};

describe("bundles source", () => {
	test("sells only bundles with a store part, once, as a draft", async () => {
		const dir = await outbox();
		const { api, writes } = fakeStore();
		const options = {
			source: bundles(join(dir, "bundles")),
			api,
			pages: hugoPages(join(dir, "content")),
			ledgerDir: join(dir, "ledger"),
			now: () => "2027-01-02T00:00:00Z",
			dryRun: false,
		};
		const first = await run(options);
		expect(first.failed).toEqual([]);
		const page = await readFile(join(dir, "content", "quizmasters", "level-2", "maths", bundle.id, "index.md"), "utf8");
		expect(page).toContain("draft: true");
		expect(page).toContain('charm: "trivia-kit"');
		expect(page).toContain("quiz-of-shape-header.webp");
		const sent = writes().length;
		await run(options);
		expect(writes().length).toBe(sent);
		expect(writes().some((call) => call.includes("free-one"))).toBe(false);
	});

	test("an empty or missing outbox sells nothing", async () => {
		const items = [];
		for await (const item of bundles(join(await tempDir(), "none")).list()) items.push(item);
		expect(items).toEqual([]);
	});
});

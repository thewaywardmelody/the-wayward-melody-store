import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { readFile, utimes } from "node:fs/promises";
import { join } from "node:path";
import type { Item } from "../src/core/types.ts";
import { parseArgs } from "../src/cli.ts";
import { makePictures, parseImageArgs } from "../src/image-cli.ts";
import { itemsIn, sourceOf, tempDir } from "./helpers.ts";

const tool = join(import.meta.dir, "..");
const KEY = "kk_test_DO_NOT_PRINT_123";

const cli = (...args: string[]) =>
	spawnSync(process.execPath, [join(tool, "src", "cli.ts"), ...args], {
		cwd: tool,
		env: { ...process.env, KK_API_KEY: KEY, KK_API_URL: "http://127.0.0.1:1", KK_STORE_ID: "st_1" },
		encoding: "utf8",
		timeout: 20_000,
	});

describe("command", () => {
	test("is a dry run unless --send is given", () => {
		expect(parseArgs(["worksheets"]).dryRun).toBe(true);
		expect(parseArgs(["worksheets", "--send"]).dryRun).toBe(false);
		expect(parseArgs(["worksheets", "--send", "--dry-run"]).dryRun).toBe(true);
	});

	test("reads --only, --limit and --publish", () => {
		expect(parseArgs(["all", "--only", "p1", "--limit", "3", "--publish"])).toMatchObject({ source: "all", only: "p1", limit: 3, publish: true });
	});

	test("refuses unknown options and a bad limit", () => {
		expect(() => parseArgs(["all", "--dryrun"])).toThrow();
		expect(() => parseArgs(["all", "--limit", "x"])).toThrow();
	});

	test("an unknown source exits with an error and never shows the key", () => {
		const result = cli("nothing", "--send");
		expect(result.status).toBe(1);
		expect(result.stderr).toContain("nothing");
		expect(result.stdout + result.stderr).not.toContain(KEY);
	});

	test("git ignores .env but not .env.example", () => {
		const ignored = (name: string) => spawnSync("git", ["check-ignore", name], { cwd: join(tool, "..", "..") }).status;
		expect(ignored(".env")).toBe(0);
		expect(ignored(".env.local")).toBe(0);
		expect(ignored(".env.example")).toBe(1);
	});
});

const fakeMaker = (outDir: string, made: string[]) => ({
	pack: async (item: Item) => {
		if (item.id === "p2") throw new Error("no English screenshot");
		made.push(item.id);
		await Bun.write(join(outDir, `${item.id}-header.webp`), "picture");
	},
});

const prepared = async () => {
	const dir = await tempDir();
	const made: string[] = [];
	const outDir = join(dir, "out");
	return { made, outDir, source: sourceOf(await itemsIn(dir, 3)), maker: fakeMaker(outDir, made) };
};

describe("the picture command", () => {
	test("takes worksheets and --only", () => {
		expect(parseImageArgs(["worksheets", "--only", "p1"])).toEqual({ only: "p1" });
		expect(() => parseImageArgs(["games"])).toThrow();
		expect(() => parseImageArgs([])).toThrow();
	});

	test("makes each picture, goes on after a failure and writes the page", async () => {
		const { made, ...options } = await prepared();
		const result = await makePictures(options);
		expect(made).toEqual(["p1", "p3"]);
		expect(result.failed).toEqual([{ id: "p2", reason: "no English screenshot" }]);
		const page = await readFile(join(options.outDir, "index.html"), "utf8");
		expect(page).toContain('src="p1-header.webp"');
		expect(page).not.toContain("p2-header.webp");
	});

	test("works in batches that continue", async () => {
		const { made, ...options } = await prepared();
		expect(parseImageArgs(["worksheets", "--limit", "1"])).toEqual({ limit: 1 });
		expect(() => parseImageArgs(["worksheets", "--limit", "0"])).toThrow();
		expect(await makePictures({ ...options, limit: 1 })).toMatchObject({ made: 1, waiting: 2 });
		expect(await makePictures({ ...options, limit: 1 })).toMatchObject({ made: 0, kept: 1, waiting: 1 });
		expect(made).toEqual(["p1"]);
	});

	test("remakes a picture that is older than the template", async () => {
		const { made, ...options } = await prepared();
		const template = join(options.outDir, "..", "template");
		await makePictures(options);
		await Bun.write(template, "changed");
		await utimes(template, new Date(), new Date(Date.now() + 60_000));
		await makePictures({ ...options, template: [template] });
		expect(made).toEqual(["p1", "p3", "p1", "p3"]);
	});

	test("continues where it stopped, and --only makes one again", async () => {
		const { made, ...options } = await prepared();
		await makePictures(options);
		await makePictures(options);
		expect(made).toEqual(["p1", "p3"]);
		await makePictures({ ...options, only: "p3" });
		expect(made).toEqual(["p1", "p3", "p3"]);
		await expect(makePictures({ ...options, only: "p9" })).rejects.toThrow("p9");
	});
});

import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { parseArgs } from "../src/cli.ts";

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

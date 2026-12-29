import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { Browser, Locator, Page } from "playwright";

export interface Panel {
	png: string;
	width: number;
	height: number;
}

interface Box {
	x: number;
	y: number;
	width: number;
	height: number;
}

export interface ToolRequest {
	folder: string;
	other: string | undefined;
	wanted: (name: "tool" | "play" | "language") => boolean;
}

const WINDOW = { width: 900, height: 900 };
const NARROW = { width: 560, height: 900 };
const PATIENCE = 10_000;
const TALLEST = 1.65;
const DAY = "2027-01-11T10:00:00Z";
const LOCALES: Record<string, string> = { English: "en-US", Dutch: "nl-NL", German: "de-DE", French: "fr-FR", Spanish: "es-ES" };
const MARGIN = 4;
const PAD = 12;

const settled = (page: Page) =>
	page.evaluate(async () => {
		await document.fonts.ready;
		await new Promise((done) => setTimeout(done, 400));
	});

const boxOf = (element: Locator): Promise<Box> =>
	element.evaluate((node) => {
		const { x, y, width, height } = node.getBoundingClientRect();
		return { x: x + window.scrollX, y: y + window.scrollY, width, height };
	});

const roomy = ({ x, y, width, height }: Box, pad = PAD): Box => ({ x: x - pad, y: y - pad, width: width + 2 * pad, height: height + 2 * pad });

const cut = async (page: Page, clip: Box): Promise<Panel> => ({
	png: (await page.screenshot({ type: "png", fullPage: true, clip })).toString("base64"),
	width: clip.width,
	height: clip.height,
});

const opened = async (browser: Browser, folder: string, language: string, problems: string[]) => {
	const context = await browser.newContext({ viewport: WINDOW, deviceScaleFactor: 2, reducedMotion: "reduce", locale: LOCALES[language], timezoneId: "UTC" });
	const page = await context.newPage();
	page.setDefaultTimeout(PATIENCE);
	page.on("pageerror", (error) => problems.push(error.message));
	page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
	await context.route(/^https?:/, (route) => route.abort());
	await page.clock.setFixedTime(new Date(DAY));
	await page.goto(pathToFileURL(join(folder, language, "index.html")).href);
	await page.locator(".pq-exercise").first().waitFor({ state: "attached" });
	await settled(page);
	return page;
};

const drawingOf = async (exercise: Locator) => {
	const drawing = exercise.locator("svg:not(button svg), canvas").first();
	if ((await drawing.count()) === 0) return undefined;
	const box = await boxOf(drawing);
	return box.height > 0 ? box : undefined;
};

const upTo = async (exercise: Locator, from: Box) => {
	const whole = await boxOf(exercise);
	const drawing = await drawingOf(exercise);
	const full = (drawing ? drawing.y + drawing.height + MARGIN : whole.y + whole.height) - from.y;
	const height = drawing && full > from.width * TALLEST ? drawing.y - from.y - PAD : Math.min(full, from.width * TALLEST);
	return { x: from.x, y: from.y, width: from.width, height };
};

const titlePage = async (page: Page) => {
	await page.setViewportSize(NARROW);
	await page.locator("select.pq-mode-select").selectOption("TAKING");
	await settled(page);
	const panel = await cut(page, await upTo(page.locator(".pq-exercise").first(), await boxOf(page.locator("header.pq-print-header").first())));
	await page.locator("select.pq-mode-select").selectOption("EDITING");
	await page.setViewportSize(WINDOW);
	await settled(page);
	return panel;
};

const settings = async (page: Page) => {
	const card = page.locator(".pq-exercise-card").first();
	const gear = card.locator('button[title="Configure"]');
	if (!(await gear.isVisible())) await card.locator("button.pq-exercise-toolbar-menu").click();
	await gear.click();
	const panel = card.locator(".pq-config-panel");
	await panel.locator("details.pq-config-section").nth(1).locator("summary").click();
	await settled(page);
	const panels = [await cut(page, roomy(await boxOf(panel), PAD / 2))];
	const exercise = card.locator(".pq-exercise").first();
	if ((await exercise.count()) > 0) {
		const shown = await upTo(exercise, await boxOf(exercise));
		panels.push(await cut(page, { ...roomy(shown), height: shown.height + PAD }));
	}
	return panels;
};

const splitAt = (parts: Box[], top: number, bottom: number) => {
	const tallest = (at: number) => Math.max(parts[at]!.y - top, bottom - parts[at]!.y);
	return parts.map((_, at) => at).slice(1).sort((a, b) => tallest(a) - tallest(b))[0];
};

const columns = async (page: Page, widget: Locator) => {
	const whole = await boxOf(widget);
	const layout = widget.locator(".pq-widget__layout > *");
	const parts = await Promise.all((await layout.all()).map(boxOf));
	const bottom = whole.y + whole.height;
	const at = whole.height > whole.width ? splitAt(parts, whole.y, bottom) : undefined;
	if (at === undefined) return [await cut(page, roomy(whole))];
	const middle = parts[at]!.y;
	const above = roomy({ ...whole, height: middle - whole.y - PAD });
	return [await cut(page, above), await cut(page, roomy({ ...whole, y: middle, height: bottom - middle }))];
};

const slide = async (page: Page) => {
	const start = page.locator("button.pq-present");
	if (!(await start.isVisible())) return [];
	await start.click();
	await page.getByRole("button", { name: "Next", exact: true }).click();
	await settled(page);
	const shown = page.locator(".pq-exercise").first();
	const readable = (await shown.boundingBox())?.width ?? 0;
	return readable < WINDOW.width / 3 ? [] : [await cut(page, await upTo(shown, await boxOf(shown)))];
};

const playing = async (page: Page) => {
	const cards = page.locator(".pq-exercise-card");
	const card = cards.nth((await cards.count()) > 1 ? 1 : 0);
	const mode = card.locator("select.pq-exercise-mode-select").first();
	if ((await mode.count()) > 0) await mode.selectOption("play", { force: true });
	await settled(page);
	const widget = card.locator(".pq-widget").first();
	const usable = (await widget.count()) > 0 && (await widget.locator("input, select, button, svg, canvas").count()) > 0;
	return usable ? { shown: "play" as const, panels: await columns(page, widget) } : { shown: "slide" as const, panels: await slide(page) };
};

export const toolShots = async (browser: Browser, { folder, other, wanted }: ToolRequest) => {
	const problems: string[] = [];
	const pages: Page[] = [];
	const open = async (language: string) => {
		const page = await opened(browser, folder, language, problems);
		pages.push(page);
		return page;
	};
	try {
		const english = await open("English");
		const speaks = wanted("language") && other !== undefined;
		const title = speaks ? await titlePage(english) : undefined;
		const tool = wanted("tool") ? await settings(english) : [];
		const play = wanted("play") ? await playing(english) : { shown: "play" as const, panels: [] };
		const language = title ? [title, await titlePage(await open(other!))] : [];
		if (problems.length > 0) throw new Error(problems.join("; "));
		return { tool, play, language };
	} catch (error) {
		const why = [...new Set([...problems, error instanceof Error ? error.message.split("\n")[0]! : String(error)])].join("; ");
		throw new Error(`WHY: ${why}`);
	} finally {
		for (const page of pages) await page.context().close();
	}
};

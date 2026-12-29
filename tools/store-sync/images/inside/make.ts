import type { Browser } from "playwright";
import type { Item } from "../../src/core/types.ts";
import { openZip } from "../../src/ports/files.ts";
import type { pdfPainter } from "../pack.ts";
import { type PictureName, otherLanguage } from "./list.ts";
import { type Panel, toolShots } from "./tool.ts";
import { languagesIn, withUnpacked } from "./unpack.ts";

export interface Shot {
	name: PictureName;
	caption: string;
	panels: Panel[];
	overlap?: boolean;
}

type Painter = ReturnType<typeof pdfPainter>;

const KEY_ZOOM = 1.1;

const SHEET = /^English\/printables\/worksheet[^/]*\.pdf$/;
const KEY = /^English\/printables\/answer-key[^/]*\.pdf$/;

const fromPdf = async (item: Item, painter: Painter, names: PictureName[]) => {
	const zip = await openZip(item.file);
	const first = (pattern: RegExp) => zip.names.filter((name) => pattern.test(name)).sort((a, b) => a.localeCompare(b, "en", { numeric: true }))[0];
	const [sheet, answers] = [first(SHEET), first(KEY)];
	const wantsKey = names.includes("worksheet") || names.includes("answers");
	const key = answers !== undefined && wantsKey ? await painter.key(await zip.read(answers)) : undefined;
	const later = sheet !== undefined && names.includes("worksheet") ? await painter.later(await zip.read(sheet)) : [];
	const shots: Shot[] = [];
	if (later.length > 0) {
		const beside = key ? [later[0]!, { ...key, width: key.width * KEY_ZOOM, height: key.height * KEY_ZOOM }] : [...later].sort((a, b) => a.number - b.number);
		shots.push({ name: "worksheet", caption: key ? "With the answer key" : "Ready to print", panels: beside });
	}
	if (key && names.includes("answers")) shots.push({ name: "answers", caption: "Answer key included", panels: [key] });
	return shots;
};

const fromTool = async (item: Item, browser: Browser, names: PictureName[]) => {
	const zip = await openZip(item.file);
	const languages = languagesIn(zip);
	const wanted = (name: PictureName) => names.includes(name);
	if (!languages.includes("English") || !["tool", "play", "language"].some((name) => wanted(name as PictureName))) return [];
	const other = wanted("language") ? otherLanguage(item.id, languages) : undefined;
	const found = await withUnpacked(zip, ["English", ...(other ? [other] : [])], (folder) => toolShots(browser, { folder, other, wanted }));
	const more = languages.length - 2;
	const shots: Shot[] = [
		{ name: "tool", caption: "Change any question", panels: found.tool },
		{ name: "play", caption: found.play.shown === "play" ? "Play and explore on screen" : "Show it in class", panels: found.play.panels },
		{ name: "language", caption: more > 0 ? `Also in ${other} and ${more} more` : `Also in ${other}`, panels: found.language, overlap: true },
	];
	return shots.filter((shot) => shot.panels.length > 0);
};

export const insideShots = async (item: Item, names: PictureName[], browser: Browser, painter: Painter) => {
	try {
		return [...(await fromPdf(item, painter, names)), ...(await fromTool(item, browser, names))];
	} catch (error) {
		const reason = error instanceof Error ? error.message : String(error);
		const why = reason.startsWith("WHY: ") ? reason.slice(5) : reason;
		throw new Error(
			`WHAT: the pictures of what is in "${item.id}" could not be made. WHY: ${why}. HOW: open the pack's English/index.html, repair the fault and build the ZIP again.`,
		);
	}
};

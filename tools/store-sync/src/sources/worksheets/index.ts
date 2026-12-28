import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Item, Source } from "../../core/types.ts";
import { openZip } from "../../ports/files.ts";
import { claimsOf } from "./claims.ts";
import { describePrefix, type Levels, levelOf, topicOf } from "./names.ts";
import { contentsOf, searchTitleOf, textOfPack, titleOf } from "./text.ts";
import topics from "./topics.json";

const PRICE = 12.95;
const PDF_WITH_DATE = "/printables/[^/]+\\.pdf$";

const readable: Record<string, string> = topics;

const inPlainWords = (text: string) => Object.entries(readable).reduce((done, [from, to]) => done.replaceAll(from, to), text);

const sectionsOf = (marketing: string) => {
	const parts = marketing.split(/<!-- (\S+)\.zip -->/);
	const names = parts.filter((_, at) => at % 2 === 1);
	return new Map(names.map((name, at) => [name, parts[at * 2 + 2]!]));
};

const fieldOf = (report: string, key: string) => report.match(new RegExp(`^${key}: (.*?)\\r?$`, "m"))?.[1] ?? "";

const itemOf = async (path: string, alias: string, marketing: string, levels: Levels): Promise<Item> => {
	const { subject, folder } = describePrefix(alias);
	const pack = await openZip(path);
	const report = new TextDecoder().decode(await pack.read("curriculum.txt"));
	const heading = report.split(/\r?\n/)[0]!;
	const topic = readable[heading] ?? heading;
	const audience = fieldOf(report, "Grade band");
	const claims = await claimsOf(pack, fieldOf(report, "Languages").split(", "));
	const level = levelOf(audience, levels);
	return {
		id: `${alias.toLowerCase().replaceAll("_", "-")}-worksheet`,
		title: titleOf(topic, audience),
		searchTitle: searchTitleOf(topic, audience, claims),
		text: textOfPack({ topic, audience, cards: fieldOf(report, "Exercise cards"), marketing: inPlainWords(marketing) }, claims),
		contents: contentsOf(claims),
		price: PRICE,
		shelf: `teachers/level-${level}/${folder}`,
		level,
		subject,
		topics: [topicOf(alias)],
		ai: [],
		languages: claims.languages,
		charm: "lesson-material",
		file: path,
		unstable: PDF_WITH_DATE,
	};
};

export const worksheets = (folder: string, levelsFile: string): Source => ({
	id: "worksheets",
	async *list() {
		const levels: Levels = JSON.parse(await readFile(levelsFile, "utf8"));
		const sections = sectionsOf(await readFile(join(folder, "marketing.md"), "utf8"));
		const files = (await readdir(folder)).filter((name) => name.endsWith(".zip")).sort();
		for (const file of files) {
			const alias = file.slice(0, -".zip".length);
			describePrefix(alias);
			const marketing = sections.get(alias);
			if (marketing === undefined) throw new Error(`marketing.md has no description for ${alias}`);
			yield await itemOf(join(folder, file), alias, marketing, levels);
		}
	},
});

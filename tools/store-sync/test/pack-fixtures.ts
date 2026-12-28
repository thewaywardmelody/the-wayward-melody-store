import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { zipOf } from "./zip-helpers.ts";

const FOLDERS = { en: "English", de: "German", es: "Spanish", fr: "French", nl: "Dutch" } as const;

const LIBRARY = "MODE_TAKING MODE_GRADING pq-presentation @page { margin: var(--m); }";

export interface PackShape {
	title?: string;
	band?: string;
	codes?: Array<keyof typeof FOLDERS>;
	answerKey?: boolean;
	seeds?: boolean;
	library?: string;
	paper?: [number, number];
	pdfDate?: string;
}

export const packFiles = (alias: string, shape: PackShape = {}) => {
	const { title = "Percent applications", band = "Grade 7", codes = ["en", "de", "es", "fr", "nl"], answerKey = true } = shape;
	const [width, height] = shape.paper ?? [595.9, 842.9];
	const pdf = `%PDF /CreationDate (D:${shape.pdfDate ?? "20261201000000"}) /MediaBox [0 0 ${width} ${height}]`;
	const files: Record<string, string> = {
		"curriculum.txt": [title, `Alias: ${alias}`, `Grade band: ${band}`, "Exercise cards: 12", `Languages: ${codes.join(", ")}`, ""].join("\n"),
		"pq-teachers-how-to-use.pdf": "guide",
	};
	for (const code of codes) {
		const folder = FOLDERS[code];
		files[`${folder}/index.html`] = `<script src="./${folder}/pq-teachers.min.js"></script>`;
		files[`${folder}/pq-teachers.min.js`] = shape.library ?? LIBRARY;
		files[`${folder}/worksheet.txt`] = shape.seeds === false ? "#### ExercisePlain" : "GeneratedSeed => 1\n#### ExercisePercentApplication";
		files[`${folder}/printables/worksheet.pdf`] = pdf;
		if (answerKey) files[`${folder}/printables/answer-key.pdf`] = pdf;
	}
	return files;
};

export const marketingOf = (alias: string) =>
	[
		`<!-- ${alias}.zip -->`,
		"",
		"## Percent applications (Grade 7)",
		"",
		"A ready-to-use practice worksheet.",
		"",
		"**What students practice**",
		"",
		"**Percent applications.** Find the tax and the tip.",
		"",
		"**What’s included**",
		"",
		"- 12 activity cards per language edition.",
		"",
		"**How to use it**",
		"",
		"- **Print in seconds.** Open the prepared PDF.",
		"- **Make it your own.** Regenerate a question.",
		"- **Present it.** One question at a time.",
		"- **Assign and grade digitally.** Students can answer in Taking mode.",
		"",
	].join("\n");

export const deliverables = async (dir: string, aliases: string[], shape: PackShape = {}) => {
	await mkdir(dir, { recursive: true });
	for (const alias of aliases) await zipOf(join(dir, `${alias}.zip`), packFiles(alias, shape));
	await writeFile(join(dir, "marketing.md"), ["# Worksheet product descriptions", "", ...aliases.map(marketingOf)].join("\n"));
	return dir;
};

import { gunzipSync } from "node:zlib";

export interface Pack {
	names: string[];
	read(name: string): Promise<Uint8Array>;
}

export interface Claims {
	languages: string[];
	print: boolean;
	answerKey: boolean;
	newVersions: boolean;
	present: boolean;
	digital: boolean;
	offline: boolean;
	paper: string;
	anyPaper: boolean;
	grades: number;
	editable: boolean;
}

const PACKED = /\("([A-Za-z0-9+/=]{1000,})"\)/;
const FIXED_PAPER = /@page[^{}]*\{[^}]*\bsize:\s*(a4|letter|\d)/i;
const PAPERS: Array<[string, number, number]> = [
	["A4", 595, 842],
	["US Letter", 612, 792],
];

const languageNames = new Intl.DisplayNames("en", { type: "language" });

const textOf = async (pack: Pack, name: string) => new TextDecoder().decode(await pack.read(name));

const libraryOf = (script: string) => {
	const packed = script.match(PACKED);
	return packed === null ? script : gunzipSync(Buffer.from(packed[1]!, "base64")).toString("utf8");
};

const paperOf = (pdf: string) => {
	const box = pdf.match(/\/MediaBox\s*\[0 0 ([\d.]+) ([\d.]+)\]/);
	if (box === null) throw new Error("the worksheet PDF has no page size");
	const found = PAPERS.find(([, width, height]) => Math.abs(Number(box[1]) - width) < 2 && Math.abs(Number(box[2]) - height) < 2);
	if (found === undefined) throw new Error(`the worksheet PDF has an unknown page size ${box[1]} by ${box[2]}`);
	return found[0];
};

const canVary = (sheet: string) => sheet.includes("GeneratedSeed") && [...sheet.matchAll(/^#### (\w+)/gm)].some(([, type]) => type !== "ExercisePlain");

export const claimsOf = async (pack: Pack, codes: string[]): Promise<Claims> => {
	const folders = codes.map((code) => languageNames.of(code)!);
	const has = (file: string) => folders.every((folder) => pack.names.includes(`${folder}/${file}`));
	if (!has("index.html")) throw new Error(`not every language of ${codes.join(", ")} has its own index.html`);
	const [first] = folders;
	const library = libraryOf(await textOf(pack, `${first}/pq-teachers.min.js`));
	const page = await textOf(pack, `${first}/index.html`);
	const print = has("printables/worksheet.pdf");
	return {
		languages: codes,
		print,
		answerKey: has("printables/answer-key.pdf"),
		newVersions: canVary(await textOf(pack, `${first}/worksheet.txt`)),
		present: library.includes("pq-presentation"),
		digital: library.includes("MODE_TAKING") && library.includes("MODE_GRADING"),
		offline: !/(src|href)="https?:/.test(page),
		paper: print ? paperOf(await textOf(pack, `${first}/printables/worksheet.pdf`)) : "",
		anyPaper: !FIXED_PAPER.test(library),
		grades: pack.names.filter((name) => name.startsWith(`${first}/printables/worksheet-grade-`)).length,
		editable: has("worksheet.txt"),
	};
};

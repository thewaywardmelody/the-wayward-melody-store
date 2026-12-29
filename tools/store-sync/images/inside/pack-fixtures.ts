import { join } from "node:path";
import { tempDir } from "../../test/helpers.ts";
import { zipOf } from "../../test/zip-helpers.ts";

const STAND_IN = join(import.meta.dir, "..", "..", "..", "..", "..", "teachers", "pq-teachers", "worksheet-pipeline", "marketing-images", "worksheet-background.webp");

export const PREVIEW = "English/printables/preview-1.png";

type Paper = [number, number];

const pdfOf = ([width, height]: Paper, inks: string[]) => {
	const pages = inks.map((_, at) => `${3 + at * 2} 0 R`).join(" ");
	const bodies = inks.map(
		(ink, at) =>
			`${3 + at * 2} 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${width} ${height}]/Contents ${4 + at * 2} 0 R>>endobj\n${4 + at * 2} 0 obj<</Length ${ink.length}>>stream\n${ink}\nendstream endobj`,
	);
	return `%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[${pages}]/Count ${inks.length}>>endobj\n${bodies.join("\n")}\ntrailer<</Root 1 0 R>>\n%%EOF`;
};

const block = (x: number, y: number, width: number, height: number) => `0 0 0 rg ${x} ${y} ${width} ${height} re f`;

const zipped = async (files: Record<string, string | Uint8Array>) => {
	const path = join(await tempDir(), "p.zip");
	await zipOf(path, { "curriculum.txt": "Percent applications", ...files });
	return path;
};

export const packZip = async (preview: string | null = STAND_IN) =>
	zipped(preview === null ? {} : { [PREVIEW]: await Bun.file(preview).bytes() });

const worksheet = (name: string, pdf: string) => zipped({ [`English/printables/${name}`]: pdf });

export const pdfZip = (name = "worksheet.pdf", [width, height]: Paper = [595, 842], margin?: number) =>
	worksheet(name, pdfOf([width, height], [margin === undefined ? "" : block(margin, margin, width - 2 * margin, height - 2 * margin)]));

export const headerOnlyZip = () => worksheet("worksheet.pdf", pdfOf([595, 842], [block(40, 760, 515, 40), block(40, 40, 515, 762)]));

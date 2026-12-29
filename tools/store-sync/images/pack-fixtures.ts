import { join } from "node:path";
import { tempDir } from "../test/helpers.ts";
import { zipOf } from "../test/zip-helpers.ts";

const STAND_IN = join(import.meta.dir, "..", "..", "..", "..", "teachers", "pq-teachers", "worksheet-pipeline", "marketing-images", "worksheet-background.webp");

export const PREVIEW = "English/printables/preview-1.png";

const onePage = ([width, height]: [number, number], margin?: number) => {
	const ink = margin === undefined ? "" : `0 0 0 rg ${margin} ${margin} ${width - 2 * margin} ${height - 2 * margin} re f`;
	return `%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${width} ${height}]/Contents 4 0 R>>endobj\n4 0 obj<</Length ${ink.length}>>stream\n${ink}\nendstream endobj\ntrailer<</Root 1 0 R>>\n%%EOF`;
};

const zipped = async (files: Record<string, string | Uint8Array>) => {
	const path = join(await tempDir(), "p.zip");
	await zipOf(path, { "curriculum.txt": "Percent applications", ...files });
	return path;
};

export const packZip = async (preview: string | null = STAND_IN) =>
	zipped(preview === null ? {} : { [PREVIEW]: await Bun.file(preview).bytes() });

export const pdfZip = (name = "worksheet.pdf", paper: [number, number] = [595, 842], margin?: number) =>
	zipped({ [`English/printables/${name}`]: onePage(paper, margin) });

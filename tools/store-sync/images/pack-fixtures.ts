import { join } from "node:path";
import { tempDir } from "../test/helpers.ts";
import { zipOf } from "../test/zip-helpers.ts";

const STAND_IN = join(import.meta.dir, "..", "..", "..", "..", "teachers", "pq-teachers", "worksheet-pipeline", "marketing-images", "worksheet-background.webp");

export const PREVIEW = "English/printables/preview-1.png";

export const packZip = async (preview: string | null = STAND_IN) => {
	const path = join(await tempDir(), "p.zip");
	const picture: Record<string, Uint8Array> = preview === null ? {} : { [PREVIEW]: await Bun.file(preview).bytes() };
	await zipOf(path, { "curriculum.txt": "Percent applications", ...picture });
	return path;
};

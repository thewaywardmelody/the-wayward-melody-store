import { crc32 } from "node:zlib";

export const KNOWN_PICTURES = ["worksheet", "answers", "tool", "play", "language", "contents"] as const;

export type PictureName = (typeof KNOWN_PICTURES)[number];

export const DEFAULT_PICTURES: PictureName[] = ["worksheet", "tool", "play", "language"];

const OTHERS = ["Dutch", "German", "French", "Spanish"];

export const picturesFrom = (text: string | undefined): PictureName[] => {
	if (text === undefined) return DEFAULT_PICTURES;
	const asked = text.split(",").map((name) => name.trim());
	const unknown = asked.find((name) => !KNOWN_PICTURES.includes(name as PictureName));
	if (unknown !== undefined)
		throw new Error(`WHAT: there is no picture "${unknown}". WHY: only known pictures can be made. HOW: use any of ${KNOWN_PICTURES.join(", ")}.`);
	return KNOWN_PICTURES.filter((name) => asked.includes(name));
};

export const otherLanguage = (id: string, available: string[]) => {
	const start = crc32(Buffer.from(id));
	const turns = OTHERS.map((_, at) => OTHERS[(start + at) % OTHERS.length]!);
	return turns.find((language) => available.includes(language));
};

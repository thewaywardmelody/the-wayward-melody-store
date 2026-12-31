import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";

const STORE = join(import.meta.dir, "..", "..", "..");
const KIT = join(STORE, "..", "..", "ecosystem", "shared-kit");
export const FONTS = join(STORE, "website", "themes", "thewaywardmelody-v2", "static", "css", "fonts");

const TYPES: Record<string, string> = {
	".svg": "image/svg+xml",
	".woff2": "font/woff2",
	".webp": "image/webp",
	".png": "image/png",
	".jpg": "image/jpeg",
	".gif": "image/gif",
};

export const dataUri = async (path: string) => {
	const type = TYPES[extname(path).toLowerCase()];
	if (type === undefined) throw new Error(`${path} is not a picture or a font that can be used`);
	return `data:${type};base64,${(await readFile(path)).toString("base64")}`;
};

const face = async (family: string, file: string, weight: number) =>
	`@font-face{font-family:"${family}";src:url("${await dataUri(join(FONTS, file))}") format("woff2");font-weight:${weight}}`;

const art = (name: string) => dataUri(join(KIT, "art", name));

const tokensOf = async (file: string) => (await readFile(join(KIT, "css", file), "utf8")).replace(/@font-face\s*\{[^}]*\}/g, "");

export const displayFace = () => face("Astral Flourish", "AstralFlourish.woff2", 400);

const load = async () => {
	const faces = await Promise.all([
		displayFace(),
		face("Lora", "Lora-Medium.woff2", 400),
		face("Signika Negative", "SignikaNegative-Bold.woff2", 700),
	]);
	const variables = [
		["--edge", await art("dither.svg")],
		["--seal", await art("seal.svg")],
		["--frame", await art("frame.svg")],
		["--star", await art("spark.svg")],
		["--charms", await art("icons-charms.svg")],
	].map(([name, uri]) => `${name}:url("${uri}")`);
	return [...faces, await tokensOf("tokens.css"), await tokensOf("surfaces.css"), `:root{${variables.join(";")}}`].join("\n");
};

let loaded: Promise<string> | undefined;

export const sharedStyle = () => (loaded ??= load());

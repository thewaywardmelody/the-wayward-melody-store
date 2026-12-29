export interface Manifest {
	id: string;
	name: Record<string, string>;
	modes?: string[];
	expansions?: Record<string, string[]>;
	shop?: { price?: string; url?: string; accent?: string };
}

export interface Locale {
	summary?: string;
	description?: string;
	data?: Record<string, unknown>;
}

const LANGUAGES: Record<string, string> = { "en-us": "English", "nl-nl": "Nederlands", "pt-br": "Português" };

const COUNTED: Record<string, string> = {
	words: "words",
	prompts: "prompts",
	categories: "categories",
	questions: "questions",
	asks: "questions about the room",
	estimates: "estimates",
	definitions: "definitions",
	jobs: "jobs",
	melodies: "tunes",
	dishes: "dishes",
	dives: "dives",
	contracts: "contracts",
	dials: "dials",
	tracks: "tracks",
	briefs: "briefs",
	stadiums: "stadiums",
	"map-themes": "maps",
	biomes: "biomes",
	shapes: "shapes",
	missionLines: "mission lines",
	"challenge-words": "challenge words",
};

const MOST_COUNTS = 3;

export const joined = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

const sizeOf = (value: unknown) => (typeof value === "object" && value !== null ? Object.keys(value).length : 0);

const countsOf = (data: Record<string, unknown>) =>
	Object.entries(COUNTED)
		.map(([key, word]) => ({ size: sizeOf(data[key]), word }))
		.filter(({ size }) => size > 1)
		.sort((a, b) => b.size - a.size)
		.slice(0, MOST_COUNTS)
		.map(({ size, word }) => `${size} ${word}`);

export const languagesOf = (manifest: Manifest) => Object.keys(manifest.name).map((code) => code.split("-")[0]!);

const expansionLine = (manifest: Manifest) => {
	const count = Object.values(manifest.expansions ?? {}).flat().length;
	if (count === 0) return [];
	return [count === 1 ? "1 expansion" : `${count} expansions`];
};

export const contentsOf = (manifest: Manifest, data: Record<string, unknown>) => [
	...countsOf(data),
	...expansionLine(manifest),
	"One .peerful file to load in the game",
	`In ${joined(Object.keys(manifest.name).map((code) => (LANGUAGES[code] ?? code)))}`,
];

export const textOf = (manifest: Manifest, locale: Locale, games: string[]) =>
	[
		locale.description,
		locale.summary,
		`**In your language:** ${Object.entries(manifest.name)
			.map(([code, name]) => `${LANGUAGES[code] ?? code}: ${name}`)
			.join("; ")}.`,
		`**How to use it:** this pack is for ${joined(games)} on Peerful. Create a game, choose Content packs and pick the downloaded .peerful file.`,
	]
		.filter(Boolean)
		.join("\n\n");

export const priceOf = (manifest: Manifest) => {
	const written = manifest.shop?.price?.match(/^€ ?(\d+(?:[.,]\d{1,2})?)$/)?.[1];
	return written === undefined ? Number.NaN : Number(written.replace(",", "."));
};

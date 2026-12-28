import type { Claims } from "./claims.ts";

export interface Words {
	topic: string;
	audience: string;
	cards: string;
	marketing: string;
}

const list = new Intl.ListFormat("en-GB");
const languageNames = new Intl.DisplayNames("en", { type: "language" });

export const titleOf = (topic: string, audience: string) => `${topic} worksheet maker, ${audience}`;

export const searchTitleOf = (topic: string, audience: string, claims: Claims) =>
	[`${topic} worksheet`, audience, ...(claims.answerKey ? ["with answer key"] : [])].join(", ");

const printLine = ({ print, answerKey }: Claims) => {
	if (!print) return "";
	return answerKey ? "print it right now, answer key included" : "print it right now";
};

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const makerLine = (claims: Claims) => {
	const can = [
		...(claims.newVersions ? ["make new versions"] : []),
		...(claims.present ? ["put it on the classroom screen"] : []),
		...(claims.digital ? ["let students answer on screen and grade what they send back"] : []),
	];
	return can.length === 0 ? "" : `It is a worksheet maker too: ${list.format(can)}.`;
};

const spoken = (codes: string[]) => list.format(codes.map((code) => languageNames.of(code)!));

const offlineLine = ({ offline, languages }: Claims, practiceLanguage: string) =>
	[
		offline ? `Offline, in ${spoken(languages)}, without an account.` : `In ${spoken(languages)}.`,
		...(practiceLanguage === "" ? [] : [`The practice itself stays in ${practiceLanguage}.`]),
	].join(" ");

const openingOf = ({ topic, audience }: Words, claims: Claims, practiceLanguage: string) => {
	const print = printLine(claims);
	const head = `${topic} for ${audience}${print === "" ? "." : `: ${print}.`}`;
	return [capital(head), makerLine(claims), offlineLine(claims, practiceLanguage)].filter((part) => part !== "").join(" ");
};

const paperLine = ({ paper, anyPaper }: Claims) => {
	if (paper === "") return [];
	const printable = `The ready-made PDFs are ${paper}.`;
	if (!anyPaper) return [printable];
	const other = paper === "A4" ? "US Letter" : "A4";
	return [`${printable} For ${other}, print from the browser version, which follows your printer's paper, or print the PDF with "fit to page".`];
};

const contentLines = ({ cards, audience }: Words, claims: Claims) => [
	...(cards === "" ? [] : [`${cards} questions for ${audience}.`]),
	...(claims.grades > 1 ? ["A separate worksheet for every grade in the range."] : []),
	...paperLine(claims),
	...(claims.editable ? ["The worksheet file is yours to edit."] : []),
];

const HOW_TO: Array<[string, (claims: Claims) => boolean]> = [
	["- **Print in seconds.**", (claims) => claims.print],
	["- **Make it your own.**", (claims) => claims.newVersions && claims.offline],
	["- **Present it.**", (claims) => claims.present],
	["- **Assign and grade digitally.**", (claims) => claims.digital],
];

const between = (text: string, start: string, end: string) => text.split(start)[1]?.split(end)[0]?.trim() ?? "";

export const practiceLanguageOf = (marketing: string) => marketing.match(/Practice designed for (\w+) keeps/)?.[1] ?? "";

export const textOfPack = (words: Words, claims: Claims) => {
	const skills = between(words.marketing, "**What students practice**", "**What’s included**");
	if (skills === "") throw new Error(`the description of ${words.topic} has no "What students practice" part`);
	const howTo = words.marketing
		.split("\n")
		.map((line) => line.trim())
		.filter((line) => HOW_TO.some(([start, can]) => line.startsWith(start) && can(claims)));
	return [
		openingOf(words, claims, practiceLanguageOf(words.marketing)),
		"**What students practice**",
		skills,
		"**What you get**",
		contentLines(words, claims).map((line) => `- ${line}`).join("\n"),
		...(howTo.length === 0 ? [] : ["**How to use it**", howTo.join("\n")]),
	].join("\n\n");
};

export const contentsOf = (claims: Claims) => [
	...(claims.print ? [`Ready-made ${claims.paper} worksheet (PDF)`] : []),
	...(claims.answerKey ? ["Answer key (PDF)"] : []),
	"Browser version of the worksheet",
	...(claims.editable ? ["Editable worksheet file"] : []),
	"Guide to opening, editing and printing (PDF)",
];

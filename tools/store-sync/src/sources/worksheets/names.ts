export interface Levels {
	levels: Array<{ curriculae?: { USA?: string } }>;
}

const PREFIXES: Record<string, { subject: string; folder: string }> = {
	ARTS: { subject: "skills", folder: "skills" },
	BIO: { subject: "science", folder: "science" },
	CHEM: { subject: "science", folder: "science" },
	EARTH: { subject: "science", folder: "science" },
	LANGUAGE: { subject: "language", folder: "language" },
	MATH: { subject: "mathematics", folder: "maths" },
	PHYS: { subject: "science", folder: "science" },
	SCIENCE: { subject: "science", folder: "science" },
	SS: { subject: "world", folder: "world" },
	TECH: { subject: "science", folder: "science" },
};

export const describePrefix = (alias: string) => {
	const prefix = alias.split("_")[0]!;
	const known = PREFIXES[prefix];
	if (known === undefined) throw new Error(`${alias}: the prefix "${prefix}" is unknown, add it to names.ts with its subject and shelf`);
	return known;
};

export const topicOf = (alias: string) =>
	alias
		.split("_")
		.slice(1)
		.filter((part) => !/^(K|\d+|UNIVERSITY)$/.test(part))
		.join("-")
		.toLowerCase();

const KINDERGARTEN = 0;
const UNIVERSITY = 13;

const gradeNumber = (grade: string) => (grade === "K" ? KINDERGARTEN : Number(grade));

const lowestGrade = (band: string) => {
	if (band === "Kindergarten") return KINDERGARTEN;
	if (band === "University") return UNIVERSITY;
	const found = band.match(/^Grades? (K|\d+)/);
	if (found === null) throw new Error(`"${band}" is not a grade band`);
	return gradeNumber(found[1]!);
};

const holds = (usa: string, grade: number) => {
	const range = usa.match(/Grade (\d+)--(\d+)/);
	if (range !== null && grade >= Number(range[1]) && grade <= Number(range[2])) return true;
	return grade === KINDERGARTEN && usa.includes("Kindergarten");
};

export const levelOf = (band: string, { levels }: Levels) => {
	const grade = lowestGrade(band);
	if (grade === UNIVERSITY) return levels.length - 1;
	const level = levels.findLastIndex((one) => holds(one.curriculae?.USA ?? "", grade));
	if (level < 0) throw new Error(`no store level holds "${band}"`);
	return level;
};

import type { Item } from "../src/core/types.ts";

const CHARMS = [
	"activity-aid",
	"board-game",
	"boardgame-book",
	"busy-book",
	"educational-puzzle",
	"escape-calendar",
	"hybrid-game",
	"lesson-material",
	"logic-puzzle",
	"musical-album",
	"murder-mystery",
	"novel",
	"novella-interactiva",
	"one-button-game",
	"one-paper-game",
	"printable-escape-kit",
	"digital-escape-kit",
	"puzzle-game",
	"puzzle-pack",
	"trivia-kit",
	"video-game",
	"classroom-game",
	"peerful-game",
	"quiz-adventure",
];

interface Kind {
	kind: string;
	theme: string;
	drop?: RegExp;
	colon?: string;
}

const WORKSHEET: Kind = { kind: "Worksheet", theme: "teaching", drop: / worksheet maker$/ };
const GAME: Kind = { kind: "Game", theme: "games" };
const PUZZLE: Kind = { kind: "Puzzle", theme: "puzzles" };
const ESCAPE: Kind = { kind: "Escape", theme: "escape" };
const QUIZ: Kind = { kind: "Quiz", theme: "quizzes" };
const PACK: Kind = { kind: "Pack", theme: "games", drop: / pack$/, colon: " for " };
const OTHER: Kind = { kind: "Activity", theme: "store" };

const KINDS: Record<string, Kind> = {
	"lesson-material": WORKSHEET,
	"board-game": GAME,
	"hybrid-game": GAME,
	"video-game": GAME,
	"one-button-game": GAME,
	"one-paper-game": GAME,
	"classroom-game": GAME,
	"peerful-game": PACK,
	"educational-puzzle": PUZZLE,
	"logic-puzzle": PUZZLE,
	"puzzle-pack": PUZZLE,
	"puzzle-game": PUZZLE,
	"printable-escape-kit": ESCAPE,
	"digital-escape-kit": ESCAPE,
	"trivia-kit": QUIZ,
	"quiz-adventure": QUIZ,
	novel: { kind: "Story", theme: "stories" },
	"musical-album": { kind: "Music", theme: "music" },
};

const AUDIENCE = /^(.*), ((?:Grades?|Kindergarten|University)\b[^,]*)$/;

export const wordsOf = ({ title, charm = "", level, contents, tag, accent }: Item) => {
	const found = title.match(AUDIENCE);
	const { kind, theme, drop, colon = ": " } = KINDS[charm] ?? OTHER;
	const topic = found?.[1] ?? title;
	return {
		heading: (drop === undefined ? topic : topic.replace(drop, "")).replace(": ", colon),
		kind,
		theme,
		tag: found?.[2] ?? tag ?? `Level ${level}`,
		accent,
		level,
		contents,
		icon: Math.max(0, CHARMS.indexOf(charm)),
	};
};

export type Words = ReturnType<typeof wordsOf>;

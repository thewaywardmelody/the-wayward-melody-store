import { join } from "node:path";
import { tempDir } from "../../test/helpers.ts";
import { zipOf } from "../../test/zip-helpers.ts";

type Paper = [number, number];

const block = (x: number, y: number, width: number, height: number) => `0 0 0 rg ${x} ${y} ${width} ${height} re f`;

export const pagesPdf = (inks: string[], [width, height]: Paper = [595, 842]) => {
	const pages = inks.map((_, at) => `${3 + at * 2} 0 R`).join(" ");
	const bodies = inks.map(
		(ink, at) =>
			`${3 + at * 2} 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${width} ${height}]/Contents ${4 + at * 2} 0 R>>endobj\n${4 + at * 2} 0 obj<</Length ${ink.length}>>stream\n${ink}\nendstream endobj`,
	);
	return `%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[${pages}]/Count ${inks.length}>>endobj\n${bodies.join("\n")}\ntrailer<</Root 1 0 R>>\n%%EOF`;
};

export const FOUR_PAGES = [block(60, 300, 470, 400), block(60, 350, 400, 300), block(60, 200, 470, 560), block(60, 750, 120, 20)];

export const KEY_PAGE = [block(40, 760, 515, 30) + " " + block(40, 620, 200, 100)];

export interface Stub {
	colour?: string;
	play?: boolean;
	broken?: boolean;
	slides?: "wide" | "squeezed";
}

const SLIDES = (width: string) =>
	`<style>.pq-exercise{width:${width}}</style><button class="pq-present">Start presentation</button><button>Next</button>`;

const PAGE = ({ colour = "#1e6fd9", play = true, broken = false, slides }: Stub, language: string) => `<!doctype html><html><head><meta charset="utf-8"><base href="../">
<style>body{font:16px sans-serif;margin:12px}.pq-exercise-card{border:1px solid #999;margin:12px 0;padding:10px}
.pq-config-panel{background:#eee;padding:10px}.pq-widget__layout>div{height:420px;background:${colour};margin-bottom:10px}
header{border-top:4px solid ${colour};padding:10px}svg{display:block}</style></head><body>
<select class="pq-mode-select"><option value="EDITING">Editing</option><option value="TAKING">Taking</option></select>
<header class="pq-print-header"><h1>Sheet in ${language}</h1></header><main></main>
${slides ? SLIDES(slides === "wide" ? "auto" : "40px") : ""}
<script src="./${language}/pq-teachers.min.js"></script>
<script>
const main = document.querySelector("main");
const card = (number) => {
	const node = document.createElement("article");
	node.className = "pq-exercise-card";
	node.innerHTML = '<select class="pq-exercise-mode-select"><option value="test">Test</option><option value="play">Play</option></select><button title="Configure">⚙</button><div class="slot"></div><div class="pq-exercise"><p>Question ' + number + ' in ${language}</p><svg width="300" height="220"><rect width="300" height="220" fill="${colour}"/></svg></div>';
	node.querySelector("button").onclick = () => {
		node.querySelector(".slot").innerHTML = '<div class="pq-config-panel"><details class="pq-config-section"><summary>Exercise type</summary></details><details class="pq-config-section"><summary>Type configuration</summary><p>Task <select><option>Plot</option></select></p></details></div>';
	};
	node.querySelector("select").onchange = (event) => {
		if (event.target.value === "play" && ${play}) node.querySelector(".pq-exercise").innerHTML = '<div class="pq-widget"><div class="pq-widget__layout"><div><input></div><div><button>Go</button></div></div></div>';
	};
	return node;
};
main.append(card(1), card(2));
${broken ? 'console.error("the drawing failed");' : ""}
</script></body></html>`;

const LANGUAGES = ["English", "Dutch", "French", "German", "Spanish"];

export const toolFiles = (stub: Stub = {}) =>
	Object.fromEntries(
		LANGUAGES.flatMap((language) => [
			[`${language}/index.html`, PAGE(stub, language)],
			[`${language}/pq-teachers.min.js`, "window.stub = true;"],
		]),
	);

export const fullZip = async (stub: Stub & { key?: boolean; tool?: boolean } = {}) => {
	const { key = true, tool = true } = stub;
	const path = join(await tempDir(), "p.zip");
	await zipOf(path, {
		"curriculum.txt": "Percent applications",
		"English/printables/worksheet.pdf": pagesPdf(FOUR_PAGES),
		...(key ? { "English/printables/answer-key.pdf": pagesPdf(KEY_PAGE) } : {}),
		...(tool ? toolFiles(stub) : {}),
	});
	return path;
};

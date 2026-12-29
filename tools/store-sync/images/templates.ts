import type { Words } from "./words.ts";

export const SIZE = { width: 720, height: 550 };

export interface Fit {
	sizes: number[];
	part: string;
	fix: string;
}

export interface Picture {
	body: string;
	fit: Fit;
}

const MOST_LINES = 6;

const escaped = (text: string) => text.replace(/[&<>"]/g, (sign) => `&#${sign.charCodeAt(0)};`);

const STYLE = `
*{box-sizing:border-box;margin:0;padding:0}
body{width:${SIZE.width}px;height:${SIZE.height}px;overflow:hidden;position:relative;background:var(--surface);color:var(--text-heading)}
.band{position:absolute;inset:0 0 auto;height:52px;display:flex;align-items:center;justify-content:space-between;padding:0 26px;background:var(--level-bg);color:var(--level-text);font:700 27px/1 var(--font-accent);letter-spacing:.06em;text-transform:uppercase}
.band span{display:flex;align-items:center;gap:12px}
.icon{display:block;mask:var(--charms) var(--at-x) var(--at-y) / 800% 400% no-repeat}
.band .icon{width:36px;height:36px;background:var(--level-text)}
.scene{position:absolute;left:0;top:52px;background:radial-gradient(circle at 50% 45%,var(--glow),var(--cloth) 45%,var(--cloth-deep))}
.edge{position:absolute;left:0;right:0;height:44px;background:var(--surface);mask:var(--edge) 50% 100% / auto 100% repeat-x}
.title{position:absolute;display:flex;align-items:center;justify-content:center;text-align:center;overflow:hidden}
h1{font:400 var(--size)/1.08 var(--font-display);text-wrap:balance}
h1::first-letter{color:var(--initial);font-size:1.18em}
.rule{position:absolute;display:flex;align-items:center;gap:10px}
.rule i{height:2px;flex:1;background:var(--line)}
.rule b{width:14px;height:21px;background:var(--line);mask:var(--star) center / contain no-repeat}
.seal{position:absolute;width:92px;height:92px;background:var(--seal) center / contain no-repeat;filter:drop-shadow(0 6px 8px var(--shade-drop))}

.cover .scene{right:0;height:268px}
.cover .edge{top:276px}
.cover .frame{position:absolute;inset:66px 18px 270px;border:44px solid transparent;border-image:var(--frame) 90 stretch}
.emblem{position:absolute;left:265px;top:76px;width:190px;height:190px;clip-path:var(--shape);background:var(--foil);display:grid;place-items:center}
.emblem::before{content:"";position:absolute;inset:9px;clip-path:var(--shape);background:radial-gradient(circle,var(--cloth),var(--cloth-deep))}
.emblem .icon{position:relative;width:112px;height:112px;background:var(--foil)}
.cover .seal{right:38px;top:262px}
.cover .art{position:absolute;left:135px;top:64px;width:450px;height:248px;object-fit:contain;filter:drop-shadow(0 10px 14px var(--shade-drop))}
.cover .title{left:34px;right:34px;top:332px;height:166px}
.cover .rule{left:190px;right:190px;bottom:22px}

.list .scene{right:0;height:498px;background:radial-gradient(circle at 50% 0,var(--glow),var(--surface) 62%)}
.list .edge{bottom:0;background:var(--cloth)}
.list h2{position:absolute;left:0;right:0;top:72px;text-align:center;font:400 58px/1.1 var(--font-display)}
.list h2::first-letter{color:var(--initial);font-size:1.18em}
.list .rule{left:190px;right:190px;top:150px}
.list .title{left:56px;right:40px;top:180px;height:316px;justify-content:flex-start;text-align:left}
ul{list-style:none;display:grid;gap:.55em;font:400 var(--size)/1.25 var(--font-body);color:var(--text)}
li{display:flex;gap:.6em}
li::before{content:"";flex:none;width:.6em;height:.9em;margin-top:.18em;background:var(--line);mask:var(--star) center / contain no-repeat}

.real .scene{right:0;bottom:0}
.real .sheet{position:absolute;left:34px;top:70px;width:340px;height:462px;display:grid;place-items:center}
.real .sheet img{max-width:100%;max-height:100%;border:3px solid var(--line);box-shadow:0 18px 30px var(--shade-lift);background:var(--cream)}
.real .title{left:396px;right:24px;top:110px;height:330px}
.real .rule{left:430px;right:56px;top:460px}
.real .seal{left:330px;top:444px}
`;

const RULE = `<div class="rule"><b></b><i></i><b></b><i></i><b></b></div>`;

const iconAt = (index: number) => `--at-x:${((index % 8) * 100) / 7}%;--at-y:${(Math.floor(index / 8) * 100) / 3}%`;

const band = ({ kind, tag, level }: Words) =>
	`<header class="band level-${level}"><span><i class="icon"></i>${escaped(kind)}</span><span>${escaped(tag)}</span></header>`;

const HEADING = { part: "title", fix: "make the title shorter where the source sets it" };

const EMBLEM = `<div class="frame"></div><div class="emblem"><i class="icon"></i></div>`;

export const cover = (words: Words, art?: string): Picture => ({
	fit: { sizes: [88, 76, 66, 56, 48], ...HEADING },
	body: `<main class="cover">${band(words)}<div class="scene"></div>${art === undefined ? EMBLEM : `<img class="art" src="${art}" alt="">`}
<div class="edge"></div><div class="seal"></div><div class="title"><h1 class="fitted">${escaped(words.heading)}</h1></div>${RULE}</main>`,
});

export const contents = (words: Words): Picture => ({
	fit: { sizes: [34, 30, 27], part: "contents list", fix: `keep at most ${MOST_LINES} short lines in the contents of the product` },
	body: `<main class="list">${band(words)}<div class="scene"></div><h2>What you get</h2>${RULE}
<div class="title"><ul class="fitted" data-most="${MOST_LINES}">${words.contents.map((line) => `<li><span>${escaped(line)}</span></li>`).join("")}</ul></div><div class="edge"></div></main>`,
});

export const realPage = (words: Words, image: string): Picture => ({
	fit: { sizes: [66, 56, 48, 44], ...HEADING },
	body: `<main class="real">${band(words)}<div class="scene"></div><div class="sheet"><img src="${image}" alt=""></div>
<div class="title"><h1 class="fitted">${escaped(words.heading)}</h1></div>${RULE}<div class="seal"></div></main>`,
});

const ACCENTS: Record<string, string> = {
	lime: "#a8d64f",
	sky: "#5cbdf0",
	violet: "#a78bfa",
	amber: "#f5b342",
	teal: "#3cc7b4",
	blue: "#5b8def",
	rose: "#f2709c",
	coral: "#ff7b6b",
	ice: "#9fe3f0",
	pink: "#f49ac8",
	gold: "#e6c04a",
	red: "#e8564f",
};

const accented = (accent = "") => (ACCENTS[accent] === undefined ? "" : `;--line:${ACCENTS[accent]}`);

export const documentOf = (style: string, words: Words, { body }: Picture) =>
	`<!doctype html><html class="theme-${words.theme}" data-theme="dark" style="${iconAt(words.icon)}${accented(words.accent)}"><head><meta charset="utf-8"><style>${style}
${STYLE}</style></head><body>${body}</body></html>`;

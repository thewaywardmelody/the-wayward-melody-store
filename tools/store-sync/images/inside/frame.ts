import { join } from "node:path";
import { dataUri, FONTS } from "../assets.ts";
import { PACK_SIZE } from "../pack.ts";
import type { Shot } from "./make.ts";

const AREA = { left: 34, top: 140, width: 1012, height: 655 };
const BORDER = 8;
const GAP = 28;
const OVERLAP = 34;
const STAGGER = 30;

export const placedPanels = ({ panels, overlap = false }: Pick<Shot, "panels" | "overlap">) => {
	const between = overlap ? -OVERLAP : GAP;
	const stagger = overlap ? STAGGER : 0;
	const room = AREA.width - between * (panels.length - 1) - 2 * BORDER * panels.length;
	const scale = Math.min(
		room / panels.reduce((sum, panel) => sum + panel.width, 0),
		(AREA.height - 2 * BORDER - stagger) / Math.max(...panels.map((panel) => panel.height)),
	);
	const sizes = panels.map((panel) => ({ width: Math.round(panel.width * scale), height: Math.round(panel.height * scale) }));
	const used = sizes.reduce((sum, size) => sum + size.width + 2 * BORDER, between * (panels.length - 1));
	const tallest = Math.max(...sizes.map((size) => size.height)) + 2 * BORDER + stagger;
	let left = AREA.left + Math.round((AREA.width - used) / 2);
	return sizes.map((size, at) => {
		const top = AREA.top + Math.round((AREA.height - tallest) / 2) + (overlap ? at * stagger : Math.round((tallest - size.height - 2 * BORDER) / 2));
		const placed = { ...size, left, top };
		left += size.width + 2 * BORDER + between;
		return placed;
	});
};

const escaped = (text: string) => text.replace(/[&<>"]/g, (sign) => `&#${sign.charCodeAt(0)};`);

let face: Promise<string> | undefined;

const captionFace = () => (face ??= dataUri(join(FONTS, "SignikaNegative-Bold.woff2")));

export const frameDocument = async (shot: Shot) => {
	const figures = placedPanels(shot).map(
		({ left, top, width, height }, at) =>
			`<figure style="left:${left}px;top:${top}px;width:${width}px;height:${height}px"><img src="data:image/png;base64,${shot.panels[at]!.png}" alt=""></figure>`,
	);
	return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:"Caption";src:url("${await captionFace()}") format("woff2");font-weight:700}
*{margin:0;padding:0}
body{width:${PACK_SIZE.width}px;height:${PACK_SIZE.height}px;overflow:hidden;position:relative;background:linear-gradient(#fff 72%,#eef8e2)}
h1{position:absolute;left:0;right:0;top:24px;height:92px;display:flex;align-items:center;justify-content:center;gap:20px;font:700 68px/1 "Caption";color:#111;white-space:nowrap}
h1 svg{width:66px;height:66px;flex:none}
figure{position:absolute;border:${BORDER}px solid #7ac21f;border-radius:14px;background:#fff;overflow:hidden;box-shadow:0 12px 22px rgb(20 70 10/.22)}
img{display:block;width:100%;height:100%}
</style></head><body><h1><svg viewBox="0 0 40 40"><path d="M6 22l10 11L35 8" fill="none" stroke="#58b414" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>${escaped(shot.caption)}</h1>${figures.join("")}</body></html>`;
};

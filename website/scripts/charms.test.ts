import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";

const site = path.resolve(import.meta.dir, "..");
const read = (file: string) => readFileSync(path.join(site, file), "utf8");

test("the quiz system is described once, in the charm's data", () => {
  const charm = (Bun.TOML.parse(read("data/charms.toml")) as Record<string, Record<string, string>>)["trivia-kit"]!;
  expect(charm.en).toContain("**your preferred page size**");
  expect(charm.nl).toContain("**jouw eigen papierformaat**");
  expect(read("themes/thewaywardmelody-v2/layouts/single.html")).toContain("hugo.Data.charms");
  const repeated = [...new Bun.Glob("content/quizmasters/**/index.md").scanSync(site)].filter((page) => /custom quizzing system|zelfgemaakte \*\*quizsysteem/.test(read(page)));
  expect(repeated).toEqual([]);
});

test("every charm with standard text has it in both languages", () => {
  const charms = Bun.TOML.parse(read("data/charms.toml")) as Record<string, Record<string, string>>;
  for (const name of ["trivia-kit", "one-button-game", "digital-escape-kit", "digital-puzzle-kit"]) {
    expect(charms[name]?.en?.trim()).toBeTruthy();
    expect(charms[name]?.nl?.trim()).toBeTruthy();
  }
});

test("escape rooms and puzzles explain what you get, and a page can opt out", () => {
  const charms = Bun.TOML.parse(read("data/charms.toml")) as Record<string, Record<string, string>>;
  for (const name of ["digital-escape-kit", "digital-puzzle-kit"]) expect(charms[name]!.en!.match(/^\* /gm)!.length).toBeGreaterThanOrEqual(4);
  expect(read("themes/thewaywardmelody-v2/layouts/single.html")).toContain(".Params.charm_text");
  expect(read("content/runaways/level-1/language/a-sound-escape-plan/index.md")).toContain("charm_text: false");
});

test("a shared note is written once and switched on by a page's `notes`", () => {
  const notes = Bun.TOML.parse(read("data/notes.toml")) as Record<string, Record<string, string>>;
  expect(notes["hobby-project"]!.en).toContain('"hobby project"');
  expect(notes["hobby-project"]!.nl).toBeTruthy();
  expect(read("themes/thewaywardmelody-v2/layouts/single.html")).toContain("hugo.Data.notes");
  const pages = [...new Bun.Glob("content/**/index.md").scanSync(site)].map(read);
  expect(pages.filter((page) => page.includes('made long ago as a "hobby project"'))).toEqual([]);
  expect(pages.filter((page) => /^notes: \["hobby-project"\]/m.test(page)).length).toBe(23);
});

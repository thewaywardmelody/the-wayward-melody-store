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

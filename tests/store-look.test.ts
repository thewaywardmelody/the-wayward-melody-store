import { afterAll, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { buildFixture, FREE } from "./fixture/look";

const site = buildFixture(FREE);
afterAll(site.remove);

const read = (address: string) => readFileSync(join(site.public, address, "index.html"), "utf8");
const cards = (html: string) => [...html.matchAll(/<article class="?(?:card|shelf|ticket)[\s\S]*?<\/article>/g)].map(([card]) => card);
const PRODUCT = "/puzzlepages/level-1/language/phoneme-home/";

describe("a product card", () => {
  test("keeps the product's own verse and says what it is, its level and its topic", () => {
    const found = [...cards(read("/")), ...cards(read(PRODUCT))];
    expect(found.length).toBeGreaterThan(3);
    for (const card of found) {
      expect(card).toContain("card-verse");
      expect(card).toContain("card-kind");
      expect(card).toMatch(/level-\d/);
      expect(card).toContain("card-topic");
      expect(card).toContain("data-item-price");
    }
  });

  test("comes in three shapes, the labelled parcel by default", () => {
    const home = read("/");
    for (const shape of ['<article class="card', '<article class="shelf', '<article class="ticket']) expect(home + read(PRODUCT)).toContain(shape);
  });
});

describe("the home page leads the eye", () => {
  const home = read("/");

  test("a hero with sky, flourish and one gold button that shouts", () => {
    for (const part of ["store-hero", "data-sky", "flourish", "button-primary"]) expect(home).toContain(part);
  });

  test("cloth in more than one colour, levels in their colours, no plain boxes for the promises", () => {
    const cloths = new Set([...home.matchAll(/cloth-band (theme-[a-z]+)/g)].map((match) => match[1]));
    expect(cloths.size).toBeGreaterThan(1);
    expect(home).toContain("card-band level-6");
    expect(home).toContain("promises");
    expect(home).not.toContain("home-level-card");
    expect(home).not.toContain('class="home-promise"');
  });
});

describe("the product page leads the eye", () => {
  const page = read(PRODUCT);

  test("its name stands on the cloth of its Faction and buying is framed in gold", () => {
    expect(page).toMatch(/cloth-band theme-puzzles/);
    expect(page).toMatch(/product-buybox framed|framed product-buybox/);
  });
});

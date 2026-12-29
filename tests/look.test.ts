import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { addresses, buildFixture } from "./fixture/look";

const SNAPSHOT = join(import.meta.dir, "fixture", "look-before.json");
const site = buildFixture();
afterAll(site.remove);

const read = (address: string) => readFileSync(join(site.public, address, "index.html"), "utf8");

const attribute = (tag: string, name: string) => tag.match(new RegExp(`${name}=(?:"([^"]*)"|([^\\s>]*))`))?.slice(1).find((value) => value !== undefined);

const prices = (html: string) =>
  [...html.matchAll(/<button[^>]*data-item-price[^>]*>/g)].map(([tag]) => `${attribute(tag, "data-item-id")} ${attribute(tag, "data-item-price")}`);

const shop = () => ({
  addresses: addresses(site.public),
  prices: [...new Set(addresses(site.public).flatMap((address) => prices(read(address))))].sort(),
});

describe("the store keeps its addresses and prices", () => {
  test("the fixture builds", () => {
    expect(site.out).not.toContain("ERROR");
    expect(site.ok).toBe(true);
  });

  test("every address and every price is the same as before the new look", () => {
    if (!existsSync(SNAPSHOT)) writeFileSync(SNAPSHOT, `${JSON.stringify(shop(), null, 2)}\n`);
    const before = JSON.parse(readFileSync(SNAPSHOT, "utf8"));
    expect(before.prices.length).toBeGreaterThan(3);
    expect(shop()).toEqual(before);
  });
});

describe("the home page", () => {
  const stops = () => [...read("/").matchAll(/<li class="?path-stop[\s\S]*?href="?\/([a-z]+)\//g)].map((match) => match[1]);

  test("is a path through the Factions, in order", () => {
    expect(stops()).toEqual(["quizmasters", "puzzlepages"]);
  });

  test("says that the source files come along, and not who made it", () => {
    expect(read("/")).toContain("You also get the editable source files.");
    expect(read("/nl/")).toContain("Je krijgt ook de bewerkbare bronbestanden.");
    expect(read("/")).not.toContain("Made by one person");
  });
});

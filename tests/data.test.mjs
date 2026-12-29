// Checks the places, the languages and the colours.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { problemsWith } from "../docs/js/places.js";
import { merge } from "../tools/add-new-places.mjs";

const text = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const json = async (path) => JSON.parse(await text(path));
const [places, drawings, cities] = await Promise.all(["places", "drawings", "cities"].map((name) => json(`docs/data/${name}.json`)));

test("every place is complete", () => {
  for (const place of places) assert.deepEqual(problemsWith(place, drawings, cities), [], place.id);
  assert.equal(new Set(places.map((place) => place.id)).size, places.length, "two places share an id");
});

test("both languages have the same words", async () => {
  const [en, ja] = [await json("docs/lang/en.json"), await json("docs/lang/ja.json")];
  assert.deepEqual(Object.keys(ja), Object.keys(en));
  for (const key of Object.keys(en)) assert.deepEqual((ja[key].match(/\{\w+\}/g) ?? []).sort(), (en[key].match(/\{\w+\}/g) ?? []).sort(), key);
});

test("every word used in the code is in the language files", async () => {
  const en = await json("docs/lang/en.json");
  const files = [...(await readdir(new URL("../docs/js/", import.meta.url))).map((name) => `docs/js/${name}`), "add-page/form.js"];
  for (const file of files) for (const [, key] of (await text(file)).matchAll(/\bt\("(\w+)"/g)) assert.ok(key in en, `${key} in ${file}`);
});

test("colours are only written down once, by name", async () => {
  const css = (await text("docs/style.css")).replace(/:root \{.*?\n\}/s, "");
  assert.deepEqual(css.match(/#[0-9a-f]{3,8}\b(?!\w)(?=[;\s,)])/gi) ?? [], []);
});

test("a new place joins the list, a broken or double one is refused", () => {
  const fresh = { ...places[0], id: "test-place", name: "Aaa" };
  assert.equal(merge(places, [["a.json", fresh]], drawings, cities).length, places.length + 1);
  assert.throws(() => merge(places, [["a.json", places[0]]], drawings, cities), /already/);
  assert.throws(() => merge(places, [["a.json", { ...fresh, url: "javascript:alert(1)" }]], drawings, cities), /url/);
});

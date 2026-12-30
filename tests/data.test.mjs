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

test("the opening screen has whole rows of eight letters and hides the name once", async () => {
  const rows = [...(await text("docs/index.html")).matchAll(/<p[^>]*>((?:<i>[a-z]<\/i>)+)/g)].map(([, letters]) => letters.replace(/<\/?i>/g, ""));
  assert.equal(rows.length, 10);
  for (const row of rows) assert.equal(row.length, 8, row);
  assert.equal(rows.filter((row) => row === "cachette").length, 1);
});

test("a new place joins the list, a broken or double one is refused", () => {
  const fresh = { ...places[0], id: "test-place", name: "Aaa" };
  assert.equal(merge(places, [["a.json", fresh]], drawings, cities).length, places.length + 1);
  assert.throws(() => merge(places, [["a.json", places[0]]], drawings, cities), /already/);
  assert.throws(() => merge(places, [["a.json", { ...fresh, url: "javascript:alert(1)" }]], drawings, cities), /url/);
});

test("a place can be changed or removed, and only that one", () => {
  const changed = merge(places, [["a.json", { ...places[1], note: "Go early.", change: true }]], drawings, cities);
  assert.equal(changed.length, places.length);
  const one = changed.find((place) => place.id === places[1].id);
  assert.equal(one.note, "Go early.");
  assert.ok(!("change" in one));
  const left = merge(places, [["a.json", { id: places[1].id, remove: true }]], drawings, cities);
  assert.deepEqual(new Set(left.map((place) => place.id)), new Set(places.filter((place) => place !== places[1]).map((place) => place.id)));
  assert.throws(() => merge(places, [["a.json", { id: "nobody", remove: true }]], drawings, cities), /isn't in the list/);
});

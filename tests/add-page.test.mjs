// Checks the lock and the guesses on the add page.
import test from "node:test";
import assert from "node:assert/strict";
import { lock } from "../tools/lock.mjs";
import { unlock } from "../docs/js/unlock.js";
import { makeId, suggestStamp, sameName, nameFromMeetup } from "../docs/js/suggest.js";
import { repoAt } from "../docs/js/config.js";
import { phoneLanguage } from "../docs/js/text.js";
import { cityIn } from "../docs/js/wikidata.js";

test("only the right password opens the add page", async () => {
  const locked = await lock("hidden page", "four random little words");
  assert.ok(!JSON.stringify(locked).includes("hidden"));
  assert.equal(await unlock(locked, "four random little words"), "hidden page");
  assert.equal(await unlock(locked, "four random little word"), null);
});

test("the app starts in the phone's language", () => {
  assert.equal(phoneLanguage(["ja-JP", "en-US"]), "ja");
  assert.equal(phoneLanguage(["en-GB", "ja-JP"]), "en");
  assert.equal(phoneLanguage(["fr-FR", "ja-JP"]), "ja");
  assert.equal(phoneLanguage(["fr-FR"]), "en");
});

test("saving goes to the repo the app runs from, also after a rename", () => {
  assert.equal(repoAt("/places/add/"), "tiramochi/places");
  assert.equal(repoAt("/cachette/add/"), "tiramochi/cachette");
});

test("guesses save typing", () => {
  const cities = { 13105: ["Bunkyo, Tokyo", "東京都文京区"] };
  assert.equal(cityIn(["東京都文京区の神社"], cities), "13105");
  const stamp = suggestStamp({ name: "Nezu Shrine", nameJa: "根津神社", pages: new Set(["sightseeing"]), url: "" }, cities[13105]);
  assert.equal(stamp.word, "根津");
  assert.equal(stamp.drawing, "shrine-gate");
  assert.equal(makeId("Sarabeth’s Café", ["sarabeths-cafe"]), "sarabeths-cafe-2");
  assert.equal(makeId("根津神社", []), "place");
  assert.ok(sameName({ name: "Tokyo Tower" }, { name: "tokyo tower" }));
  assert.equal(nameFromMeetup("https://www.meetup.com/ja-JP/tokyo-hiking/events/"), "Tokyo Hiking");
});

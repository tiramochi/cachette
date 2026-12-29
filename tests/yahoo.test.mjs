// Checks that a place gets its own address and never one from another city.
import test from "node:test";
import assert from "node:assert/strict";
import { questionFor, pickAnswer } from "../docs/js/yahoo.js";

const tower = { search: "東京タワー", city: "13103" };
// Made-up answers, in the shape Yahoo's documentation shows.
const answer = (Name, Address, GovernmentCode) => ({ Name, Property: { Address, GovernmentCode } });

test("asks inside the place's own city, closest name first", () => {
  const question = new URL(questionFor(tower, "cb")).searchParams;
  assert.equal(question.get("ac"), "13103");
  assert.equal(question.get("sort"), "match");
});

test("skips a same-named place in another city", () => {
  assert.equal(pickAnswer([answer("東京タワー", "WRONG", "24201"), answer("東京タワー", "RIGHT", "13103")], tower), "RIGHT");
});

test("prefers the place itself over a shop inside it", () => {
  assert.equal(pickAnswer([answer("カフェ東京タワー店", "SHOP", "13103"), answer("東京 タワー", "RIGHT", "13103")], tower), "RIGHT");
});

test("gives nothing rather than a wrong address", () => {
  assert.equal(pickAnswer([answer("別の店", "WRONG", "13103")], tower), null);
  assert.equal(pickAnswer(null, tower), null);
});

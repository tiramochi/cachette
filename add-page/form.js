// The add page: three steps to make a new place, then GitHub saves it.
// GitHub scrambles this file with the repo secret before it goes online.

import { t, inLanguage } from "../js/text.js";
import { make, button, show, yahooCredit, readData } from "../js/page.js";
import { CATEGORIES, INKS, isMeetupLink } from "../js/places.js";
import { drawStamp } from "../js/stamps.js";
import { findAddress } from "../js/yahoo.js";
import { REPO } from "../js/config.js";
import { searchWikidata } from "../js/wikidata.js";
import { makeId, suggestStamp, sameName, nameFromMeetup } from "../js/suggest.js";

const [places, drawings, cities] = await Promise.all([readData("places"), readData("drawings"), readData("cities")]);

// What has been filled in so far.
let draft;

// Empties the form.
function startOver() {
  draft = { name: "", nameJa: "", city: "", url: "", note: "", address: "", pages: new Set(), stamp: null, touched: false, right: null };
}

// Writes a city the way the list shows it.
const cityName = (code) => (cities[code] ? `${cities[code][0]} ${cities[code][1]}` : "");
const cityCodes = new Map(Object.keys(cities).map((code) => [cityName(code), code]));

// Makes the top line with a back button and the step number.
function top(goBack, step) {
  return make("header", { class: "top" }, button("quiet back", t("back"), goBack), step ? make("span", { class: "quiet" }, t("step", { now: step })) : null);
}

// Makes a label with a text box that remembers what is typed.
function field(id, label, value, onType, settings = {}, tag = "input") {
  const box = make(tag, { id, autocomplete: "off", oninput: () => onType(box.value.trim()), ...settings });
  box.value = value;
  return [make("label", { for: id }, label), box];
}

// Makes the middle of a step. Any change there clears the red message.
function formBody(problem, ...parts) {
  const body = make("div", { class: "form" }, ...parts, problem);
  const clear = () => { problem.textContent = ""; };
  body.addEventListener("input", clear);
  body.addEventListener("click", clear);
  return body;
}

// Step 1: find the place, or go on by hand.
function findStep(direction) {
  startOver();
  const box = make("input", { id: "find", type: "text", autocomplete: "off", enterkeyhint: "search" });
  const go = make("button", { type: "submit", class: "main" }, t("find"));
  const results = make("div", { "aria-live": "polite" });
  const line = make("form", { class: "find-line" }, box, go);

  line.addEventListener("submit", async (event) => {
    event.preventDefault();
    const words = box.value.trim();
    if (!words) return;
    if (isMeetupLink(words)) {
      draft.url = words.split("?")[0];
      draft.name = nameFromMeetup(words);
      draft.nameJa = draft.name;
      return detailsStep("forward");
    }
    results.replaceChildren(make("p", {}, t("finding")));
    try {
      const found = await searchWikidata(words, cities);
      if (!found.length) return results.replaceChildren(make("p", {}, t("nothingFound")));
      results.replaceChildren(make("h2", { class: "label" }, t("foundOnWikidata")), ...found.map(foundCard));
    } catch {
      results.replaceChildren(make("p", {}, t("findFailed")));
    }
  });

  // Makes one search result. A place that's already in the book can't be picked again.
  function foundCard(one) {
    const have = places.find((place) => sameName(place, one));
    return make("button", { type: "button", class: "found", disabled: Boolean(have), onclick: () => { Object.assign(draft, one); detailsStep("forward"); } },
      make("span", {}, make("b", {}, one.name || one.nameJa), [one.name ? one.nameJa : "", cities[one.city]?.[0]].filter(Boolean).join(", ")),
      make("span", { class: "use" }, have ? t("alreadyThere", { name: inLanguage(have, "name") }) : t("useThis")));
  }

  // Starts the form by hand, keeping what was typed.
  function byHand() {
    const words = box.value.trim();
    if (words && !isMeetupLink(words)) draft[/[぀-ヿ一-鿿]/.test(words) ? "nameJa" : "name"] = words;
    detailsStep("forward");
  }

  show(make("div", {}, make("header", { class: "top" }, make("a", { class: "quiet home", href: "../", lang: "ja", "aria-label": t("backToStart") }, "巡り"), make("span", { class: "quiet" }, t("step", { now: 1 }))),
    make("div", { class: "form" }, make("h1", {}, t("whatPlace")), make("label", { for: "find" }, t("nameOrLink")), line, results),
    make("footer", { class: "actions" }, button("second", t("checkAll"), () => checkAllScreen()), button("second dark", t("fillInMyself"), byHand))), direction);
}

// Step 2: names, city, pages, link and note.
function detailsStep(direction) {
  const problem = make("p", { class: "problem", role: "alert" });
  const chips = CATEGORIES.filter((one) => one !== "meetups").map((one) => {
    const chip = button("chip", t(one), () => {
      if (!draft.pages.delete(one)) draft.pages.add(one);
      chip.setAttribute("aria-pressed", draft.pages.has(one));
    }, { "aria-pressed": String(draft.pages.has(one)) });
    return chip;
  });
  const list = make("datalist", { id: "cities" }, ...[...cityCodes.keys()].map((name) => make("option", { value: name })));

  // Checks this step before going on.
  function next() {
    const wrong = !draft.name && !draft.nameJa ? "needName"
      : !draft.city && !isMeetupLink(draft.url) ? "needCity"
      : !draft.pages.size && !isMeetupLink(draft.url) ? "needPage"
      : draft.url && !/^https:\/\/\S+$/.test(draft.url) ? "needLink" : "";
    const have = places.find((place) => sameName(place, draft));
    problem.textContent = wrong ? t(wrong) : have ? t("alreadyThere", { name: inLanguage(have, "name") }) : "";
    if (!problem.textContent) stampStep("forward");
  }

  show(make("div", {}, top(() => findStep("back-in"), 2),
    formBody(problem, make("h1", {}, t("checkDetails")),
      ...field("name", t("englishName"), draft.name, (text) => { draft.name = text; }),
      ...field("nameJa", t("japaneseName"), draft.nameJa, (text) => { draft.nameJa = text; }, { lang: "ja" }),
      ...field("city", t("city"), cityName(draft.city), (text) => { draft.city = cityCodes.get(text) ?? ""; }, { list: "cities", placeholder: t("cityHelp") }), list,
      make("span", { class: "label", id: "pages" }, t("pages")), make("div", { class: "chips", role: "group", "aria-labelledby": "pages" }, ...chips),
      ...field("url", t("link"), draft.url, (text) => { draft.url = text; }, { type: "url", placeholder: "https://" }),
      ...field("note", t("yourNote"), draft.note, (text) => { draft.note = text; }, { placeholder: t("noteHelp") }, "textarea")),
    make("footer", { class: "actions" }, button("main", t("next"), next))), direction);
}

// Step 3: make the stamp, check the address and save.
function stampStep(direction) {
  const suggestion = suggestStamp(draft, cities[draft.city]);
  if (!draft.touched) draft.stamp = suggestion;
  const preview = make("div", {});
  const redraw = () => preview.replaceChildren(drawStamp({ ...draft.stamp, word: draft.stamp.word || "　" }, drawings, true));
  redraw();

  // Makes a row of choices where one is picked.
  function choices(names, now, pick, build) {
    const all = names.map((name) => {
      const choice = build(name);
      choice.setAttribute("aria-pressed", String(name === now));
      choice.addEventListener("click", () => {
        draft.touched = true;
        pick(name);
        all.forEach((one) => one.setAttribute("aria-pressed", String(one === choice)));
        redraw();
      });
      return choice;
    });
    return all;
  }
  const inks = choices(INKS, draft.stamp.ink, (ink) => { draft.stamp.ink = ink; }, (ink) => make("button", { type: "button", class: `ink-pick ink-${ink}`, "aria-label": t(ink) }));
  const names = [draft.stamp.drawing, ...Object.keys(drawings).filter((name) => name !== draft.stamp.drawing)];
  const arts = choices(names, draft.stamp.drawing, (drawing) => { draft.stamp.drawing = drawing; }, (name) => {
    const pick = make("button", { type: "button", class: "drawing-pick", "aria-label": `${t("drawing")}: ${name}` });
    const svg = drawStamp({ ...draft.stamp, drawing: name }, drawings, false);
    svg.setAttribute("viewBox", "22 14 68 64");
    svg.removeAttribute("class");
    svg.querySelector(".edge").remove();
    pick.append(svg);
    return pick;
  });

  const problem = make("p", { class: "problem", role: "alert" });
  const hasSpot = Boolean(draft.city);
  const answer = make("p", { "aria-live": "polite" });
  const typed = make("div", { hidden: draft.right !== false }, ...field("address", t("typeAddress"), draft.address, (text) => { draft.address = text; }, { lang: "ja" }));
  const yes = button("chip", t("yes"), () => decide(true), { "aria-pressed": String(draft.right === true) });
  const no = button("chip", t("no"), () => decide(false), { "aria-pressed": String(draft.right === false) });

  // Remembers whether Yahoo showed the right place.
  function decide(right) {
    draft.right = right;
    yes.setAttribute("aria-pressed", String(right));
    no.setAttribute("aria-pressed", String(!right));
    typed.hidden = right;
  }

  // Asks Yahoo, so the owner sees exactly what visitors will see.
  async function ask() {
    answer.textContent = t("findingAddress");
    const address = await findAddress({ search: draft.nameJa || draft.name, city: draft.city });
    answer.textContent = address ?? t("noAddress");
    yes.disabled = !address;
    if (!address) decide(false);
  }
  if (hasSpot) ask();

  // Checks this step and opens GitHub with the finished place.
  function save() {
    const wrong = !draft.stamp.word ? "needWord" : hasSpot && draft.right !== true && !draft.address ? "needAddress" : "";
    problem.textContent = wrong ? t(wrong) : "";
    if (wrong) return;
    const place = finishedPlace();
    const address = `https://github.com/${REPO}/new/main?${new URLSearchParams({ filename: `new-places/${place.id}.json`, value: `${JSON.stringify(place, null, 2)}\n` })}`;
    window.open(address, "_blank", "noopener");
  }

  show(make("div", {}, top(() => detailsStep("back-in"), 3),
    formBody(problem, make("h1", {}, t("makeStamp")),
      make("div", { class: "stamp-maker" }, preview, make("div", {},
        ...field("word", t("wordOnStamp"), draft.stamp.word, (text) => { draft.touched = true; draft.stamp.word = text; redraw(); }, { lang: "ja", maxlength: 4 }),
        make("div", { class: "inks", role: "group", "aria-label": t("inkColour") }, ...inks))),
      make("div", { class: "drawings", role: "group", "aria-label": t("drawing") }, ...arts),
      hasSpot ? make("div", { class: "preview" }, make("h2", {}, t("whatVisitorsSee")), answer, make("p", { class: "label" }, t("rightPlace")), make("div", { class: "chips" }, yes, no), typed) : null),
    make("footer", { class: "actions" }, button("main", t("saveOnGitHub"), save)),
    hasSpot ? make("div", { class: "credit" }, yahooCredit()) : null), direction);
}

// Puts everything together the way places.json wants it. Yahoo's answer is never part of it.
function finishedPlace() {
  const city = cities[draft.city];
  const name = draft.name || draft.nameJa;
  const place = {
    id: makeId(name, places.map((one) => one.id)), name, nameJa: draft.nameJa || draft.name,
    area: city?.[0] ?? "Japan", areaJa: city?.[1] ?? "日本", categories: [...draft.pages],
  };
  if (draft.url) place.url = draft.url;
  if (draft.city) place.city = draft.city;
  if (draft.city && draft.right === true) place.search = draft.nameJa || draft.name;
  else if (draft.address) place.address = draft.address;
  const ja = /[぀-ヿ一-鿿]/.test(draft.note);
  return { ...place, stamp: draft.stamp, note: ja ? "" : draft.note, noteJa: ja ? draft.note : "" };
}

// Asks Yahoo for every place, one after another, and shows only right or wrong.
async function checkAllScreen() {
  const count = make("p", { "aria-live": "polite" });
  const list = make("ul", { class: "checks" });
  const screen = make("div", {}, top(() => findStep("back-in")), make("div", { class: "form" }, make("h1", {}, t("checkAll")), count, list), make("div", { class: "credit" }, yahooCredit()));
  show(screen, "forward");
  let good = 0;
  let bad = 0;
  for (const [number, place] of places.entries()) {
    if (!screen.isConnected) return;
    count.textContent = t("checkingAll", { now: number + 1, all: places.length });
    let result = place.address ? "checkTyped" : "checkNone";
    if (!place.address && place.search) {
      result = (await findAddress(place)) ? "checkRight" : "checkWrong";
      result === "checkRight" ? good++ : bad++;
      await new Promise((rest) => setTimeout(rest, 300));
    }
    list.append(make("li", {}, make("b", {}, inLanguage(place, "name")), make("span", { class: { checkRight: "right", checkWrong: "wrong" }[result] }, t(result))));
  }
  count.textContent = t("checkedAll", { good, bad });
}

findStep();

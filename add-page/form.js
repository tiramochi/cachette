// The add page: a list of all places, to add, change or remove one. GitHub saves it.
// GitHub scrambles this file with the repo secret before it goes online.

import { t, inLanguage } from "../js/text.js";
import { make, button, homeLink, outsideLink, show, yahooCredit, readData } from "../js/page.js";
import { CATEGORIES, INKS, isMeetupLink } from "../js/places.js";
import { drawStamp } from "../js/stamps.js";
import { findAddress, plain } from "../js/yahoo.js";
import { REPO } from "../js/config.js";
import { searchWikidata } from "../js/wikidata.js";
import { makeId, suggestStamp, sameName, nameFromMeetup } from "../js/suggest.js";

let [places, drawings, cities] = await Promise.all([readData("places"), readData("drawings"), readData("cities")]);

// What has been filled in so far.
let draft;

// Empties the form.
function startOver() {
  draft = { name: "", nameJa: "", city: "", url: "", note: "", address: "", pages: new Set(), stamp: null, touched: false, right: null, old: null };
}

// Fills the form with a place that's already in the app.
function startFrom(place) {
  draft = {
    name: place.name, nameJa: place.nameJa ?? "", city: place.city ?? "", url: place.url ?? "", note: inLanguage(place, "note"), address: place.address ?? "",
    pages: new Set(place.categories), stamp: { ...place.stamp }, touched: true, right: place.address ? false : place.search ? true : null, old: place,
  };
}

// Finds a place that already has this name. The place being changed doesn't count.
const twin = () => places.find((place) => place !== draft.old && sameName(place, draft));

// Gives the words Yahoo should look for. Some places have special ones, and those stay.
function searchWords() {
  const { old } = draft;
  return old?.search && old.search !== old.nameJa ? old.search : draft.nameJa || draft.name;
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

// The first screen: every place, with a way to change it.
function listScreen(direction) {
  const list = make("div", { class: "your-places" });
  const box = make("input", { type: "search", "aria-label": t("findYours"), placeholder: t("findYours"), oninput: () => draw(box.value) });

  // Shows the places that fit what is typed.
  function draw(words) {
    const fits = places.filter((place) => !plain(words) || [place.name, place.nameJa, place.area, place.areaJa].some((text) => plain(text).includes(plain(words))));
    list.replaceChildren(...fits.map((place) => make("button", { type: "button", class: "your-place", onclick: () => { startFrom(place); detailsStep("forward"); } },
      drawStamp({ ...place.stamp, word: "" }, drawings, true), make("span", {}, make("b", {}, inLanguage(place, "name")), inLanguage(place, "area")), make("i", {}, t("change")))));
    if (!fits.length) list.append(make("p", { class: "form" }, t("noneMatch")));
  }
  draw("");

  show(make("div", {}, make("header", { class: "top" }, homeLink("../", t("backToStart"))),
    make("div", { class: "form" }, make("h1", {}, t("yourPlaces")), box, list),
    make("footer", { class: "actions stay" }, button("main", t("addTitle"), () => findStep("forward")), button("second", t("checkAll"), checkAllScreen))), direction);
}

// Asks before removing a place.
function removeScreen() {
  const { old } = draft;
  show(make("div", {}, top(() => detailsStep("back-in")),
    make("div", { class: "form ask" }, drawStamp(old.stamp, drawings, true), make("h1", {}, t("removeAsk", { name: inLanguage(old, "name") })), make("p", {}, t("removeInfo"))),
    make("footer", { class: "actions" }, button("main danger", t("removeOnGitHub"), () => sendToGitHub({ id: old.id, remove: true })), button("second dark", t("keepIt"), () => detailsStep("back-in")))), "forward");
}

// Opens GitHub's "new file" page, already filled in, and explains the last tap.
function sendToGitHub(content) {
  const address = `https://github.com/${REPO}/new/main?${new URLSearchParams({ filename: `new-places/${content.id}.json`, value: `${JSON.stringify(content, null, 2)}\n` })}`;
  window.open(address, "_blank", "noopener");
  // Goes back to the list with the newest places.
  async function goBack() {
    places = await readData("places").catch(() => places);
    listScreen("back-in");
  }
  show(make("div", {}, make("header", { class: "top" }, homeLink("../", t("backToStart"))),
    make("div", { class: "form ask" }, make("h1", {}, t("oneMoreTap")), make("p", {}, t("commitInfo"))),
    make("footer", { class: "actions" }, button("main", t("backToPlaces"), goBack), outsideLink("second", t("openGitHub"), address))), "forward");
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

  show(make("div", {}, top(() => listScreen("back-in"), 1),
    make("div", { class: "form" }, make("h1", {}, t("whatPlace")), make("label", { for: "find" }, t("nameOrLink")), line, results),
    make("footer", { class: "actions" }, button("second dark", t("fillInMyself"), byHand))), direction);
}

// Step 2: names, city, pages, link and note. Also the screen to change a place.
function detailsStep(direction) {
  const { old } = draft;
  const problem = make("p", { class: "problem", role: "alert" });
  const chips = CATEGORIES.filter((one) => one !== "meetups").map((one) => {
    const chip = button("chip", t(one), () => {
      if (!draft.pages.delete(one)) draft.pages.add(one);
      chip.setAttribute("aria-pressed", draft.pages.has(one));
    }, { "aria-pressed": String(draft.pages.has(one)) });
    return chip;
  });
  const list = make("datalist", { id: "cities" }, ...[...cityCodes.keys()].map((name) => make("option", { value: name })));

  // Checks this step. True when everything needed is there.
  function isFine() {
    const wrong = !draft.name && !draft.nameJa ? "needName"
      : !draft.city && !isMeetupLink(draft.url) ? "needCity"
      : !draft.pages.size && !isMeetupLink(draft.url) ? "needPage"
      : draft.url && !/^https:\/\/\S+$/.test(draft.url) ? "needLink" : "";
    const have = twin();
    problem.textContent = wrong ? t(wrong) : have ? t("alreadyThere", { name: inLanguage(have, "name") }) : "";
    return !problem.textContent;
  }

  // Goes on to the stamp and the address.
  const next = () => { if (isFine()) stampStep("forward"); };

  // Saves a change. A new name or city means Yahoo's address must be looked at first.
  function saveChange() {
    if (!isFine()) return;
    if (draft.address) draft.right = false;
    else if (draft.city && (draft.city !== old.city || searchWords() !== old.search)) { draft.right = null; return stampStep("forward"); }
    else draft.right = draft.city ? true : null;
    const place = finishedPlace();
    if (JSON.stringify(place) === JSON.stringify(old)) { problem.textContent = t("nothingChanged"); return; }
    sendToGitHub({ ...place, change: true });
  }

  show(make("div", {}, old ? top(() => listScreen("back-in")) : top(() => findStep("back-in"), 2),
    formBody(problem, old ? make("div", { class: "change-top" }, make("h1", {}, inLanguage(old, "name")), make("button", { type: "button", onclick: next }, t("changeStamp"), drawStamp(draft.stamp, drawings, true))) : make("h1", {}, t("checkDetails")),
      ...field("name", t("englishName"), draft.name, (text) => { draft.name = text; }),
      ...field("nameJa", t("japaneseName"), draft.nameJa, (text) => { draft.nameJa = text; }, { lang: "ja" }),
      ...field("city", t("city"), cityName(draft.city), (text) => { draft.city = cityCodes.get(text) ?? ""; }, { list: "cities", placeholder: t("cityHelp") }), list,
      ...(old && old.city ? field("address", t("ownAddress"), draft.address, (text) => { draft.address = text; }, { lang: "ja" }) : []),
      make("span", { class: "label", id: "pages" }, t("pages")), make("div", { class: "chips", role: "group", "aria-labelledby": "pages" }, ...chips),
      ...field("url", t("link"), draft.url, (text) => { draft.url = text; }, { type: "url", placeholder: "https://" }),
      ...field("note", t("yourNote"), draft.note, (text) => { draft.note = text; }, { placeholder: t("noteHelp") }, "textarea")),
    make("footer", { class: "actions" }, ...(old ? [button("main", t("saveOnGitHub"), saveChange), button("second danger", t("removePlace"), removeScreen)] : [button("main", t("next"), next)]))), direction);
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
    const address = await findAddress({ search: searchWords(), city: draft.city });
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
    sendToGitHub(draft.old ? { ...finishedPlace(), change: true } : finishedPlace());
  }

  show(make("div", {}, top(() => detailsStep("back-in"), draft.old ? 0 : 3),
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
  const { old } = draft;
  const city = cities[draft.city];
  const name = draft.name || draft.nameJa;
  const sameCity = old && draft.city === (old.city ?? "");
  const place = {
    id: old?.id ?? makeId(name, places.map((one) => one.id)), name, nameJa: draft.nameJa || draft.name,
    area: sameCity ? old.area : city?.[0] ?? "Japan", areaJa: sameCity ? old.areaJa : city?.[1] ?? "日本", categories: CATEGORIES.filter((one) => draft.pages.has(one)),
  };
  if (draft.url) place.url = draft.url;
  if (draft.city) place.city = draft.city;
  if (draft.city && draft.right === true) place.search = searchWords();
  else if (draft.address) place.address = draft.address;
  return { ...place, stamp: draft.stamp, ...finishedNotes() };
}

// Puts the note under its own language. A note that wasn't touched stays as it was.
function finishedNotes() {
  const { old, note } = draft;
  if (old && note === inLanguage(old, "note")) return { note: old.note ?? "", noteJa: old.noteJa ?? "" };
  if (!note) return { note: "", noteJa: "" };
  return /[぀-ヿ一-鿿]/.test(note) ? { note: old?.note ?? "", noteJa: note } : { note, noteJa: old?.noteJa ?? "" };
}

// Asks Yahoo for every place, one after another, and shows only right or wrong.
async function checkAllScreen() {
  const count = make("p", { "aria-live": "polite" });
  const list = make("ul", { class: "checks" });
  const screen = make("div", {}, top(() => listScreen("back-in")), make("div", { class: "form" }, make("h1", {}, t("checkAll")), count, list), make("div", { class: "credit" }, yahooCredit()));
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

listScreen();

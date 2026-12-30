// The app itself: three screens (all pages, one page, one place) and moving between them.

import { t, language, startLanguage, pickLanguage, inLanguage } from "./text.js";
import { make, button, homeLink, outsideLink, say, show, yahooCredit, readData } from "./page.js";
import { CATEGORIES, placesIn, mapLink, isMeetupLink } from "./places.js";
import { loadStamps, isInked, switchStamp, drawStamp, drawTiny, saveCopy, loadCopy } from "./stamps.js";
import { findAddress } from "./yahoo.js";
import { playOpening } from "./opening.js";

let places = [];
let drawings = {};
let depth = 0;
let suggested = null;

// Switches between English and Japanese.
function languageButton() {
  return button("quiet", t("otherLanguage"), async () => {
    await pickLanguage(language === "ja" ? "en" : "ja");
    openScreen();
  });
}

// Makes the back button, with an arrow.
function backButton(text, address) {
  return make("a", { class: "quiet back", href: address }, text);
}

// Counts how many of these places are stamped.
const countInked = (list) => list.filter((place) => isInked(place.id)).length;

// Suggests a place that isn't stamped yet. "Another" picks a different one.
function suggest(other = false) {
  const left = places.filter((place) => !isInked(place.id));
  if (!other && left.includes(suggested)) return suggested;
  const choices = left.filter((place) => place !== suggested);
  suggested = choices[Math.floor(Math.random() * choices.length)] ?? left[0] ?? null;
  return suggested;
}

// The top of screen 1: where to go next.
function nextUp() {
  const box = make("div", { class: "next-up", "aria-live": "polite" });
  // Shows one suggestion.
  function draw(other) {
    const place = suggest(other);
    const category = CATEGORIES.find((one) => placesIn([place], one).length);
    box.replaceChildren(
      make("a", { class: "suggestion", href: `#/${category}/${place.id}` }, drawStamp(place.stamp, drawings, false),
        make("span", {}, make("b", {}, inLanguage(place, "name")), inLanguage(place, "area"))),
      button("second small", t("another"), () => draw(true)));
  }
  draw(false);
  return box;
}

// The key: shows what a sketch and a coloured stamp mean.
function key() {
  return make("div", { class: "key" },
    make("span", {}, drawTiny({ drawing: "shrine-gate", ink: "green" }, drawings, false), t("notBeenYet")),
    make("span", {}, drawTiny({ drawing: "island", ink: "indigo" }, drawings, true), t("beenThere")));
}

// Tells how many sketches are left on a page.
function sketchesLeft(list) {
  const left = list.length - countInked(list);
  return t(left > 1 ? "sketchesLeft" : left === 1 ? "sketchLeft" : "allInked", { left });
}

// Screen 1: all pages of the book.
function contentsScreen() {
  const rows = CATEGORIES.map((category) => {
    const list = placesIn(places, category);
    const tiny = list.map((place) => drawTiny(place.stamp, drawings, isInked(place.id)));
    return make("a", { class: "row", href: `#/${category}` },
      make("span", { class: "row-words" }, make("span", { class: "row-name" }, t(category)), make("span", { class: "tinies" }, ...tiny)),
      make("span", {}, t("stampedCount", { done: countInked(list), all: list.length })));
  });
  const allDone = countInked(places) === places.length;
  return make("div", { class: "contents" },
    make("header", { class: "cover" }, make("h1", {}, t(allDone ? "allFound" : "whereNext")), languageButton()),
    allDone ? make("p", { class: "total" }, t("stampedTotal", { done: places.length, all: places.length })) : nextUp(),
    key(),
    make("nav", { class: "rows" }, ...rows),
    make("footer", { class: "actions" }, button("main", t("saveCopy"), saveCopy), button("second", t("loadCopy"), () => loadCopy(openScreen))));
}

// Screen 2: one page with its stamps.
function pageScreen(category) {
  const list = placesIn(places, category);
  const next = CATEGORIES[(CATEGORIES.indexOf(category) + 1) % CATEGORIES.length];
  const stamps = list.map((place) => make("a", { class: "stamp-link", href: `#/${category}/${place.id}` },
    drawStamp(place.stamp, drawings, isInked(place.id)),
    make("span", {}, inLanguage(place, "name")),
    make("span", { class: "only-read" }, t(isInked(place.id) ? "stamped" : "notStamped"))));
  return make("div", { class: "page" },
    make("header", { class: "top" }, backButton(t("allPages"), "#/"), languageButton()),
    make("div", { class: "page-title" }, make("h1", {}, t(category)), make("span", {}, t("stampedCount", { done: countInked(list), all: list.length })), make("p", {}, sketchesLeft(list))),
    make("div", { class: "stamps" }, ...stamps),
    make("footer", { class: "next" }, make("span", {}, t("nextPage")), make("a", { class: "main", href: `#/${next}` }, t(next))));
}

// Copies an address and says so.
async function copyAddress(address) {
  try { await navigator.clipboard.writeText(address); say(t("copied")); } catch { window.prompt(t("copyAddress"), address); }
}

// Shows the address: ours if we typed one, otherwise Yahoo's, asked just now.
async function fillAddress(place, line, copy) {
  let address = place.address;
  if (!address && place.search) {
    line.textContent = t("findingAddress");
    address = await findAddress(place);
  }
  line.textContent = address || t("noAddress");
  copy.hidden = !address;
  copy.onclick = () => copyAddress(address);
}

// Screen 3: one place with its big stamp.
function placeScreen(category, place) {
  const big = make("div", { class: "big-stamp" });
  const press = button("press", "", () => { switchStamp(place.id); drawBig(); });
  // Draws the stamp again after it's pressed or taken off.
  function drawBig() {
    const on = isInked(place.id);
    big.replaceChildren(drawStamp(place.stamp, drawings, on, t(on ? "stamped" : "notStamped")));
    press.textContent = t(on ? "takeStampOff" : "stampIt");
    press.className = `press ink-${place.stamp.ink} ${on ? "on" : ""}`;
  }
  drawBig();

  const hasSpot = Boolean(place.address || place.search);
  const line = make("p", { class: "address", "aria-live": "polite" });
  const copy = button("second dark", t("copyAddress"), null, { hidden: true });
  if (hasSpot) fillAddress(place, line, copy);
  const link = place.url ? outsideLink(hasSpot ? "second dark" : "main dark", t(isMeetupLink(place.url) ? "openMeetup" : "openWebsite"), place.url) : null;
  const note = inLanguage(place, "note");
  return make("div", { class: "place" },
    make("header", { class: "top" }, backButton(t(category), `#/${category}`), homeLink("#/", t("backToStart"))),
    big, press,
    make("div", { class: "about" },
      make("h1", {}, inLanguage(place, "name")),
      make("p", {}, inLanguage(place, "area")),
      hasSpot ? line : null,
      note ? make("p", { class: "note" }, note) : null),
    make("footer", { class: "actions" }, hasSpot ? outsideLink("main dark", t("openMap"), mapLink(place)) : null, hasSpot ? copy : null, link),
    place.search && !place.address ? make("div", { class: "credit" }, yahooCredit()) : null);
}

// Reads the address bar and opens the right screen.
function openScreen() {
  const [, category, id] = location.hash.split("/");
  const place = places.find((one) => one.id === id);
  const newDepth = !CATEGORIES.includes(category) ? 0 : place ? 2 : 1;
  const direction = newDepth > depth ? "forward" : newDepth < depth ? "back-in" : "";
  depth = newDepth;
  show(depth === 0 ? contentsScreen() : depth === 1 ? pageScreen(category) : placeScreen(category, place), direction);
  window.scrollTo(0, 0);
}

// Starts the app.
async function start() {
  try {
    await startLanguage();
    [places, drawings] = await Promise.all([readData("places"), readData("drawings")]);
  } catch {
    show(make("div", { class: "trouble" }, make("p", {}, t("cantLoad")), button("main", t("tryAgain"), () => location.reload())));
    return;
  }
  // Links from the old site looked like ?category=restaurants.
  const old = new URLSearchParams(location.search).get("category");
  if (old) history.replaceState(null, "", CATEGORIES.includes(old) ? `./#/${old}` : "./");
  loadStamps();
  window.addEventListener("hashchange", openScreen);
  openScreen();
}

playOpening(start());

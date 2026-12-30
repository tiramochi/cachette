// The stamps: drawing them, and remembering which ones are inked on this phone.

import { t } from "./text.js";
import { make, say } from "./page.js";

// These names come from the app's old name. Changing them would lose people's stamps.
const PLACE_TO_SAVE = "meguri-stamps";
const SVG = "http://www.w3.org/2000/svg";
let inked = new Set();

// Reads the inked stamps from this phone.
export function loadStamps() {
  try {
    inked = new Set(JSON.parse(localStorage.getItem(PLACE_TO_SAVE) ?? "[]"));
  } catch {
    inked = new Set();
  }
}

// Saves the inked stamps on this phone.
function keepStamps() {
  try { localStorage.setItem(PLACE_TO_SAVE, JSON.stringify([...inked])); } catch { say(t("cantSave")); }
}

export const isInked = (id) => inked.has(id);

// Inks a stamp, or takes it off again.
export function switchStamp(id) {
  if (!inked.delete(id)) inked.add(id);
  keepStamps();
}

// Makes one part of a drawing.
function part(name, settings) {
  const element = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(settings)) element.setAttribute(key, value);
  return element;
}

// Draws a tiny stamp for the first page: a grey sketch, or solid colour once you've been.
export function drawTiny(stamp, drawings, isOn) {
  const svg = part("svg", { viewBox: "0 0 112 112", class: `tiny ink-${stamp.ink} ${isOn ? "on" : "off"}`, "aria-hidden": "true" });
  svg.append(part("circle", { cx: 56, cy: 56, r: 51, class: "edge" }), part("path", { d: drawings[stamp.drawing], class: "art" }));
  return svg;
}

// Draws a stamp: full colour when inked, a grey pencil sketch when not.
export function drawStamp(stamp, drawings, isOn, label = "") {
  const svg = part("svg", { viewBox: "0 0 112 112", class: `stamp ink-${stamp.ink} ${isOn ? "on" : "off"}` });
  if (label) { svg.setAttribute("role", "img"); svg.setAttribute("aria-label", label); } else svg.setAttribute("aria-hidden", "true");
  if (isOn) svg.style.setProperty("--tilt", `${stamp.tilt}deg`);
  svg.append(part("circle", { cx: 56, cy: 56, r: 52, class: "edge" }));
  if (isOn) svg.append(part("circle", { cx: 56, cy: 56, r: 45, class: "inner" }));
  // A sketch has no word under it, so it sits a little lower.
  svg.append(part("path", { d: drawings[stamp.drawing], class: "art", transform: isOn ? "" : "translate(0 8)" }));
  if (isOn) {
    const word = part("text", { x: 56, y: 90, "text-anchor": "middle", class: [...stamp.word].length > 3 ? "word long" : "word" });
    word.textContent = stamp.word;
    svg.append(word);
  }
  return svg;
}

// Downloads a small file with all inked stamps.
export function saveCopy() {
  const file = new Blob([JSON.stringify({ app: "meguri", stamps: [...inked] }, null, 2)], { type: "application/json" });
  const address = URL.createObjectURL(file);
  const link = make("a", { href: address, download: "cachette-stamps.json" });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(address), 10000);
}

// Asks for a saved copy and adds its stamps to the ones already here.
export function loadCopy(whenDone) {
  const picker = make("input", { type: "file", accept: ".json,application/json" });
  picker.addEventListener("change", async () => {
    try {
      const copy = JSON.parse(await picker.files[0].text());
      if (copy.app !== "meguri" || !Array.isArray(copy.stamps)) throw new Error("not a copy");
      copy.stamps.filter((id) => typeof id === "string").forEach((id) => inked.add(id));
      keepStamps();
      whenDone();
      say(t("copyLoaded"));
    } catch {
      say(t("copyBroken"));
    }
  });
  picker.click();
}

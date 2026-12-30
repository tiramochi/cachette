// Languages: follows the phone's language, until someone picks one in the app.

let words = {};
export let language = "en";

const SAVED = "cachette-language";

// Finds the first of the phone's languages that the app knows. English when it knows none.
export function phoneLanguage(languages) {
  const known = languages.map((one) => one.toLowerCase().split("-")[0]).find((one) => one === "ja" || one === "en");
  return known ?? "en";
}

// Starts with the language picked in the app, or else the phone's language.
export async function startLanguage() {
  let picked = null;
  try { picked = localStorage.getItem(SAVED); } catch { /* storage is off */ }
  await useLanguage(picked === "ja" || picked === "en" ? picked : phoneLanguage(navigator.languages ?? [navigator.language]));
}

// Switches the language because someone asked for it, and remembers that.
export async function pickLanguage(code) {
  await useLanguage(code);
  try { localStorage.setItem(SAVED, code); } catch { /* storage is off */ }
}

// Loads one language file and switches to it.
export async function useLanguage(code) {
  const answer = await fetch(new URL(`../lang/${code}.json`, import.meta.url));
  if (!answer.ok) throw new Error("language file missing");
  words = await answer.json();
  language = code;
  document.documentElement.lang = code;
}

// Gives the text for a key and fills in its {numbers} and {names}.
export function t(key, values = {}) {
  return (words[key] ?? key).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");
}

// Gives a place's name, area or note in the current language.
export function inLanguage(place, field) {
  const ja = place[`${field}Ja`];
  return (language === "ja" ? ja || place[field] : place[field] || ja) || "";
}

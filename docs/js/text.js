// Languages: loads the words from docs/lang and remembers which language was picked.

let words = {};
export let language = "en";

// Picks the saved language, or the phone's own language the first time.
export async function startLanguage() {
  let saved = null;
  try { saved = localStorage.getItem("meguri-language"); } catch { /* storage is off */ }
  const phone = navigator.language.startsWith("ja") ? "ja" : "en";
  await useLanguage(saved === "ja" || saved === "en" ? saved : phone);
}

// Loads one language file and switches to it.
export async function useLanguage(code) {
  const answer = await fetch(new URL(`../lang/${code}.json`, import.meta.url));
  if (!answer.ok) throw new Error("language file missing");
  words = await answer.json();
  language = code;
  document.documentElement.lang = code;
  try { localStorage.setItem("meguri-language", code); } catch { /* storage is off */ }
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

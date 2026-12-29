// Asks Yahoo! JAPAN for the address of one place, live.
// Yahoo's rules don't allow saving its answers, so nothing here may be stored.

import { YAHOO_APP_ID } from "./config.js";

const SEARCH = "https://map.yahooapis.jp/search/local/V1/localSearch";

// Builds the question: only inside the place's own city, with the closest name first.
export function questionFor(place, callback) {
  const question = new URLSearchParams({
    appid: YAHOO_APP_ID, query: place.search, ac: place.city, sort: "match", results: "20", output: "json", callback,
  });
  return `${SEARCH}?${question}`;
}

// Makes two spellings of the same name equal: ＡＢ Ｃ・店 becomes abc店.
export function plain(name) {
  return String(name ?? "").normalize("NFKC").toLowerCase().replace(/[\s・･.,'’\-‐–—&＆()（）「」]/g, "");
}

// Picks the answer that is really this place, or null. A missing address is better than a wrong one.
export function pickAnswer(answers, place) {
  const wanted = plain(place.search);
  const scored = (answers ?? []).flatMap((answer) => {
    const name = plain(answer?.Name);
    const address = answer?.Property?.Address;
    const city = answer?.Property?.GovernmentCode;
    if (!name || !wanted || !address || (city && city !== place.city)) return [];
    if (name === wanted) return [{ address, score: 0 }];
    if (name.startsWith(wanted) || wanted.startsWith(name)) return [{ address, score: 1 + Math.abs(name.length - wanted.length) }];
    if (name.includes(wanted)) return [{ address, score: 100 + name.length }];
    return [];
  });
  scored.sort((a, b) => a.score - b.score);
  return scored[0]?.address ?? null;
}

// Loads Yahoo's answer. Yahoo only answers browsers through a script tag, so that's what this uses.
function ask(place) {
  return new Promise((done) => {
    const callback = `yahoo${Date.now()}${Math.floor(Math.random() * 1e6)}`;
    const script = document.createElement("script");
    const finish = (answers) => {
      clearTimeout(timer);
      script.remove();
      // A late answer after the time limit must not cause an error.
      window[callback] = () => delete window[callback];
      done(answers);
    };
    const timer = setTimeout(() => finish(null), 8000);
    window[callback] = (data) => { finish(data?.Feature ?? []); delete window[callback]; };
    script.onerror = () => finish(null);
    script.src = questionFor(place, callback);
    document.head.append(script);
  });
}

// Gives the address of a place, or null when Yahoo doesn't know it.
export async function findAddress(place) {
  if (!place.search || !place.city) return null;
  return pickAnswer(await ask(place), place);
}

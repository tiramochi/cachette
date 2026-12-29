// Small guesses that save typing on the add page. The owner can change all of them.

import { plain } from "./yahoo.js";
import { isMeetupLink } from "./places.js";

// Which drawing fits which word in a name.
const DRAWINGS = [
  [/神社|神宮|大社|稲荷|shrine|jingu/i, "shrine-gate"], [/寺|院$|temple/i, "temple"], [/公園|庭園|garden|park/i, "trees"],
  [/温泉|銭湯|onsen|spa\b/i, "onsen"], [/湖|lake/i, "lake"], [/島|island/i, "island"], [/山|岳|mount|mt\./i, "mountain"],
  [/橋|川|bridge|river/i, "bridge"], [/塔|タワー|tower/i, "tower"], [/ラーメン|そば|うどん|ramen|noodle|soba|udon/i, "noodles"],
  [/焼肉|焼鳥|yakiniku|grill|bbq/i, "grill"], [/カフェ|喫茶|珈琲|コーヒー|cafe|café|coffee/i, "coffee"], [/ホテル|旅館|hotel|ryokan/i, "bed"],
  [/バー|\bbar\b/i, "cocktail"], [/駅|station/i, "drum-gate"], [/サイクリング|自転車|cycl/i, "bicycle"],
];

// What to use when the name says nothing.
const BY_PAGE = {
  sightseeing: ["star", "red"], restaurants: ["noodles", "red"], nightlife: ["cocktail", "purple"],
  shopping: ["bag", "indigo"], experiences: ["star", "green"], hobbies: ["star", "green"],
};

// Suggests a stamp from the names, the city and the pages.
export function suggestStamp(draft, city) {
  const names = `${draft.nameJa} ${draft.name}`;
  const [pageDrawing, ink] = BY_PAGE[[...draft.pages][0]] ?? (isMeetupLink(draft.url) ? ["people", "purple"] : ["star", "indigo"]);
  const drawing = DRAWINGS.find(([words]) => words.test(names))?.[1] ?? pageDrawing;
  const short = /^[一-鿿々]{4,6}$/.test(draft.nameJa) ? draft.nameJa.replace(/(神社|公園|温泉|大社|神宮)$/, "") : draft.nameJa;
  const town = city?.[1].replace(/^(東京都|北海道|京都府|大阪府|.{2,3}県)/, "").replace(/^.+?[市郡](?=.)/, "").replace(/[市区町村]$/, "") ?? "";
  const word = short && [...short].length <= 4 ? short : [...town].slice(0, 4).join("");
  return { word: word || "日本", drawing, ink, tilt: ([...names].length % 13) - 6 || 4 };
}

// Makes the file name of a place: "Nezu Shrine" becomes "nezu-shrine".
export function makeId(name, taken) {
  const base = name.normalize("NFKD").replace(/[\u0300-\u036f'’]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "") || "place";
  let id = base;
  for (let number = 2; taken.includes(id); number++) id = `${base}-${number}`;
  return id;
}

// Tells whether two places have the same name.
export function sameName(one, other) {
  const names = [one.name, one.nameJa].map(plain).filter(Boolean);
  return [other.name, other.nameJa].map(plain).filter(Boolean).some((name) => names.includes(name));
}

// Reads a name out of a Meetup link: ".../tokyo-hiking/" becomes "Tokyo Hiking".
export function nameFromMeetup(link) {
  const slug = new URL(link).pathname.split("/").filter((part) => part && !/^[a-z]{2}-[A-Z]{2}$/.test(part))[0] ?? "";
  return decodeURIComponent(slug).replace(/-+/g, " ").trim().replace(/(^|\s)\S/g, (letter) => letter.toUpperCase()).slice(0, 80);
}

// Everything about the list of places that doesn't need a screen.

export const CATEGORIES = ["sightseeing", "restaurants", "nightlife", "shopping", "experiences", "hobbies", "meetups"];
export const INKS = ["red", "indigo", "green", "purple", "ink"];

// Tells whether a link goes to Meetup.
export function isMeetupLink(link) {
  try {
    const host = new URL(link).hostname;
    return host === "meetup.com" || host.endsWith(".meetup.com");
  } catch {
    return false;
  }
}

// Gives the places of one category. A Meetup link puts a place under "meetups" by itself.
export function placesIn(places, category) {
  if (category === "meetups") return places.filter((place) => isMeetupLink(place.url));
  return places.filter((place) => place.categories.includes(category));
}

// Makes a Google Maps search for a place, from our own names only.
export function mapLink(place) {
  const words = place.address || `${place.nameJa || place.name} ${place.areaJa || place.area}`;
  const search = place.address ? `${place.nameJa || place.name} ${words}` : words;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(search)}`;
}

// Finds everything wrong with one place. An empty list means it's fine.
export function problemsWith(place, drawings, cities) {
  const problems = [];
  const text = (field, longest, needed) => {
    const value = place[field];
    if (value === undefined && !needed) return;
    if (typeof value !== "string" || value.length > longest || (needed && !value.trim())) problems.push(field);
  };
  if (!/^[a-z0-9][a-z0-9-]{0,79}$/.test(place.id ?? "")) problems.push("id");
  text("name", 80, true);
  text("nameJa", 80);
  text("area", 80, true);
  text("areaJa", 80);
  text("search", 80);
  text("address", 160);
  text("note", 600);
  text("noteJa", 600);
  const pages = place.categories;
  if (!Array.isArray(pages) || (!pages.length && !isMeetupLink(place.url)) || pages.some((c) => !CATEGORIES.includes(c) || c === "meetups")) problems.push("categories");
  if (place.url !== undefined && !/^https:\/\/[^\s]+$/.test(place.url)) problems.push("url");
  if (place.city !== undefined && !Object.hasOwn(cities, place.city)) problems.push("city");
  if (place.search && !place.city) problems.push("search needs a city");
  const stamp = place.stamp ?? {};
  if (typeof stamp.word !== "string" || !stamp.word.trim() || [...stamp.word].length > 4) problems.push("stamp word");
  if (!Object.hasOwn(drawings, stamp.drawing ?? "")) problems.push("stamp drawing");
  if (!INKS.includes(stamp.ink)) problems.push("stamp ink");
  if (typeof stamp.tilt !== "number" || Math.abs(stamp.tilt) > 10) problems.push("stamp tilt");
  return problems;
}

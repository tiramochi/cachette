// Takes what the add page saved in new-places/ and puts it into docs/data/places.json:
// a new place, a change to a place, or a place to remove.

import { readFile, writeFile, readdir, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { problemsWith } from "../docs/js/places.js";

// Reads a JSON file of the repo.
const read = async (address) => JSON.parse(await readFile(address, "utf8"));

// Adds, changes or removes places. Stops when one has a problem, so the site never breaks.
export function merge(places, fresh, drawings, cities) {
  const all = [...places];
  for (const [file, { change, remove, ...place }] of fresh) {
    const spot = all.findIndex((one) => one.id === place.id);
    const problems = remove === true ? [] : problemsWith(place, drawings, cities);
    if ((change || remove) && spot < 0) problems.push(`"${place.id}" isn't in the list`);
    if (!change && !remove && spot >= 0) problems.push(`"${place.id}" is already in the list`);
    if (problems.length) throw new Error(`${file}: ${problems.join(", ")}`);
    if (remove === true) all.splice(spot, 1);
    else if (change) all[spot] = place;
    else all.push(place);
  }
  return all.sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
}

// Does the moving.
async function main() {
  const folder = new URL("../new-places/", import.meta.url);
  const list = new URL("../docs/data/places.json", import.meta.url);
  const files = (await readdir(folder)).filter((name) => name.endsWith(".json")).sort();
  if (!files.length) return console.log("No new places.");
  const fresh = await Promise.all(files.map(async (name) => [name, await read(new URL(encodeURIComponent(name), folder))]));
  const data = (name) => read(new URL(`../docs/data/${name}.json`, import.meta.url));
  const all = merge(await data("places"), fresh, await data("drawings"), await data("cities"));
  await writeFile(list, `${JSON.stringify(all, null, 2)}\n`);
  await Promise.all(files.map((name) => rm(new URL(encodeURIComponent(name), folder))));
  console.log(`Done: ${files.join(", ")}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();

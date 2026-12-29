// Moves every new place from new-places/ into docs/data/places.json.
// Runs on GitHub after you save a place from the add page.

import { readFile, writeFile, readdir, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { problemsWith } from "../docs/js/places.js";

// Reads a JSON file of the repo.
const read = async (address) => JSON.parse(await readFile(address, "utf8"));

// Adds the new places to the list. Stops when one has a problem, so the site never breaks.
export function merge(places, fresh, drawings, cities) {
  const all = [...places];
  for (const [file, place] of fresh) {
    const problems = problemsWith(place, drawings, cities);
    if (all.some((one) => one.id === place.id)) problems.push(`"${place.id}" is already in the list`);
    if (problems.length) throw new Error(`${file}: ${problems.join(", ")}`);
    all.push(place);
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
  console.log(`Added ${files.join(", ")}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();

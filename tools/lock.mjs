// Scrambles the add page with the password from the repo secret ADD_PAGE_PASSWORD.
// Runs on GitHub every time the site is published.

import { readFile, writeFile, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { keyFrom } from "../docs/js/unlock.js";

const ROUNDS = 600_000;
const SHORTEST = 12;
const text = (bytes) => Buffer.from(bytes).toString("base64");

// Scrambles a text so only the password brings it back.
export async function lock(secret, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const start = crypto.getRandomValues(new Uint8Array(12));
  const key = await keyFrom(password, salt, ROUNDS, "encrypt");
  const hidden = await crypto.subtle.encrypt({ name: "AES-GCM", iv: start }, key, new TextEncoder().encode(secret));
  return { salt: text(salt), start: text(start), rounds: ROUNDS, text: text(new Uint8Array(hidden)) };
}

// Writes the scrambled page, or leaves the add page closed when there's no good password.
async function main() {
  const target = new URL("../docs/add/locked.json", import.meta.url);
  const password = process.env.ADD_PAGE_PASSWORD?.trim() ?? "";
  if (password.length < SHORTEST) {
    await rm(target, { force: true });
    console.log(`::warning::The add page stays closed: the secret ADD_PAGE_PASSWORD ${password ? `is shorter than ${SHORTEST} characters` : "isn't set"}.`);
    return;
  }
  const page = await readFile(new URL("../add-page/form.js", import.meta.url), "utf8");
  await writeFile(target, JSON.stringify(await lock(page, password)));
  console.log("The add page is locked and ready.");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();

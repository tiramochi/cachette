// The password screen in front of the add page.

import { t, startLanguage } from "./text.js";
import { make, show } from "./page.js";
import { unlock } from "./unlock.js";

// Gets the scrambled add page. It's missing until the repo secret is set.
async function getLocked() {
  const answer = await fetch("locked.json", { cache: "no-store" });
  return answer.ok ? answer.json() : null;
}

// Starts the unscrambled add page.
function run(code) {
  document.body.append(make("script", { type: "module" }, code));
}

// Shows the password box, or says that there's no password yet.
async function start() {
  await startLanguage();
  document.title = `巡り ${t("addTitle")}`;
  const locked = await getLocked().catch(() => null);
  const home = make("header", { class: "top" }, make("a", { class: "quiet home", href: "../", lang: "ja", "aria-label": t("backToStart") }, "巡り"));
  if (!locked) {
    show(make("div", {}, home, make("div", { class: "form lock" }, make("h1", {}, t("addTitle")), make("p", {}, t("addNotReady")))));
    return;
  }
  const box = make("input", { id: "password", type: "password", autocomplete: "current-password", required: true });
  const open = make("button", { type: "submit", class: "main" }, t("open"));
  const problem = make("p", { class: "problem", role: "alert" });
  const form = make("form", { class: "form lock" },
    make("h1", {}, t("addTitle")), make("p", {}, t("addLocked")),
    make("input", { type: "text", name: "username", value: "meguri", autocomplete: "username", hidden: true }),
    make("label", { for: "password" }, t("password")), box, open, problem);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    open.disabled = true;
    open.textContent = t("opening");
    problem.textContent = "";
    const code = await unlock(locked, box.value.trim());
    if (code) return run(code);
    open.disabled = false;
    open.textContent = t("open");
    problem.textContent = t("wrongPassword");
    box.select();
  });
  show(make("div", {}, home, form));
}

start();

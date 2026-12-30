// Small helpers for building the screens.

// Makes one element. Text is always added as plain text, never as code.
export function make(tag, settings = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(settings)) {
    if (value === undefined || value === null || value === false) continue;
    if (name.startsWith("on")) element.addEventListener(name.slice(2), value);
    else element.setAttribute(name, value === true ? "" : value);
  }
  element.append(...children.filter((child) => child !== null && child !== undefined));
  return element;
}

// Makes a button.
export function button(className, text, onclick, settings = {}) {
  return make("button", { type: "button", class: className, onclick, ...settings }, text);
}

// Makes the way home: a small house.
export function homeLink(address, label) {
  const link = make("a", { class: "quiet home", href: address, "aria-label": label });
  link.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 3l9 8M6 9v11h12V9"/></svg>';
  return link;
}

// Makes a link that opens in a new tab.
export function outsideLink(className, text, address) {
  return make("a", { class: className, href: address, target: "_blank", rel: "noopener noreferrer" }, text);
}

// Shows a short message at the bottom for a few seconds.
export function say(text) {
  const box = document.getElementById("message");
  box.textContent = text;
  box.classList.add("shown");
  clearTimeout(say.timer);
  say.timer = setTimeout(() => box.classList.remove("shown"), 3500);
}

// Swaps the screen. "forward" slides in from the right, "back" from the left.
export function show(screen, direction = "") {
  const app = document.getElementById("app");
  screen.classList.add("screen");
  if (direction) screen.classList.add(direction);
  app.replaceChildren(screen);
}

// Copies Yahoo's own credit line out of the page. Yahoo asks for it wherever its data is shown.
export function yahooCredit() {
  return document.getElementById("yahoo-credit").content.cloneNode(true);
}

// Reads one of the app's data files. "no-cache" asks if there's a newer one, so changes show up at once.
export async function readData(name) {
  const answer = await fetch(new URL(`../data/${name}.json`, import.meta.url), { cache: "no-cache" });
  if (!answer.ok) throw new Error(`${name} didn't load`);
  return answer.json();
}

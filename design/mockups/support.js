// Lets the mockups in this folder open in a browser, without the design tool they were drawn in.
// Each mockup is a template with {{names}} and a small class that fills them in.

// The base every mockup's class builds on.
class DCLogic {
  constructor(props) { this.props = props; this.state = {}; }
  setState(change) { Object.assign(this.state, change); this.redraw?.(); }
}

// Looks up a name such as "place.ink" in the values.
const lookUp = (path, values) => path.trim().split(".").reduce((value, key) => value?.[key], values);
const ONE = /^\s*\{\{([^}]+)\}\}\s*$/;

// Fills the {{names}} in a text. A text that is only one {{name}} keeps its real value.
function fill(text, values) {
  const only = ONE.exec(text);
  if (only) return only[1].trim() === "true" ? true : only[1].trim() === "false" ? false : lookUp(only[1], values);
  return text.replace(/\{\{([^}]+)\}\}/g, (_, path) => lookUp(path, values) ?? "");
}

// Turns one piece of the template into real page elements.
function build(node, values) {
  if (node.nodeType === Node.TEXT_NODE) return [document.createTextNode(String(fill(node.data, values) ?? ""))];
  if (node.nodeType !== Node.ELEMENT_NODE) return [];
  const name = node.localName;
  const inside = (more = {}) => [...node.childNodes].flatMap((child) => build(child, { ...values, ...more }));
  if (name === "sc-if") return fill(node.getAttribute("value"), values) ? inside() : [];
  if (name === "sc-for") return (fill(node.getAttribute("list"), values) ?? []).flatMap((item, $index) => inside({ [node.getAttribute("as")]: item, $index }));
  if (name === "dc-import") return [placeFor(node, values)];
  const element = document.createElementNS(node.namespaceURI, name);
  element.actions = {};
  for (const { name: key, value } of node.attributes) {
    const filled = fill(value, values);
    if (key.startsWith("on")) element.actions[key.slice(2)] = filled;
    else if (filled !== undefined && filled !== null) element.setAttribute(key, filled);
  }
  element.append(...inside());
  return [element];
}

// Makes the spot where another mockup is shown inside this one.
function placeFor(node, values) {
  const spot = document.createElement("div");
  spot.style.display = "contents";
  spot.props = {};
  for (const { name, value } of node.attributes) if (name !== "hint-size") spot.props[name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase())] = fill(value, values);
  spot.file = spot.props.name;
  return spot;
}

// Changes the page to the new drawing, but keeps elements that stay, so movements play.
function change(old, fresh) {
  if (old.file && old.file === fresh.file) return;
  if (old.nodeType !== fresh.nodeType || old.nodeName !== fresh.nodeName || old.file !== fresh.file) return old.replaceWith(fresh);
  if (old.nodeType === Node.TEXT_NODE) { if (old.data !== fresh.data) old.data = fresh.data; return; }
  old.actions = fresh.actions;
  for (const { name } of [...old.attributes]) if (!fresh.hasAttribute(name)) old.removeAttribute(name);
  for (const { name, value } of fresh.attributes) if (old.getAttribute(name) !== value) old.setAttribute(name, value);
  changeAll(old, [...fresh.childNodes]);
}

// Does the same for everything inside an element.
function changeAll(parent, fresh) {
  const old = [...parent.childNodes];
  fresh.forEach((node, i) => (old[i] ? change(old[i], node) : parent.append(node)));
  old.slice(fresh.length).forEach((node) => node.remove());
}

// Starts one mockup inside an element.
async function start(source, spot, props) {
  const page = source.querySelector("x-dc").cloneNode(true);
  const helmet = page.querySelector("helmet");
  document.head.append(...[...helmet.children].map((one) => document.importNode(one, true)));
  helmet.remove();
  const code = source.querySelector("script[data-dc-script]").textContent;
  const mockup = new (new Function("DCLogic", `${code}; return Component;`)(DCLogic))(props);
  mockup.redraw = () => {
    changeAll(spot, [...page.childNodes].flatMap((node) => build(node, mockup.renderVals())));
    for (const inner of spot.querySelectorAll("div")) if (inner.file && !inner.started) { inner.started = true; open(inner); }
  };
  mockup.redraw();
  mockup.componentDidMount?.();
}

// Loads a mockup that is shown inside another one.
async function open(spot) {
  const text = await (await fetch(`${spot.file}.dc.html`)).text();
  await start(new DOMParser().parseFromString(text, "text/html"), spot, spot.props);
}

// Passes taps and moves on to the mockup's own actions.
function passOn(event) {
  for (let element = event.target; element; element = element.parentElement) {
    const action = element.actions?.[event.type];
    if (typeof action === "function") return action(new Proxy(event, { get: (target, key) => (key === "currentTarget" ? element : typeof target[key] === "function" ? target[key].bind(target) : target[key]) }));
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const spot = document.createElement("div");
  await start(document, spot, {});
  document.querySelector("x-dc").replaceWith(spot);
  for (const type of ["click", "pointermove"]) document.addEventListener(type, passOn);
  document.body.dataset.ready = "yes";
});

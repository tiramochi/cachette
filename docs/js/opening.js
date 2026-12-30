// The opening screen: shows the word search for a moment, then slides it away.

const SHOW_FOR = 850;
const LEAVE_IN = 520;

// Waits a number of milliseconds.
const wait = (time) => new Promise((done) => setTimeout(done, time));

// Takes the opening screen away once the app is ready. A tap skips the wait.
export async function playOpening(ready) {
  const opening = document.getElementById("opening");
  const tap = new Promise((done) => opening.addEventListener("click", done, { once: true }));
  await Promise.all([ready, Promise.race([wait(SHOW_FOR), tap])]);
  opening.classList.add("leaving");
  await wait(LEAVE_IN);
  opening.remove();
}

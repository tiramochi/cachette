// Unscrambles the add page with the password. tools/lock.mjs does the scrambling.

// Turns the password into a key. The many rounds make guessing slow.
export async function keyFrom(password, salt, rounds, use) {
  const words = await crypto.subtle.importKey("raw", new TextEncoder().encode(password.normalize("NFKC")), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: rounds }, words, { name: "AES-GCM", length: 256 }, false, [use]);
}

// Turns text like "3q2+7w==" back into bytes.
const bytes = (text) => Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0));

// Gives the hidden text, or null when the password is wrong.
export async function unlock(locked, password) {
  const key = await keyFrom(password, bytes(locked.salt), locked.rounds, "decrypt");
  try {
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(locked.start) }, key, bytes(locked.text)));
  } catch {
    return null;
  }
}

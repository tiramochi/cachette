// The settings of the app.

// Yahoo sees this ID in every visitor's request, so it can't be hidden. It is not a password.
export const YAHOO_APP_ID = "dmVyPTIwMjUwNyZpZD1IZWpTRHZONHhsJmhhc2g9TXpNNFpUVTNOemczWWpsa05Ua3daZw";

// Where new places are saved. The repo has the same name as the first part of the web address,
// so this stays right when the repo is renamed.
export const repoAt = (path) => `tiramochi/${path.split("/")[1] || "cachette"}`;
export const REPO = repoAt(globalThis.location?.pathname ?? "/");

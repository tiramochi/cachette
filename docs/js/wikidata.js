// Looks places up on Wikidata, a free encyclopedia of facts. Its facts may be saved.

const WIKIDATA = "https://www.wikidata.org/w/api.php";
const JAPAN = "Q17";

// Asks Wikidata one question.
async function ask(question) {
  const answer = await fetch(`${WIKIDATA}?${new URLSearchParams({ format: "json", origin: "*", ...question })}`);
  if (!answer.ok) throw new Error("Wikidata didn't answer");
  return answer.json();
}

// Lists what a fact points at, such as the country or the city.
const facts = (item, fact) => (item.claims?.[fact] ?? []).map((one) => one.mainsnak?.datavalue?.value?.id).filter(Boolean);

// Finds the city whose full Japanese name is in one of these texts. The longest name wins.
export function cityIn(texts, cities) {
  let best = "";
  for (const [code, [, name]] of Object.entries(cities)) {
    if (texts.some((text) => text?.includes(name)) && name.length > (cities[best]?.[1].length ?? 0)) best = code;
  }
  return best;
}

// Searches for places in Japan and fills in the names and city.
export async function searchWikidata(words, cities) {
  const language = /[぀-ヿ一-鿿]/.test(words) ? "ja" : "en";
  const { search = [] } = await ask({ action: "wbsearchentities", search: words, language, limit: "6" });
  if (!search.length) return [];
  const { entities } = await ask({ action: "wbgetentities", ids: search.map((one) => one.id).join("|"), props: "labels|descriptions|claims", languages: "en|ja" });
  const items = search.map((one) => entities[one.id]).filter((item) => facts(item, "P17").includes(JAPAN)).slice(0, 4);
  const areaIds = [...new Set(items.flatMap((item) => facts(item, "P131")))].slice(0, 50);
  const areas = areaIds.length ? (await ask({ action: "wbgetentities", ids: areaIds.join("|"), props: "labels|descriptions", languages: "ja" })).entities : {};
  return items.map((item) => {
    const nameJa = item.labels?.ja?.value ?? "";
    // "東京都の区" next to "文京区" gives "東京都文京区".
    const joined = facts(item, "P131").flatMap((id) => {
      const label = areas[id]?.labels?.ja?.value ?? "";
      const prefecture = /^(東京都|北海道|京都府|大阪府|.{2,3}県)/.exec(areas[id]?.descriptions?.ja?.value ?? "")?.[0] ?? "";
      return [label, prefecture + label];
    });
    return { name: item.labels?.en?.value ?? "", nameJa, city: cityIn([item.descriptions?.ja?.value, ...joined], cities) };
  });
}

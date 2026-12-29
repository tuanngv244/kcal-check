import catalog from "../../data/catalog.json";
import { languages, translator, type Lang } from "./i18n";
export type { Lang } from "./i18n";
export type Unit = [string, string, number, string?, string?];
export type Food = Record<Lang, string> & {
  id: string;
  cat: string;
  kcal: number;
  source: string;
  units: Unit[];
  parts?: [string, number][];
};
export type Entry = { id: string; qty: number; unit: number };
export type Meal = {
  id: string;
  completed: boolean;
  name: string;
  day: string | null;
  slot: number;
  total: number;
  zone: string;
  items: (Entry & { food: Food })[];
};
export const lookup = new Map((catalog as Food[]).map((f) => [f.id, f]));
const featured = [
  "vn57",
  "vn62",
  "168878",
  "173424",
  "171534",
  "173944",
  "170379",
  "171890",
  "dish001",
  "dish026",
  "dish049",
  "dish261",
  "dish151",
  "dish127",
  "dish028",
  "dish074",
];
export const foods = [
  ...featured.map((id) => lookup.get(id)!),
  ...Array.from(lookup.values()).filter((f) => !featured.includes(f.id)),
];
export const recipe = (f: Food) => f.cat === "vn" || !!f.parts;
export const units = (f: Food): Unit[] =>
  recipe(f) ? f.units : [...f.units, ["g", "g", 1], ["oz", "oz", 28.349523125]];
export const label = (unit: Unit, l: Lang) => translator(l)(unit[0], unit[1]);
export function initial(f: Food): Entry {
  const grams =
    !f.units.length ||
    ["veg", "other"].includes(f.cat) ||
    ["171534", "175168", "168482"].includes(f.id);
  return { id: f.id, qty: grams ? 100 : 1, unit: grams ? f.units.length : 0 };
}
export function amount(e: Entry, f = lookup.get(e.id)!) {
  return e.qty * units(f)[e.unit][2];
}
export function kcal(e: Entry, f = lookup.get(e.id)!) {
  return (amount(e, f) * f.kcal) / (recipe(f) ? 1 : 100);
}
export const display = (k: number) =>
  k > 0 && k < 1 ? "<1" : String(Math.round(k + 1e-9));
export const total = (items: Entry[]) => items.reduce((a, b) => a + kcal(b), 0);
export function valid(e: Entry) {
  const f = lookup.get(e.id);
  return (
    !!f &&
    !!units(f)[e.unit] &&
    Number.isInteger(e.unit) &&
    Number.isFinite(e.qty) &&
    e.qty >= 0 &&
    amount(e, f) <= (recipe(f) ? 100 : 20000)
  );
}
export const clean = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/(\p{Script=Latin})\p{M}+/gu, "$1")
    .normalize("NFC")
    .replace(/đ/g, "d")
    .trim();
const aliases: Record<string, string> = {
  "170379": "sup lo xanh broccoli",
  "173944": "chuoi tieu",
  "168878": "com trang chin rice",
  "168409": "dua chuot",
  "169124": "thom khom",
  "170073": "cu san",
  "169998": "bap",
  "169999": "bap",
  "171705": "trai bo",
  "172451": "dau hu",
  "172475": "dau hu",
  "168393": "muop dang",
  "167759": "sapo che",
  "169997": "ngo ri",
  "171890": "ca phe da cafe",
  "173424": "trung luoc egg",
  dish001: "com tam suon trung",
  dish006: "com rang tom",
  dish007: "com chien trung",
  dish049: "nem ran cha gio",
  dish051: "xoi dau xanh",
  dish092: "dau hu nhoi thit",
  dish120: "pho mai chien",
  dish126: "caramen banh flan",
  dish152: "kimbap",
  dish153: "tokbokki topokki",
  dish251: "cafe sua da ca phe nau da",
  dish261: "tra sua tran chau boba",
  dish262: "tra sua tran chau duong den",
  dish270: "tra quat",
  dish287: "nuoc ep thom khom",
};
const locales = Object.keys(languages) as Lang[];
const index = foods.map((f) => [
  ...locales.map((l) => clean(f[l])),
  aliases[f.id] || "",
]);
export function searchFoods(query: string) {
  const term = clean(query);
  if (!term) return foods;
  const words = term.split(/\s+/);
  const exact: Food[] = [],
    matches: Food[] = [];
  for (const [i, names] of index.entries()) {
    if (names.includes(term)) exact.push(foods[i]);
    else if (
      names.some((name) =>
        words.every((word) =>
          /^[a-z]/.test(word)
            ? name.startsWith(word) || name.includes(" " + word)
            : name.includes(word),
        ),
      )
    )
      matches.push(foods[i]);
  }
  return [...exact, ...matches];
}
export const usdaUrl = (id: string) =>
  "https://fdc.nal.usda.gov/food-details/" + id + "/nutrients";
export function sourceUrl(f: Food) {
  if (f.parts) return "https://fdc.nal.usda.gov/download-datasets/";
  return recipe(f)
    ? "https://www.scribd.com/document/1033311128/Dinh-du-o-ng-thu-c-ha-nh"
    : usdaUrl(f.id);
}

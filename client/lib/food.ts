import catalog from "../../data/catalog.json";
export type Lang = "vi" | "en";
export type Unit = [string, string, number, string?, string?];
export type Food = {
  id: string;
  vi: string;
  en: string;
  cat: string;
  kcal: number;
  source: string;
  units: Unit[];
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
export const foods = catalog as Food[];
export const lookup = new Map(foods.map((f) => [f.id, f]));
export const recipe = (f: Food) => f.cat === "vn";
export const units = (f: Food): Unit[] =>
  recipe(f) ? f.units : [...f.units, ["g", "g", 1], ["oz", "oz", 28.349523125]];
export const label = (unit: Unit, l: Lang) => unit[l === "vi" ? 0 : 1];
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
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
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
};
export const index = foods.map((f) =>
  clean([f.vi, f.en, aliases[f.id]].join(" ")),
);
export function sourceUrl(f: Food) {
  return recipe(f)
    ? "https://www.scribd.com/document/1033311128/Dinh-du-o-ng-thu-c-ha-nh"
    : "https://fdc.nal.usda.gov/food-details/" + f.id + "/nutrients";
}

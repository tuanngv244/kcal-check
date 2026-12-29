import { foods, lookup } from "./food";

export const wheelLimit = 10;

export function localDay(date = new Date()) {
  return (
    date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate()
  );
}

export function dailyDishes(day: number) {
  // Shuffle the prepared dishes with a local calendar seed so reloads agree.
  const dishes = foods.filter((f) => f.cat === "vn");
  let seed = day;
  for (let i = dishes.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 2 ** 32) * (i + 1));
    [dishes[i], dishes[j]] = [dishes[j], dishes[i]];
  }
  return dishes.slice(0, wheelLimit);
}

export function wheelSelection(ids: unknown): string[] {
  if (!Array.isArray(ids)) return [];
  const valid = [...new Set(ids.filter((id) => lookup.has(id)))];
  return valid.length >= 2 ? valid.slice(0, wheelLimit) : [];
}

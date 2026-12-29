import { translator } from "./i18n";
import { type Entry, type Lang, lookup, total } from "./food";

import milestones from "./lines.json";

export type Mood = "pick" | "praise" | "tease";
type Line = (typeof milestones)[number] & { mood: Mood };

export function crossing(before: Entry[], after: Entry[]): Line | undefined {
  const a = total(before),
    b = total(after);
  const reached = milestones.findLast(({ kcal }) => a < kcal && kcal <= b);
  if (reached)
    return { ...reached, mood: reached.kcal <= 600 ? "praise" : "tease" };
}
export function comment(items: Entry[], l: Lang) {
  const selected = items.filter((e) => e.qty > 0).map((e) => lookup.get(e.id)!);
  const t = translator(l);
  if (!selected.length)
    return t(
      "Chọn món đi, Kalo lo phần toán!",
      "You pick the food, Kalo does the math!",
    );
  if (selected.every((f) => f.cat === "drink"))
    return t(
      "Kalo cất đũa, lấy ống hút đây!",
      "Time to swap my chopsticks for a straw!",
    );
  if (selected.length >= 5)
    return t("Tớ phải kê thêm bàn rồi!", "Time to get a bigger table!");
  if (selected.some((f) => f.id === "vn57"))
    return t(
      "Thơm mùi phở rồi! Có hành không nhỉ?",
      "Smells like pho! Shall we add scallions?",
    );
  if (selected.length > 1)
    return t(
      "Cả hội đã lên đĩa, Kalo cộng xong rồi!",
      "All on the plate, all counted!",
    );
  return t(
    "{food} mở màn cho bữa này nhé!",
    "{food} is first on the plate!",
  ).replace("{food}", selected[0][l]);
}

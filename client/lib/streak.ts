import type { Meal } from "./food";

export function dateInZone(date: Date, timeZone?: string) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function mealStreak(
  meals: Pick<Meal, "day" | "completed">[],
  today: string,
) {
  const days = new Map<string, { done: number; planned: number }>();
  for (const { day, completed } of meals) {
    if (!day) continue;
    const progress = days.get(day) ?? { done: 0, planned: 0 };
    progress.planned++;
    if (completed) progress.done++;
    days.set(day, progress);
  }
  const complete = (date: string) => {
    const counts = days.get(date);
    return !!counts && counts.done === counts.planned;
  };
  // An unfinished day still has until midnight. Count calendar dates, including across DST.
  let count = complete(today) ? 1 : 0;
  const cursor = new Date(today + "T00:00:00Z");
  for (;;) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
    if (!complete(cursor.toISOString().slice(0, 10))) break;
    count++;
  }
  return { count, complete, days };
}

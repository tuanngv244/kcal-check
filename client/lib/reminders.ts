import type { Lang, Meal } from "./food";

export const mealReminderTimes = [
  { hour: 8, minute: 0 },
  { hour: 12, minute: 0 },
  { hour: 19, minute: 0 },
  { hour: 15, minute: 0 },
] as const;

const viMessages = [
  "Ê, tới giờ ăn rồi đó má! Đừng để cái bụng réo như còi báo động.",
  "Ăn đi cha nội, bữa này đang chờ bạn chứ không tự chui vào bụng đâu.",
  "Đói mà còn lì hả? Mở Kalo lên, nạp năng lượng thôi!",
  "Bụng biểu tình rồi kìa, đừng hành nó nữa trời.",
  "Tới giờ nạp năng lượng. Lề mề là đồ ăn nguội đó nha!",
  "Ăn đúng giờ đi bà, đừng để Kalo phải réo lần hai.",
] as const;
const enMessages = [
  "Hey, it is meal time! Do not make your stomach sound the alarm.",
  "Eat up, friend. This meal is not going to jump into your belly by itself.",
  "Still being stubborn while hungry? Open Kalo and refuel!",
  "Your stomach is staging a tiny protest. Feed it already.",
  "Time to refuel. Do not leave your food waiting around.",
] as const;

export function reminderMessage(meal: Pick<Meal, "id" | "name" | "slot">, l: Lang) {
  const messages = l === "vi" ? viMessages : enMessages;
  const index = [...meal.id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const prefix = messages[index % messages.length];
  return `${prefix} · ${meal.name}`;
}

export function zonedParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts
      .filter(({ type }) => type !== "literal")
      .map(({ type, value }) => [type, Number(value)]),
  ) as Record<string, number>;
  return {
    day: `${values.year}-${String(values.month).padStart(2, "0")}-${String(values.day).padStart(2, "0")}`,
    minutes: values.hour * 60 + values.minute,
  };
}

export function isReminderDue(meal: Pick<Meal, "day" | "slot" | "completed" | "zone">, now = new Date()) {
  if (!meal.day || meal.completed) return false;
  const parts = zonedParts(now, meal.zone);
  if (parts.day !== meal.day) return false;
  const time = mealReminderTimes[meal.slot] ?? mealReminderTimes[0];
  const target = time.hour * 60 + time.minute;
  return parts.minutes >= target && parts.minutes < target + 30;
}

export async function requestMealNotifications() {
  if (typeof window === "undefined" || !("Notification" in window))
    return "unsupported" as const;
  if (Notification.permission === "default") await Notification.requestPermission();
  return Notification.permission;
}

export function notificationStatus() {
  if (typeof window === "undefined" || !("Notification" in window))
    return "unsupported" as const;
  return Notification.permission;
}

export function showMealReminder(meal: Pick<Meal, "id" | "name" | "slot">, l: Lang) {
  if (typeof window === "undefined" || Notification.permission !== "granted")
    return false;
  const title = l === "vi" ? "Kalo réo bữa 🍜" : "Kalo meal reminder 🍜";
  const body = reminderMessage(meal, l);
  const worker = navigator.serviceWorker?.controller;
  if (worker) {
    worker.postMessage({
      type: "KALO_MEAL_REMINDER",
      title,
      body,
      tag: `meal-${meal.id}`,
    });
  } else {
    new Notification(title, { body, tag: `meal-${meal.id}` });
  }
  return true;
}

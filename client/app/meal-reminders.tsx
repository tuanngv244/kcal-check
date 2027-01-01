"use client";

import { useEffect, useState } from "react";
import { Bell, BellRinging } from "@phosphor-icons/react";
import type { Lang, Meal } from "../lib/food";
import { translator } from "../lib/i18n";
import {
  isReminderDue,
  notificationStatus,
  requestMealNotifications,
  showMealReminder,
} from "../lib/reminders";

const remindedKey = (meal: Pick<Meal, "id" | "day">) =>
  `kalo-reminder:${meal.id}:${meal.day}`;

export function MealReminders({ meals, l }: { meals: Meal[]; l: Lang }) {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const check = () => {
      if (notificationStatus() !== "granted") return;
      for (const meal of meals) {
        if (!isReminderDue(meal)) continue;
        const key = remindedKey(meal);
        try {
          if (localStorage.getItem(key)) continue;
        } catch {
          // Private browsing can disable local storage; the notification still works.
          showMealReminder(meal, l);
          continue;
        }
        if (!showMealReminder(meal, l)) continue;
        try {
          localStorage.setItem(key, "1");
        } catch {}
      }
    };
    check();
    const timer = window.setInterval(check, 30000);
    document.addEventListener("visibilitychange", check);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [meals, l]);
  return null;
}

export function ReminderToggle({ l }: { l: Lang }) {
  const t = translator(l);
  const [status, setStatus] = useState<ReturnType<typeof notificationStatus>>(
    "unsupported",
  );
  useEffect(() => setStatus(notificationStatus()), []);
  async function enable() {
    setStatus(await requestMealNotifications());
  }
  if (status === "unsupported") return null;
  const enabled = status === "granted";
  return (
    <div className="mealReminderControl">
      <button
        type="button"
        className={enabled ? "reminderOn" : "reminderOff"}
        onClick={enable}
        aria-pressed={enabled}
      >
        {enabled ? <BellRinging weight="fill" /> : <Bell weight="bold" />}
        {enabled
          ? t("Đã bật nhắc ăn", "Meal reminders on")
          : t("Bật nhắc ăn", "Turn on meal reminders")}
      </button>
      <small>
        {status === "denied"
          ? t(
              "Trình duyệt đang chặn thông báo. Mở quyền Notifications trong cài đặt trang để Kalo réo được bạn.",
              "Notifications are blocked. Allow Notifications for this site so Kalo can remind you.",
            )
          : t(
              "Kalo sẽ réo theo giờ bữa trong lịch, hơi phiền một tí nhưng có ích.",
              "Kalo will remind you at your planned meal times.",
            )}
        <br />
        {t(
          "Mặc định: sáng 08:00 · trưa 12:00 · phụ 15:00 · tối 19:00.",
          "Defaults: breakfast 08:00 · lunch 12:00 · snack 15:00 · dinner 19:00.",
        )}
      </small>
    </div>
  );
}

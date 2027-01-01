import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookmarkSimple,
  CalendarDots,
  CaretDown,
  CaretLeft,
  CaretRight,
  Check,
  CheckCircle,
  Circle,
  Clock,
  Cookie,
  Fire,
  ForkKnife,
  MagnifyingGlass,
  MoonStars,
  Plus,
  Sun,
  SunHorizon,
  Trash,
  X,
} from "@phosphor-icons/react";
import { trackClick } from "../lib/analytics";
import {
  clean,
  display,
  kcal,
  label,
  lookup,
  units,
  type Lang,
  type Meal,
} from "../lib/food";
import { translator } from "../lib/i18n";
import { asset } from "../lib/platform";
import { dateInZone, mealStreak } from "../lib/streak";
import { Modal, Picture } from "./components";
import { ReminderToggle } from "./meal-reminders";
import "./meals.css";

type View = "saved" | "calendar";
type Props = {
  panel: View;
  title: string;
  meals: Meal[];
  slots: string[];
  day: string;
  l: Lang;
  err: string;
  busy: boolean;
  hasPlate: boolean;
  onDay: (day: string) => void;
  onSwitch: (panel: View) => void;
  onClose: () => void;
  onAdd: () => void;
  onToggle: (meal: Meal) => void;
  onDelete: (meal: Meal) => void;
  restore: (meal: Meal) => void;
};

export function MealArt({ panel }: { panel: View }) {
  return (
    <img
      className="mealArt"
      alt=""
      src={asset(panel === "saved" ? "/kalo-book.webp" : "/kalo-calendar.webp")}
    />
  );
}

function shift(day: string, offset = 0) {
  const d = new Date(day + "T12:00:00");
  d.setDate(d.getDate() + offset);
  return d;
}

function Week({
  day,
  l,
  onDay,
  today,
  streak,
}: Pick<Props, "day" | "l" | "onDay"> & {
  today: string;
  streak: ReturnType<typeof mealStreak>;
}) {
  const t = translator(l);
  const selected = shift(day);
  const monday = (selected.getDay() + 6) % 7;
  const weekdays = new Intl.DateTimeFormat(l, { weekday: "short" });
  const dateLabel = new Intl.DateTimeFormat(l, { dateStyle: "full" });
  return (
    <>
      <div className="weekTools">
        <div className="weekPicker">
          {l === "vi"
            ? "Tháng " +
              (selected.getMonth() + 1) +
              "/" +
              selected.getFullYear()
            : selected.toLocaleDateString(l, {
                month: "long",
                year: "numeric",
              })}
          <CaretDown weight="bold" />
          <input
            aria-label={t("Ngày", "Date")}
            type="date"
            value={day}
            onChange={(e) => {
              if (e.target.value) onDay(e.target.value);
            }}
          />
        </div>
        <button
          aria-label={t("Tuần trước", "Previous week")}
          onClick={() => onDay(dateInZone(shift(day, -7)))}
        >
          <CaretLeft weight="bold" />
        </button>
        <button onClick={() => onDay(today)}>{t("Hôm nay", "Today")}</button>
        <button
          aria-label={t("Tuần sau", "Next week")}
          onClick={() => onDay(dateInZone(shift(day, 7)))}
        >
          <CaretRight weight="bold" />
        </button>
      </div>
      <div className="mealWeek">
        {Array.from({ length: 7 }, (_, i) => {
          const date = shift(day, i - monday);
          const key = dateInZone(date);
          const done = streak.complete(key);
          const hasMeals = streak.days.has(key);
          const status = done
            ? t("Đủ bữa", "Completed")
            : hasMeals
              ? t("Có lịch ăn", "Scheduled")
              : "";
          return (
            <button
              key={key}
              aria-label={[dateLabel.format(date), status]
                .filter(Boolean)
                .join(", ")}
              aria-current={key === today ? "date" : undefined}
              aria-pressed={day === key}
              onClick={() => onDay(key)}
            >
              {l === "vi"
                ? ["T2", "T3", "T4", "T5", "T6", "T7", "CN"][i]
                : weekdays.format(date)}
              <strong>{date.getDate()}</strong>
              {done ? <Check weight="bold" size={14} /> : hasMeals && <span />}
            </button>
          );
        })}
      </div>
    </>
  );
}

function mealFoodName(food: Meal["items"][number]["food"], l: Lang) {
  return food[l] ?? lookup.get(food.id)?.[l] ?? food.vi;
}

function MealDetails({
  meal,
  l,
  busy,
  onDelete,
  restore,
}: Pick<Props, "l" | "busy" | "onDelete" | "restore"> & { meal: Meal }) {
  const t = translator(l);
  const [deleting, confirm] = useState(false);
  return (
    <div className="mealDetails">
      {meal.items.map((entry, i) => {
        const { food, unit, qty } = entry;
        const portion = units(food)[unit];
        return (
          <div key={i} className="portionLine">
            <Picture food={food} />
            <div>
              {mealFoodName(food, l)}
              <small>
                {qty} {portion && label(portion, l)}
              </small>
            </div>
            {portion && <b>{display(kcal(entry, food))} kcal</b>}
          </div>
        );
      })}
      {meal.day && (
        <small className="mealZone">
          <Clock size={16} />
          {shift(meal.day).toLocaleDateString(l)} · {meal.zone}
        </small>
      )}
      <p>
        {deleting
          ? t(
              "Xóa bữa này khỏi cả Đã lưu và Lịch ăn?",
              "Delete this meal from saved meals and the meal plan?",
            )
          : t(
              "Dùng lại sẽ thay đĩa hiện tại và tính theo dữ liệu mới nhất.",
              "Reusing replaces your plate and recalculates using current data.",
            )}
      </p>
      <div className="mealActions">
        <button
          className="mealRemove"
          disabled={busy}
          onClick={() => (deleting ? onDelete(meal) : confirm(true))}
        >
          <Trash size={18} />
          {deleting
            ? t("Xác nhận xóa", "Confirm deletion")
            : t("Xóa bữa ăn", "Delete meal")}
        </button>
        {deleting ? (
          <button onClick={() => confirm(false)} disabled={busy}>
            {t("Hủy", "Cancel")}
          </button>
        ) : (
          <button
            className="primary"
            onClick={() => restore(meal)}
            disabled={busy}
          >
            {t("Dùng lại bữa này", "Reuse meal")}
            <ArrowRight weight="bold" />
          </button>
        )}
      </div>
    </div>
  );
}

function MealList({
  list,
  now,
  l,
  panel,
  slots,
  busy,
  onToggle,
  onDelete,
  restore,
}: Pick<
  Props,
  "l" | "panel" | "slots" | "busy" | "onToggle" | "onDelete" | "restore"
> & { list: Meal[]; now: Date }) {
  const [expanded, expand] = useState<string>();
  const t = translator(l);
  return (
    <ul className="mealList">
      {list.map((meal) => {
        const open = expanded === meal.id;
        const Slot = [SunHorizon, Sun, MoonStars, Cookie][meal.slot];
        const count = meal.items.length;
        const local = panel === "calendar" ? dateInZone(now, meal.zone) : "";
        const eaten = t("Đã ăn", "Eaten");
        const mark = t("Đánh dấu đã ăn", "Mark as eaten");
        return (
          <li key={meal.id}>
            <div className="mealLine">
              <button
                className="mealPreview"
                aria-expanded={open}
                onClick={() => expand(open ? undefined : meal.id)}
              >
                <span className="mealPhoto">
                  <Picture food={meal.items[0].food} />
                </span>
                <span className="mealInfo">
                  <span className="mealSlot" data-slot={meal.slot}>
                    <Slot size={17} weight="fill" />
                    {slots[meal.slot]}
                    {panel === "saved" && meal.day && (
                      <time dateTime={meal.day}>
                        ·{" "}
                        {shift(meal.day).toLocaleDateString(l, {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </time>
                    )}
                  </span>
                  <strong>{meal.name}</strong>
                  <span className="mealNumbers">
                    <b>{display(meal.total)} kcal</b>{" "}
                    <span>
                      · {count} {t("món", count === 1 ? "item" : "items")}
                    </span>
                  </span>
                </span>
                <CaretDown className="mealChevron" size={19} weight="bold" />
              </button>
              {panel === "calendar" &&
                meal.day &&
                (meal.day === local ? (
                  <button
                    className="mealToggle"
                    aria-label={meal.completed ? eaten : mark}
                    disabled={busy}
                    aria-pressed={meal.completed}
                    onClick={() => onToggle(meal)}
                  >
                    {meal.completed ? (
                      <>
                        <CheckCircle size={20} weight="fill" />
                        {eaten}
                      </>
                    ) : (
                      <>
                        <Circle size={20} weight="bold" />
                        <span>{mark}</span>
                        <span className="shortMark">
                          {t("Đánh dấu", "Check off")}
                        </span>
                      </>
                    )}
                  </button>
                ) : (
                  <span className="mealState" data-done={meal.completed}>
                    {meal.completed ? (
                      <>
                        <CheckCircle weight="fill" size={19} />
                        {eaten}
                      </>
                    ) : meal.day < local ? (
                      t("Đã bỏ lỡ", "Missed")
                    ) : (
                      t("Chưa đến ngày", "Upcoming")
                    )}
                  </span>
                ))}
            </div>
            {open && <MealDetails {...{ meal, l, busy, onDelete, restore }} />}
          </li>
        );
      })}
    </ul>
  );
}

export default function Meals({
  title,
  panel,
  meals,
  slots,
  l,
  day,
  onDay,
  busy,
  err,
  hasPlate,
  onAdd,
  onSwitch,
  onClose,
  onToggle,
  onDelete,
  restore,
}: Props) {
  const t = translator(l);
  const calendar = panel === "calendar";
  const [query, search] = useState("");
  const [slot, filter] = useState("");
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (!calendar) return;
    const refresh = () => setNow(new Date());
    refresh();
    const timer = window.setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [calendar]);

  const today = dateInZone(now);
  const streak = mealStreak(meals, today);
  const term = clean(query);
  const list = calendar
    ? meals.filter((m) => m.day === day).sort((a, b) => a.slot - b.slot)
    : meals.filter(
        (m) =>
          (!slot || m.slot === Number(slot)) &&
          (!term ||
            clean(m.name).includes(term) ||
            m.items.some(({ food }) =>
              clean(mealFoodName(food, l)).includes(term),
            )),
      );
  const progress = streak.days.get(day);
  const planned = list.reduce((n, m) => n + m.total, 0);
  const eaten = list.reduce((n, m) => n + (m.completed ? m.total : 0), 0);
  const searchLabel = t("Tìm bữa hoặc món ăn", "Find a meal or food");
  const add = (
    <button
      className={list.length ? "mealAdd" : "primary"}
      disabled={busy}
      onClick={onAdd}
    >
      <Plus weight="bold" />
      {hasPlate
        ? t("Lưu đĩa hiện tại", "Save current plate")
        : t("Chọn món", "Choose foods")}
    </button>
  );
  const heading = (
    <div className="mealViews">
      <button
        aria-pressed={!calendar}
        onClick={trackClick("saved", () => onSwitch("saved"))}
        disabled={busy}
      >
        <BookmarkSimple weight={!calendar ? "fill" : "regular"} />
        {t("Đã lưu", "Saved meals")}
      </button>
      <button
        aria-pressed={calendar}
        onClick={trackClick("calendar", () => onSwitch("calendar"))}
        disabled={busy}
      >
        <CalendarDots weight={calendar ? "fill" : "regular"} />
        {t("Lịch ăn", "Meal plan")}
      </button>
    </div>
  );
  return (
    <Modal className="mealDialog" {...{ title, l, heading }} close={onClose}>
      {err && <p role="alert">{err}</p>}
      <div className="mealBody" key={panel}>
        {calendar ? (
          <>
            <Week {...{ day, l, onDay, today, streak }} />
            <ReminderToggle l={l} />
            <div
              className={progress ? "mealSummary" : "emptyPlan"}
              role="status"
            >
              <div>
                <span className="mealFlame">
                  <Fire weight="fill" size={19} />
                  {t(
                    "Chuỗi ăn · {n} ngày",
                    streak.count === 1
                      ? "Meal streak · {n} day"
                      : "Meal streak · {n} days",
                  ).replace("{n}", String(streak.count))}
                </span>
                {progress ? (
                  <>
                    <h2>
                      {t("Đã ăn {n} bữa", "{n} meals eaten").replace(
                        "{n}",
                        progress.done + "/" + progress.planned,
                      )}
                    </h2>
                    <span>
                      {display(eaten)} / {display(planned)} kcal
                    </span>
                    <div className="mealProgress">
                      <span
                        style={{
                          width: (progress.done / progress.planned) * 100 + "%",
                        }}
                      />
                    </div>
                  </>
                ) : null}
              </div>
              {progress && <MealArt panel={panel} />}
            </div>
          </>
        ) : (
          !!meals.length && (
            <>
              <div className="mealSummary">
                <div>
                  <h2>{t("Sổ bữa ăn", "Meal collection")}</h2>
                  <span aria-live="polite">
                    {t(
                      "{n} bữa đã lưu",
                      meals.length === 1 ? "{n} saved meal" : "{n} saved meals",
                    ).replace(
                      "{n}",
                      (term || slot ? list.length + "/" : "") + meals.length,
                    )}
                  </span>
                </div>
                <MealArt panel={panel} />
              </div>
              <div className="mealFilters">
                <div>
                  <MagnifyingGlass size={20} weight="bold" />
                  <input
                    aria-label={searchLabel}
                    placeholder={searchLabel}
                    type="search"
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                  {query && (
                    <button
                      onClick={() => search("")}
                      aria-label={t("Xóa tìm kiếm", "Clear search")}
                    >
                      <X />
                    </button>
                  )}
                </div>
                <div>
                  <ForkKnife weight="bold" size={18} />
                  <select
                    aria-label={t("Bữa", "Meal")}
                    value={slot}
                    onChange={(e) => filter(e.target.value)}
                  >
                    <option value="">{t("Tất cả", "All")}</option>
                    {slots.map((s, i) => (
                      <option key={i} value={i}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <CaretDown weight="bold" />
                </div>
              </div>
            </>
          )
        )}
        {list.length ? (
          <>
            <MealList
              key={calendar ? day : slot + ":" + term}
              {...{
                list,
                now,
                l,
                panel,
                slots,
                busy,
                onToggle,
                onDelete,
                restore,
              }}
            />
            {add}
          </>
        ) : (
          <div className="mealEmpty">
            {(calendar || !meals.length) && (
              <>
                <MealArt panel={panel} />
                <h3>
                  {calendar
                    ? t("Ngày này chưa có bữa nào.", "No meals on this date.")
                    : t("Chưa lưu bữa ăn nào.", "No meals saved yet.")}
                </h3>
              </>
            )}
            {!calendar && meals.length ? (
              <>
                <h3>
                  {t("Không tìm thấy bữa phù hợp.", "No matching meals.")}
                </h3>
                <button
                  className="text"
                  onClick={() => {
                    search("");
                    filter("");
                  }}
                >
                  {t("Xóa bộ lọc", "Clear filters")}
                </button>
              </>
            ) : (
              <>
                {add}
                {calendar && meals.length > 0 && (
                  <button
                    className="text"
                    onClick={trackClick("saved", () => onSwitch("saved"))}
                  >
                    {t("Chọn bữa đã lưu", "Browse saved meals")}
                    <ArrowRight />
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}

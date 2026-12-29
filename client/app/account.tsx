import { translator } from "../lib/i18n";
import { miniApp } from "../lib/platform";
import { track } from "../lib/analytics";
import { useEffect, useState, type FormEvent } from "react";
import {
  CaretLeft,
  CaretRight,
  Trash,
  DownloadSimple,
  CalendarDots,
  Fire,
  CheckCircle,
  Circle,
  ArrowRight,
} from "@phosphor-icons/react";
import {
  type Lang,
  type Meal,
  type Entry,
  searchFoods,
  label,
  foods,
  lookup,
  display,
  total,
  valid,
} from "../lib/food";
import { download } from "../lib/share";
import { registrationPassword } from "../lib/password";
import { dateInZone, mealStreak } from "../lib/streak";
import { Modal, Source } from "./components";

type User = {
  email: string | null;
  admin: boolean;
  meals: Meal[];
  reviews?: { food: string; accepted: boolean }[];
};
export type Panel =
  | ""
  | "clear"
  | "share"
  | "save"
  | "profile"
  | "calendar"
  | "saved"
  | "privacy"
  | "delete"
  | "review";
interface Props {
  panel: Panel;
  open: (s: Panel) => void;
  l: Lang;
  account?: User;
  login: (a?: User) => void;
  plate: Entry[];
  replace: (list: Entry[]) => void;
}

function localDate(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
function shift(date: string, offset: number) {
  const d = new Date(date + "T12:00:00");
  d.setDate(d.getDate() + offset);
  return d;
}
export default function Account({
  panel,
  open,
  l,
  account,
  login,
  plate,
  replace,
}: Props) {
  const t = translator(l);
  const [register, signup] = useState(false),
    [busy, wait] = useState(false),
    [err, error] = useState("");
  const [day, date] = useState(localDate(new Date())),
    [schedule, plan] = useState(true);
  const [chosen, choose] = useState<string>(),
    [deleting, confirmRemove] = useState("");
  const [query, search] = useState(""),
    [food, view] = useState(foods[0]);
  const [zone, tz] = useState(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
  );
  const slots = [
    t("Bữa sáng", "Breakfast"),
    t("Bữa trưa", "Lunch"),
    t("Bữa tối", "Dinner"),
    t("Bữa phụ", "Snack"),
  ];
  const items = plate.filter((e) => e.qty > 0);
  const auth = !account && !["share", "privacy", "clear"].includes(panel);
  const passwordHint = t(
    "Ít nhất 6 ký tự, có cả chữ và số.",
    "At least 6 characters, including a letter and a digit.",
  );
  const titles = {
    clear: t("Dọn đĩa?", "Clear plate?"),
    share: t("Chia sẻ bữa ăn", "Share meal"),
    save: t("Lưu bữa ăn", "Save meal"),
    saved: t("Bữa ăn đã lưu", "Saved meals"),
    profile: t("Tài khoản", "Account"),
    calendar: t("Lịch ăn", "Meal plan"),
    privacy: t("Quyền riêng tư", "Privacy"),
    delete: t("Xóa tài khoản?", "Delete account?"),
    review: t("Kiểm tra nguồn", "Source review"),
    "": "",
  };
  const title = auth
    ? register
      ? t("Tạo tài khoản", "Create account")
      : t("Đăng nhập", "Sign in")
    : titles[panel];
  function go(p: Panel) {
    error("");
    choose(undefined);
    confirmRemove("");
    open(p);
  }
  async function send(action: string, fields: object = {}, next?: Panel) {
    wait(true);
    error("");
    try {
      const res = miniApp
        ? await miniApp.request(action, fields)
        : await fetch("/api/account", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ action, ...fields }),
          });
      if (!res.ok) {
        if (res.status === 401 && account) login(undefined);
        error(
          miniApp
            ? t(
                "Chưa thể đồng bộ với Zalo. Hãy thử đăng nhập lại.",
                "Could not sync. Please sign in again in Zalo.",
              )
            : res.status === 429
              ? t("Thử lại sau 10 phút nhé.", "Try again in 10 minutes.")
              : res.status === 409
                ? t("Email đã được sử dụng.", "Email is already in use.")
                : res.status === 401
                  ? t(
                      "Hãy kiểm tra email và mật khẩu hoặc đăng nhập lại.",
                      "Check your credentials or sign in again.",
                    )
                  : t(
                      "Không thể lưu thay đổi. Kiểm tra thông tin và thử lại.",
                      "Could not save changes. Check your input and try again.",
                    ),
        );
        return;
      }
      const user = await res.json();
      login(user.email || user.zalo ? user : undefined);
      if (action === "register" || action === "login")
        track(action === "register" ? "sign_up" : "login", { method: "email" });
      if (action === "logout") track("logout");
      if (action === "save")
        track("meal_save", { scheduled: schedule ? "yes" : "no" });
      if (action === "complete" && "completed" in fields)
        track("meal_completion", {
          action: fields.completed ? "complete" : "undo",
        });
      if (action === "remove") track("meal_remove");
      if (next !== undefined) go(next);
    } catch {
      error(
        miniApp
          ? t(
              "Hãy mở Kalo trong ứng dụng Zalo và kiểm tra kết nối.",
              "Open Kalo in Zalo and check your connection.",
            )
          : t("Không thể kết nối máy chủ.", "Could not reach the server."),
      );
    } finally {
      wait(false);
    }
  }
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    if (auth)
      return send(
        register ? "register" : "login",
        values,
        panel === "profile" ? "" : panel,
      );
    send(
      "save",
      {
        ...values,
        slot: Number(values.slot),
        zone,
        day: schedule ? day : null,
        items,
      },
      schedule ? "calendar" : "saved",
    );
  };
  const calendar = panel === "calendar";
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
  const today = localDate(now);
  const streak = mealStreak(account?.meals ?? [], today);
  const progress = streak.days.get(today);
  const list = (account?.meals || []).filter((m) => !calendar || day === m.day);
  if (calendar) list.sort((a, b) => a.slot - b.slot);
  function restore(m: Meal) {
    const entries = m.items.map(({ id, unit, qty }) => ({ id, unit, qty }));
    if (!entries.every(valid)) {
      error(
        t(
          "Khẩu phần này không còn có trong danh mục.",
          "These portions are no longer in the catalog.",
        ),
      );
      return;
    }
    replace(entries);
    track("meal_reuse");
  }
  return (
    <Modal l={l} title={title} close={() => go("")}>
      {auth && miniApp ? (
        <>
          <p>
            {t(
              "Dùng mã định danh Zalo để lưu bữa ăn và lịch của bạn. Dữ liệu này tách riêng với tài khoản email trên web.",
              "Use your Zalo ID to save meals and plans separately from your web account.",
            )}
          </p>
          <button
            className="primary wide"
            disabled={busy}
            onClick={() => send("zalo", {}, panel === "profile" ? "" : panel)}
          >
            {t("Đăng nhập bằng Zalo", "Sign in with Zalo")}
          </button>
        </>
      ) : auth ? (
        <form onSubmit={submit}>
          {panel !== "profile" && (
            <p>
              {t(
                "Đăng nhập để lưu thực đơn và xem lịch ăn. Đĩa hiện tại sẽ được giữ lại.",
                "Sign in to save meals and plan your week. Your plate will stay here.",
              )}
            </p>
          )}
          <label>
            {t("Email", "Email")}
            <input
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
            />
          </label>
          <label>
            {t("Mật khẩu", "Password")}
            <input
              name="password"
              type="password"
              pattern={register ? registrationPassword.source : undefined}
              title={register ? passwordHint : undefined}
              aria-describedby={register ? "password-hint" : undefined}
              required
              autoComplete={register ? "new-password" : "current-password"}
            />
            {register && <small id="password-hint">{passwordHint}</small>}
          </label>
          <button className="primary wide" disabled={busy}>
            {title}
          </button>
          <button
            type="button"
            className="text wide"
            onClick={() => {
              signup(!register);
              error("");
            }}
          >
            {register
              ? t("Đã có tài khoản? Đăng nhập", "Already registered? Sign in")
              : t("Chưa có tài khoản? Đăng ký", "New to Kalo? Sign up")}
          </button>
        </form>
      ) : (
        <>
          {panel === "privacy" && (
            <>
              {miniApp ? (
                <p>
                  {t(
                    "Đĩa, món yêu thích và tùy chọn được lưu trên thiết bị, kể cả khi đăng xuất. Khi bạn đăng nhập, Kalo lưu mã định danh Zalo, bữa ăn đã lưu và lịch trên máy chủ. Bạn có thể xóa tài khoản Kalo trong phần Tài khoản.",
                    "Local choices stay on this device after sign-out. Kalo stores your Zalo ID, saved meals and plans on the server. Delete your Kalo profile under Account.",
                  )}
                </p>
              ) : (
                <>
                  <p>
                    {t(
                      "Đĩa, món yêu thích, danh sách vòng quay, ngôn ngữ và tùy chọn âm thanh được lưu trong trình duyệt này, kể cả sau khi đăng xuất.",
                      "Your plate, favorites, wheel choices, language and audio preference stay in this browser, including after sign-out.",
                    )}
                  </p>
                  <p>
                    {t(
                      "Kalo dùng cookie để duy trì đăng nhập. Tài khoản lưu email, mật khẩu đã băm, bữa ăn bạn chọn lưu và lịch ăn. Bạn có thể xóa tài khoản trong phần Tài khoản.",
                      "Kalo uses a session cookie and stores your email, password hash, saved meals and schedule. Delete your account under Account.",
                    )}
                  </p>
                  <p>
                    {t(
                      "Kalo dùng Google Analytics để thống kê lượt xem, lượt bấm và các thao tác như thêm món, quay món hay lưu bữa. Các sự kiện này không kèm email, mật khẩu, từ khóa tìm kiếm hoặc nội dung bữa ăn. Google Analytics có thể lưu cookie trên thiết bị của bạn.",
                      "Kalo uses Google Analytics to measure page views, clicks and actions such as adding food, spinning the wheel and saving meals. These events exclude your email, password, search terms and meal contents. Google Analytics may store cookies on your device.",
                    )}
                  </p>
                </>
              )}
              <button
                className="text"
                onClick={() => {
                  (miniApp?.storage ?? localStorage).removeItem("kalo1");
                  location.reload();
                }}
              >
                {miniApp
                  ? t("Xóa dữ liệu Kalo trên thiết bị", "Clear local Kalo data")
                  : t(
                      "Xóa dữ liệu trên trình duyệt này",
                      "Clear browser data for Kalo",
                    )}
              </button>
            </>
          )}
          {panel === "profile" && (
            <>
              <p>
                {miniApp
                  ? t("Tài khoản Kalo qua Zalo", "Kalo via Zalo")
                  : account?.email}
              </p>
              <button
                className="primary wide"
                disabled={busy}
                onClick={() => send("logout", {}, "")}
              >
                {t("Đăng xuất", "Sign out")}
              </button>
              {account?.admin && (
                <button className="text wide" onClick={() => go("review")}>
                  {titles.review}
                </button>
              )}
              <button className="text wide" onClick={() => go("privacy")}>
                {titles.privacy}
              </button>
              <button className="text wide" onClick={() => go("delete")}>
                {t("Xóa tài khoản", "Delete account")}
              </button>
            </>
          )}
          {panel === "delete" && (
            <>
              <p>
                {t(
                  "Mọi bữa ăn và lịch đã lưu sẽ bị xóa vĩnh viễn.",
                  "All saved meals and plans will be permanently deleted.",
                )}
              </p>
              <button
                className="primary wide"
                disabled={busy}
                onClick={() => send("delete", {}, "")}
              >
                {t("Xóa vĩnh viễn", "Delete permanently")}
              </button>
            </>
          )}
          {panel === "clear" && (
            <>
              <p>
                {t(
                  "Bỏ tất cả món khỏi đĩa hiện tại?",
                  "Remove all items from your plate?",
                )}
              </p>
              <button
                className="primary wide"
                onClick={() => {
                  replace([]);
                  track("plate_clear");
                }}
              >
                {t("Dọn đĩa", "Clear plate")}
              </button>
            </>
          )}
          {panel === "share" && (
            <>
              <p>{items.map((e) => lookup.get(e.id)![l]).join(" · ")}</p>
              <h2>{display(total(items))} kcal</h2>
              {miniApp ? (
                <button
                  className="primary wide"
                  onClick={() =>
                    miniApp
                      ?.share(
                        "Kalo · " +
                          items.map((e) => lookup.get(e.id)![l]).join(", ") +
                          " · " +
                          display(total(items)) +
                          " kcal",
                      )
                      .catch(() =>
                        error(
                          t(
                            "Chưa thể chia sẻ. Hãy mở Kalo trong Zalo.",
                            "Open Kalo in Zalo to share.",
                          ),
                        ),
                      )
                  }
                >
                  {t("Chia sẻ qua Zalo", "Share via Zalo")}
                </button>
              ) : (
                <button
                  className="primary wide"
                  onClick={() =>
                    download(items, l)
                      .then(() => track("meal_image_download"))
                      .catch(() =>
                        error(
                          t(
                            "Không thể tạo ảnh. Hãy thử với ít món hơn.",
                            "Could not create an image. Try fewer items.",
                          ),
                        ),
                      )
                  }
                >
                  <DownloadSimple />
                  {t("Tải ảnh để chia sẻ", "Download share image")}
                </button>
              )}
            </>
          )}
          {panel === "save" && (
            <form onSubmit={submit}>
              <p>
                {items.length} {t("món", "items")} · {display(total(items))}{" "}
                kcal
              </p>
              <label>
                {t("Tên bữa ăn", "Meal name")}
                <input
                  name="name"
                  maxLength={80}
                  defaultValue={items
                    .map((e) => lookup.get(e.id)![l])
                    .join(", ")
                    .slice(0, 80)}
                  required
                />
              </label>
              <label>
                {t("Bữa", "Meal")}
                <select name="slot">
                  {slots.map((name, i) => (
                    <option key={name} value={i}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={schedule}
                  onChange={(e) => plan(e.target.checked)}
                />{" "}
                {t("Thêm vào lịch ăn", "Add to meal plan")}
              </label>
              {schedule && (
                <>
                  <input
                    aria-label={t("Ngày", "Date")}
                    type="date"
                    value={day}
                    onChange={(e) => date(e.target.value)}
                    required
                  />
                  <label>
                    {t("Múi giờ", "Time zone")}
                    <select value={zone} onChange={(e) => tz(e.target.value)}>
                      {Array.from(
                        new Set([zone, ...Intl.supportedValuesOf("timeZone")]),
                      ).map((z) => (
                        <option key={z}>{z}</option>
                      ))}
                    </select>
                  </label>
                </>
              )}
              <button className="primary wide" disabled={busy}>
                {titles.save}
              </button>
            </form>
          )}
          {(panel === "saved" || calendar) && (
            <>
              {calendar && (
                <>
                  {streak.days.size > 0 && (
                    <section className="streak" role="status">
                      <Fire weight="fill" size={36} aria-hidden="true" />
                      <div>
                        <h3>
                          {t(
                            "Chuỗi ăn · {n} ngày",
                            streak.count === 1
                              ? "Meal streak · {n} day"
                              : "Meal streak · {n} days",
                          ).replace("{n}", String(streak.count))}
                        </h3>
                        <small>
                          {!progress
                            ? t(
                                "Lên lịch hôm nay để giữ lửa nhé!",
                                "Plan a meal today to keep the flame going!",
                              )
                            : streak.complete(today)
                              ? t(
                                  "Đủ bữa hôm nay rồi. Mai tiếp nhé!",
                                  "All done today. See you tomorrow!",
                                )
                              : t(
                                  "Hôm nay đã ăn {n} bữa. Đánh dấu đủ để giữ lửa.",
                                  "Today’s meals · {n}. Check off every meal to keep your streak.",
                                ).replace(
                                  "{n}",
                                  progress.done + "/" + progress.planned,
                                )}
                        </small>
                      </div>
                    </section>
                  )}
                  <div className="row days">
                    <button
                      onClick={() => date(localDate(shift(day, -7)))}
                      aria-label={t("Tuần trước", "Previous week")}
                    >
                      <CaretLeft />
                    </button>
                    {Array.from({ length: 7 }, (_, i) => shift(day, i - 3)).map(
                      (d) => (
                        <button
                          key={+d}
                          aria-pressed={localDate(d) === day}
                          onClick={() => date(localDate(d))}
                        >
                          {l === "vi"
                            ? ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][
                                d.getDay()
                              ]
                            : d.toLocaleDateString(l, { weekday: "short" })}
                          <strong>{d.getDate()}</strong>
                          {streak.complete(localDate(d)) ? (
                            <Fire
                              weight="fill"
                              aria-label={t("Đủ bữa", "Completed")}
                            />
                          ) : (
                            streak.days.has(localDate(d)) && <span />
                          )}
                        </button>
                      ),
                    )}
                    <button
                      onClick={() => date(localDate(shift(day, 7)))}
                      aria-label={t("Tuần sau", "Next week")}
                    >
                      <CaretRight />
                    </button>
                  </div>
                  <input
                    type="date"
                    aria-label={t("Ngày", "Date")}
                    value={day}
                    onChange={(e) => {
                      if (e.target.value) date(e.target.value);
                    }}
                  />
                </>
              )}
              {!list.length && (
                <>
                  <p>
                    {calendar
                      ? t("Ngày này chưa có bữa nào.", "No meals on this date.")
                      : t("Chưa lưu bữa ăn nào.", "No meals saved yet.")}
                  </p>
                  {calendar && (
                    <button className="text" onClick={() => go("saved")}>
                      {t("Chọn bữa đã lưu", "Browse saved meals")}
                    </button>
                  )}
                  <button
                    className="primary wide"
                    onClick={() => go(items.length ? "save" : "")}
                  >
                    {items.length
                      ? t("Lưu đĩa hiện tại", "Save current plate")
                      : t("Chọn món", "Choose foods")}
                  </button>
                </>
              )}
              {list.map((m) => (
                <section className="meal" key={m.id}>
                  <button
                    className="row"
                    onClick={() => {
                      choose(chosen === m.id ? undefined : m.id);
                      confirmRemove("");
                    }}
                  >
                    <span>{m.name}</span>
                    <b>{display(m.total)} kcal</b>
                    <CaretRight />
                  </button>
                  <small>
                    {slots[m.slot]} {m.day && " · " + m.day + " · " + m.zone}
                  </small>
                  {calendar &&
                    m.day &&
                    (m.day === dateInZone(now, m.zone) ? (
                      <button
                        className="mealCheck"
                        aria-pressed={m.completed}
                        disabled={busy}
                        onClick={() =>
                          send("complete", {
                            id: m.id,
                            completed: !m.completed,
                          })
                        }
                      >
                        {m.completed ? (
                          <CheckCircle weight="fill" />
                        ) : (
                          <Circle />
                        )}
                        {m.completed
                          ? t("Đã ăn", "Eaten")
                          : t("Đánh dấu đã ăn", "Mark as eaten")}
                      </button>
                    ) : (
                      <div className="mealStatus">
                        {m.completed
                          ? t("Đã ăn", "Eaten")
                          : m.day < dateInZone(now, m.zone)
                            ? t("Đã bỏ lỡ", "Missed")
                            : t("Chưa đến ngày", "Upcoming")}
                      </div>
                    ))}
                  {chosen === m.id && (
                    <>
                      <p>
                        {m.items
                          .map(
                            (e) =>
                              (e.food[l] ??
                                lookup.get(e.id)?.[l] ??
                                e.food.vi) +
                              " × " +
                              e.qty +
                              " " +
                              (e.unit === e.food.units.length
                                ? "g"
                                : e.food.units[e.unit]
                                  ? label(e.food.units[e.unit], l)
                                  : "oz"),
                          )
                          .join(", ")}
                      </p>
                      <p>
                        {t(
                          "Dùng lại sẽ thay đĩa hiện tại và tính theo dữ liệu mới nhất.",
                          "Reusing replaces your plate and recalculates using current data.",
                        )}
                      </p>
                      <button className="text" onClick={() => restore(m)}>
                        {t("Dùng lại bữa này", "Reuse meal")}
                        <ArrowRight />
                      </button>
                      <button
                        className="text wide"
                        disabled={busy}
                        onClick={() => {
                          if (deleting === m.id)
                            send("remove", { id: m.id }, panel);
                          else confirmRemove(m.id);
                        }}
                      >
                        <Trash />
                        {deleting === m.id
                          ? t("Xác nhận xóa", "Confirm deletion")
                          : t("Xóa bữa ăn", "Delete meal")}
                      </button>
                    </>
                  )}
                </section>
              ))}
              {list.length > 0 && (
                <button
                  className="text wide"
                  onClick={() => go(calendar ? "saved" : "calendar")}
                >
                  <CalendarDots />
                  {calendar ? titles.saved : titles.calendar}
                </button>
              )}
            </>
          )}
          {panel === "review" && account?.admin && (
            <>
              <input
                aria-label={t("Tìm món", "Search foods")}
                value={query}
                onChange={(e) => search(e.target.value)}
              />
              <select
                size={4}
                value={food.id}
                onChange={(e) => view(lookup.get(e.target.value)!)}
              >
                {searchFoods(query).map((f) => (
                  <option key={f.id} value={f.id}>
                    {f[l]}
                  </option>
                ))}
              </select>
              <h3>{food[l]}</h3>
              <Source food={food} l={l} />
              <p>
                {account.reviews?.find((r) => r.food === food.id)?.accepted ===
                true
                  ? t("Đã duyệt", "Reviewed")
                  : t("Chưa duyệt", "Pending")}
              </p>
              <div className="row">
                {[true, false].map((a) => (
                  <button
                    key={String(a)}
                    disabled={busy}
                    className="text"
                    onClick={() => send("review", { id: food.id, accepted: a })}
                  >
                    {a
                      ? t("Duyệt", "Approve")
                      : t("Cần kiểm tra lại", "Flag for review")}
                  </button>
                ))}
              </div>
            </>
          )}
        </>
      )}
      {err && <p role="alert">{err}</p>}
    </Modal>
  );
}

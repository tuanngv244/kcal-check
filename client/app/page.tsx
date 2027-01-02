"use client";
import { foodPath } from "../lib/food-slug";
import { translator, languages, isLang } from "../lib/i18n";
import { track, trackClick } from "../lib/analytics";
import { asset, miniApp } from "../lib/platform";
import { useState, useEffect, useRef } from "react";
import {
  Calculator,
  CalendarDots,
  BookmarkSimple,
  Globe,
  UserCircle,
  Heart,
  MagnifyingGlass,
  Plus,
  Minus,
  ForkKnife,
  CaretDown,
  CaretRight,
  CaretLeft,
  Trash,
  ShareNetwork,
  SpeakerHigh,
  X,
  SquaresFour,
  Fire,
  Info,
  SpeakerSlash,
  Check,
  ArrowUp,
  StarFour,
} from "@phosphor-icons/react";
import {
  searchFoods,
  lookup,
  initial,
  kcal,
  display,
  total,
  amount,
  units,
  label,
  clean,
  valid,
  recipe,
  type Food,
  type Entry,
  type Lang,
  type Meal,
} from "../lib/food";
import { Mascot } from "./mascot";
import { FoodWheel } from "./food-wheel";
import { InstallKalo } from "./install";
import { wheelSelection } from "../lib/wheel";
import { useFeedback } from "./use-feedback";
import { comment } from "../lib/comments";
import { cats, Picture, Source, Modal } from "./components";
import Account, { type Panel } from "./account";
import { MealReminders } from "./meal-reminders";

export default function Home() {
  const [l, lang] = useState<Lang>("vi");
  const t = translator(l);
  const [ready, init] = useState(false),
    [plate, set] = useState<Entry[]>([]),
    [fav, star] = useState<string[]>([]);
  const { muted, mute, toggle, respond, clear, reaction, speech } =
    useFeedback(l);
  const [cat, category] = useState("all"),
    [q, search] = useState(""),
    [limit, more] = useState(16);
  const [detail, view] = useState<Food>(),
    [wheelOpen, showWheel] = useState(false),
    [wheel, setWheel] = useState<string[]>([]),
    [sheet, show] = useState(false),
    [panel, open] = useState<Panel>("");
  const [plannedDay, planFor] = useState<string>();
  const [account, login] = useState<{
    email: string | null;
    admin: boolean;
    meals: Meal[];
  }>();
  const [scroll, scrolled] = useState(false),
    [last, end] = useState(false);
  const [offline, setOffline] = useState(false);

  const bar = useRef<HTMLDivElement>(null),
    input = useRef<HTMLInputElement>(null);
  const searchEdited = useRef(false);
  const initialQuantity = useRef(0);
  function finishSearch() {
    if (searchEdited.current && filter.trim())
      track("food_search", { has_results: matches.length ? "yes" : "no" });
    searchEdited.current = false;
  }
  function measure() {
    const a = bar.current!;
    scrolled(a.scrollLeft > 4);
    end(a.scrollWidth - a.clientWidth - a.scrollLeft < 5);
  }
  useEffect(() => {
    try {
      const s = JSON.parse(
        (miniApp?.storage ?? localStorage).getItem("kalo1") || "{}",
      );
      if (isLang(s.l)) lang(s.l);
      if (Array.isArray(s.plate) && s.plate.every(valid)) set(s.plate);
      if (Array.isArray(s.fav)) star(s.fav);
      setWheel(wheelSelection(s.wheel));
      if (s.muted === true || (s.muted === undefined && s.level === 0))
        mute(true);
    } catch {}
    init(true);
    if (!miniApp) {
      const url = new URL(location.href);
      if (url.searchParams.get("open") === "privacy") {
        open("privacy");
        url.searchParams.delete("open");
        history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
      const id = url.searchParams.get("food");
      const food = id ? lookup.get(id) : undefined;
      if (food) {
        const entry = {
          id: food.id,
          qty: Number(url.searchParams.get("qty") ?? 1),
          unit: Number(url.searchParams.get("unit") ?? initial(food).unit),
        };
        if (entry.qty > 0 && valid(entry)) {
          set((current) => {
            const previous = current.find((e) => e.id === food.id);
            const next = previous
              ? {
                  ...entry,
                  qty:
                    entry.qty + amount(previous) / units(food)[entry.unit][2],
                }
              : entry;
            return valid(next)
              ? [...current.filter((e) => e.id !== food.id), next]
              : current;
          });
          track("food_add", { entry_point: "seo" });
        }
      }
      if (id !== null) {
        for (const key of ["food", "qty", "unit"]) url.searchParams.delete(key);
        history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
    }
    if (
      !miniApp &&
      new URLSearchParams(location.search).get("open") === "wheel"
    )
      showWheel(true);
    const key = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        !document.querySelector("dialog") &&
        document.activeElement?.tagName !== "INPUT"
      ) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", key);
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("resize", measure);
    };
  }, []);
  useEffect(() => {
    if (miniApp) return;
    let pending: AbortController | undefined;
    function refresh() {
      pending?.abort();
      setOffline(!navigator.onLine);
      if (!navigator.onLine) return;
      pending = new AbortController();
      fetch("/api/account", { cache: "no-store", signal: pending.signal })
        .then(async (response) => {
          if (!response.ok) return;
          const user = await response.json();
          login(user?.email ? user : undefined);
        })
        .catch(() => {});
    }
    refresh();
    window.addEventListener("online", refresh);
    window.addEventListener("offline", refresh);
    return () => {
      pending?.abort();
      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", refresh);
    };
  }, []);
  useEffect(() => {
    if (ready) {
      document.documentElement.lang = l;
      measure();
      try {
        (miniApp?.storage ?? localStorage).setItem(
          "kalo1",
          JSON.stringify({ plate, l, fav, muted, wheel }),
        );
      } catch {}
    }
  }, [ready, plate, l, fav, muted, wheel]);
  const filter = clean(q);
  const matches = searchFoods(filter).filter(
    (f) =>
      cat === "all" || f.cat === cat || (cat === "fav" && fav.includes(f.id)),
  );
  const sum = display(total(plate)),
    has = plate.some((e) => e.qty > 0);
  function update(
    entry: Entry,
    action: "add" | "increase" | "decrease" | "unit" | "manual",
  ) {
    if (!valid(entry)) return;
    const next = plate.some((e) => e.id === entry.id)
      ? plate.map((e) => (e.id === entry.id ? entry : e))
      : [...plate, entry];
    if (total(next) < total(plate)) clear();
    else respond(plate, next, action === "add" || action === "increase");
    set(next);
    if (action !== "add" && action !== "manual")
      track("portion_change", { action });
    return true;
  }
  function remove(id: string) {
    track("food_remove");
    clear();
    set((old) => old.filter((e) => e.id !== id));
  }
  function info(f: Food, source: "plate" | "card") {
    track("food_info", { entry_point: source });
    view(f);
  }
  function add(f: Food, source: "card" | "detail" | "wheel") {
    const old = plate.find((e) => e.id === f.id);
    const added = update(
      old
        ? { ...old, qty: old.qty + (units(f)[old.unit][0] === "g" ? 100 : 1) }
        : initial(f),
      "add",
    );
    if (added) track("food_add", { entry_point: source });
  }
  const reset = () => {
    category("all");
    search("");
    more(16);
    bar.current?.scrollTo({ left: 0 });
  };
  const panelTitle = t("Đĩa của bạn", "Your plate");
  const accountTitle = account
    ? t("Tài khoản", "Account")
    : t("Đăng nhập", "Sign in");
  const wheelTitle = t("Vòng quay món ăn", "Food wheel");
  const contents = (
    <>
      <div className="row plateTitle">
        <ForkKnife size={25} weight="bold" />
        <h2>{panelTitle}</h2>
        <span className="badge">
          {plate.length} {t("món", plate.length === 1 ? "item" : "items")}
        </span>
        {plate.length > 0 && (
          <button
            className="icon"
            onClick={() => open("clear")}
            aria-label={t("Xóa hết", "Clear plate")}
          >
            <Trash size={20} />
          </button>
        )}
      </div>
      {!plate.length ? (
        <div className="empty">
          <img src={asset("/plate.webp")} alt="" />
          <h3>{t("Đĩa còn trống", "Your plate is empty")}</h3>
          <p>
            {t("Nhấn dấu ", "Tap ")}
            <b>+</b>
            {t(" để thêm món nhé!", " to add some food!")}
          </p>
        </div>
      ) : (
        <div className="entries">
          {plate.map((e) => {
            const f = lookup.get(e.id)!,
              opts = units(f),
              step = opts[e.unit][0] === "g" ? 10 : 1;
            return (
              <div className="entry" key={e.id}>
                <div className="row">
                  <button
                    className="entryName"
                    onClick={() => info(f, "plate")}
                  >
                    {f[l]}
                  </button>
                  <strong>{display(kcal(e))} kcal</strong>
                  <button
                    className="icon"
                    aria-label={t("Bỏ ", "Remove ") + f[l]}
                    onClick={() => remove(e.id)}
                  >
                    <X />
                  </button>
                </div>
                <div className="controls">
                  <button
                    aria-label={t("Giảm ", "Decrease ") + f[l]}
                    onClick={() =>
                      e.qty <= step
                        ? remove(e.id)
                        : update({ ...e, qty: e.qty - step }, "decrease")
                    }
                  >
                    <Minus weight="bold" />
                  </button>
                  <input
                    aria-label={t("Số lượng ", "Quantity ") + f[l]}
                    type="number"
                    step="any"
                    min={0}
                    value={e.qty || ""}
                    placeholder="0"
                    onChange={(ev) =>
                      update({ ...e, qty: Number(ev.target.value) }, "manual")
                    }
                    onFocus={(ev) => {
                      initialQuantity.current = e.qty;
                      ev.target.select();
                    }}
                    onBlur={() => {
                      if (e.qty !== initialQuantity.current)
                        track("portion_change", { action: "manual" });
                    }}
                  />
                  <button
                    aria-label={t("Tăng ", "Increase ") + f[l]}
                    onClick={() =>
                      update({ ...e, qty: e.qty + step }, "increase")
                    }
                  >
                    <Plus weight="bold" />
                  </button>
                  <select
                    aria-label={t("Đơn vị ", "Unit ") + f[l]}
                    value={e.unit}
                    onChange={(ev) => {
                      const unit = Number(ev.target.value);
                      update(
                        {
                          ...e,
                          unit,
                          qty:
                            opts[unit][0] === "g"
                              ? Number(amount(e).toFixed(3))
                              : 1,
                        },
                        "unit",
                      );
                    }}
                  >
                    {opts.map((o, i) => (
                      <option key={i} value={i}>
                        {label(o, l)}
                      </option>
                    ))}
                  </select>
                  {!recipe(f) && step === 1 && (
                    <small>≈ {+amount(e).toFixed(1)} g</small>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <div className="row total">
        <Fire size={23} weight="fill" />
        {t("Tổng cộng", "Total")}
        <strong key={sum} aria-live="polite">
          {sum} <small>kcal</small>
        </strong>
      </div>
      <div className="actions">
        <button
          className="primary"
          disabled={!has}
          onClick={trackClick("save_meal", () => open("save"))}
        >
          <BookmarkSimple size={21} weight="bold" />
          {t("Lưu bữa ăn", "Save meal")}
        </button>
        <button
          className="share"
          disabled={!has}
          aria-label={t("Chia sẻ", "Share")}
          onClick={trackClick("share_meal", () => open("share"))}
        >
          <ShareNetwork size={22} weight="bold" />
        </button>
      </div>
    </>
  );
  return (
    <>
      <header>
        <div className="wrap row">
          <button className="brand" onClick={trackClick("brand", reset)}>
            <span />
            Kalo
          </button>
          <nav>
            <button
              className="current"
              onClick={trackClick("calculator", reset)}
            >
              <Calculator weight="fill" />
              {t("Tính kcal", "Calculator")}
            </button>
            <button onClick={trackClick("saved", () => open("saved"))}>
              <BookmarkSimple />
              {t("Đã lưu", "Saved meals")}
            </button>
            <button onClick={trackClick("calendar", () => open("calendar"))}>
              <CalendarDots />
              {t("Lịch ăn", "Meal plan")}
            </button>
          </nav>
          <div className="right">
            {!miniApp && <InstallKalo l={l} />}
            <button
              className="sound"
              onClick={() => {
                toggle();
                track("sound_toggle", { sound_state: muted ? "on" : "off" });
              }}
              title={
                muted
                  ? t("Bật âm thanh", "Turn sound on")
                  : t("Tắt âm thanh", "Mute sound")
              }
              aria-label={
                muted
                  ? t("Bật âm thanh", "Turn sound on")
                  : t("Tắt âm thanh", "Mute sound")
              }
            >
              {muted ? <SpeakerSlash /> : <SpeakerHigh />}
            </button>
            <label className="language">
              <Globe />
              <span aria-hidden>{l.toUpperCase()}</span>
              <CaretDown size={13} weight="bold" />
              <select
                aria-label={t("Ngôn ngữ", "Language")}
                value={l}
                onChange={(event) => {
                  const next = event.currentTarget.value;
                  if (!isLang(next)) return;
                  lang(next);
                  track("language_change", { ui_language: next });
                }}
              >
                {Object.entries(languages).map(([code, name]) => (
                  <option key={code} value={code} lang={code}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="wheelButton"
              aria-label={wheelTitle}
              title={wheelTitle}
              aria-haspopup="dialog"
              onClick={trackClick("wheel_open", () => showWheel(true))}
            >
              <span aria-hidden="true" />
            </button>
            <button
              className="primary login"
              aria-label={accountTitle}
              onClick={trackClick("account", () => open("profile"))}
            >
              <UserCircle />
              <span>{accountTitle}</span>
            </button>
          </div>
        </div>
      </header>
      {offline && (
        <div className="offlineNote" role="status">
          {t(
            "Ngoại tuyến · Vẫn tính kcal và quay món được nhé!",
            "Offline · Calorie counter and wheel are available.",
          )}
        </div>
      )}
      <main className="wrap">
        <section className="hero">
          <div className="copy">
            <h1>
              {t("Hôm nay ", "What’s ")}
              <em>{t("ăn gì?", "cooking?")}</em>
            </h1>
            <p aria-live="polite">{comment(plate, l)}</p>
            <div className="search">
              <MagnifyingGlass size={24} weight="bold" />
              <input
                ref={input}
                type="text"
                placeholder={t(
                  "Tìm món ăn, đồ uống, nguyên liệu...",
                  "Search foods, drinks, ingredients...",
                )}
                aria-label={t("Tìm món", "Search foods")}
                value={q}
                onBlur={finishSearch}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.nativeEvent.isComposing)
                    finishSearch();
                }}
                onChange={(e) => {
                  searchEdited.current = true;
                  search(e.target.value);
                  more(16);
                }}
              />
              {q ? (
                <button
                  className="icon"
                  aria-label={t("Xóa tìm kiếm", "Clear search")}
                  onClick={trackClick("clear_search", () => search(""))}
                >
                  <X />
                </button>
              ) : (
                <kbd>/</kbd>
              )}
            </div>
          </div>
          <div className="art" aria-hidden>
            <i />
            <StarFour className="one" weight="fill" />
            <StarFour className="two" weight="fill" />
            <StarFour className="three" weight="fill" />
            <Mascot reaction={reaction} />
          </div>
        </section>
        <div className="workspace">
          <section className="menu">
            <div className="categories">
              {scroll && (
                <button
                  className="slide prev"
                  aria-label={t("Trước", "Previous")}
                  onClick={() =>
                    bar.current?.scrollBy({ left: -360, behavior: "smooth" })
                  }
                >
                  <CaretLeft weight="bold" />
                </button>
              )}
              <div className="track" ref={bar} onScroll={measure}>
                {cats.map(([key, vi, en, iconId]) => (
                  <button
                    aria-pressed={key === cat}
                    key={key}
                    onClick={(e) => {
                      track("category_select", { category: key });
                      category(key);
                      more(16);
                      e.currentTarget.scrollIntoView({
                        inline: "center",
                        block: "nearest",
                        behavior: "smooth",
                      });
                    }}
                  >
                    {iconId ? (
                      <Picture food={{ id: iconId }} />
                    ) : key === "fav" ? (
                      <img
                        alt=""
                        className="photo"
                        src={asset("/favorite.webp")}
                        width={24}
                        height={24}
                      />
                    ) : (
                      <SquaresFour weight="fill" size={19} />
                    )}
                    {t(vi, en)}
                  </button>
                ))}
              </div>
              {!last && (
                <button
                  className="slide"
                  aria-label={t("Thêm nhóm món", "More categories")}
                  onClick={() =>
                    bar.current?.scrollBy({ left: 360, behavior: "smooth" })
                  }
                >
                  <CaretRight weight="bold" />
                </button>
              )}
            </div>
            <div className="grid">
              {matches.slice(0, limit).map((f) => {
                const e = initial(f),
                  selected = plate.find((v) => v.id === f.id),
                  liked = fav.includes(f.id);
                return (
                  <article
                    key={f.id}
                    className={selected ? "foodCard selected" : "foodCard"}
                  >
                    <button
                      className="dish"
                      onClick={() => add(f, "card")}
                      aria-label={t("Thêm ", "Add ") + f[l]}
                    >
                      <div className="image">
                        <Picture food={f} />
                      </div>
                      <h3>{f[l]}</h3>
                      <span className="nutrition">
                        <b>{display(kcal(e))} kcal</b> / {e.qty}{" "}
                        {label(units(f)[e.unit], l)}
                      </span>
                      <span className="plus">
                        {selected ? (
                          <Check weight="bold" />
                        ) : (
                          <Plus weight="bold" />
                        )}
                      </span>
                    </button>
                    <button
                      className="heart"
                      aria-pressed={liked}
                      aria-label={t("Yêu thích ", "Favorite ") + f[l]}
                      onClick={() => {
                        track("favorite_change", {
                          action: liked ? "remove" : "add",
                        });
                        star(
                          liked
                            ? fav.filter((id) => id !== f.id)
                            : [...fav, f.id],
                        );
                      }}
                    >
                      <Heart weight={liked ? "fill" : "bold"} />
                    </button>
                    <button
                      className="info"
                      title={t("Xem nguồn và khẩu phần", "Source and portions")}
                      aria-label={t("Nguồn ", "Source ") + f[l]}
                      onClick={() => info(f, "card")}
                    >
                      <Info />
                    </button>
                  </article>
                );
              })}
            </div>
            {!matches.length ? (
              <div className="none">
                <h2>
                  {cat === "fav" && !fav.length
                    ? t(
                        "Nhấn trái tim để lưu món yêu thích",
                        "Tap a heart to save favorites",
                      )
                    : t("Không tìm thấy món", "No matches")}
                </h2>
                <button className="text" onClick={reset}>
                  {t("Xem tất cả món", "Show all foods")}
                </button>
              </div>
            ) : (
              limit < matches.length && (
                <button
                  className="more"
                  onClick={trackClick("show_more", () => more(limit + 16))}
                >
                  {t("Xem thêm", "Show more")}
                  <CaretDown />
                </button>
              )
            )}
          </section>
          <aside className="plateSidebar">{contents}</aside>
        </div>
        {!miniApp && (
          <section className="seoExplore" aria-label="Khám phá Kalo">
            <h2>Khám phá cùng Kalo</h2>
            <div>
              <a href="/foods">Thư viện calories món ăn</a>
              <a href="/calories-calculator">Tính calories</a>
              <a href="/bmi-calculator">Tính BMI</a>
              <a href="/tdee-calculator">Tính TDEE</a>
              <a href="/blog">Góc kiến thức</a>
              <a href="/about">Nguồn dữ liệu</a>
            </div>
          </section>
        )}
        <footer>
          Kalo ·{" "}
          {t(
            "Năng lượng chỉ mang tính tham khảo.",
            "Energy values are estimates.",
          )}{" "}
          {miniApp || offline ? (
            <button
              className="text"
              onClick={trackClick("privacy", () => open("privacy"))}
            >
              {t("Quyền riêng tư", "Privacy")}
            </button>
          ) : (
            <>
              <a
                href="/privacy"
                onClick={() => track("ui_click", { control: "privacy" })}
              >
                {t("Quyền riêng tư", "Privacy")}
              </a>
              {" · "}
              <a href="/contact">{t("Liên hệ", "Contact")}</a>
            </>
          )}
        </footer>
      </main>
      {speech && !sheet && (
        <div className="speech" role="status">
          <img src={asset("/kalo.webp")} alt="Kalo" />
          {speech}
        </div>
      )}
      <button
        className="mobileBar primary"
        onClick={trackClick("plate", () => show(true))}
      >
        <ForkKnife />
        {plate.length} {t("món", "items")}
        <b>{sum} kcal</b>
        <ArrowUp />
      </button>
      {wheelOpen && (
        <FoodWheel
          l={l}
          muted={muted}
          title={wheelTitle}
          selection={wheel}
          save={setWheel}
          close={() => showWheel(false)}
          add={(food) => add(food, "wheel")}
        />
      )}
      {sheet && (
        <Modal l={l} title={panelTitle} close={() => show(false)}>
          <div className="mobilePlate">
            {speech && (
              <p className="sheetSpeech" role="status">
                {speech}
              </p>
            )}
            {contents}
          </div>
        </Modal>
      )}
      <MealReminders meals={account?.meals ?? []} l={l} />
      {detail && (
        <Modal l={l} title={detail[l]} close={() => view(undefined)}>
          <div className="image">
            <Picture food={detail} />
          </div>
          <Source l={l} food={detail} />
          {!miniApp && !offline && (
            <a
              className="text"
              onClick={() => track("ui_click", { control: "food_details" })}
              href={
                l === "vi"
                  ? foodPath(detail)
                  : "/food/" + detail.id + "?lang=" + l
              }
              target="_blank"
            >
              {t("Trang chi tiết món", "Food details")}
            </a>
          )}
          <button
            className="primary wide"
            onClick={() => {
              add(detail, "detail");
              view(undefined);
            }}
          >
            <Plus />
            {t("Thêm vào đĩa", "Add to plate")}
          </button>
        </Modal>
      )}
      {panel &&
        (offline && !["share", "clear", "privacy"].includes(panel) ? (
          <Modal
            l={l}
            title={t("Đang ngoại tuyến", "You're offline")}
            close={() => open("")}
          >
            <p>
              {t(
                "Đĩa của bạn vẫn được giữ trên thiết bị. Kết nối mạng để đăng nhập, lưu bữa hoặc xem lịch ăn.",
                "Your plate stays on this device. Reconnect to sign in, save meals or view your plan.",
              )}
            </p>
            <button className="primary wide" onClick={() => open("")}>
              {t("Quay lại", "Go back")}
            </button>
          </Modal>
        ) : (
          <Account
            {...{ panel, l, account, login, plate }}
            initialDay={panel === "save" ? plannedDay : undefined}
            chooseFoods={(day) => {
              planFor(day);
              open("");
              show(false);
              reset();
              requestAnimationFrame(() => input.current?.focus());
            }}
            open={(next) => {
              if (panel === "save" || !account || next === "calendar")
                planFor(undefined);
              open(next);
            }}
            replace={(items: Entry[]) => {
              planFor(undefined);
              clear();
              set(items);
              show(false);
              open("");
            }}
          />
        ))}
    </>
  );
}

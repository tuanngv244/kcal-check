import { translator } from "../lib/i18n";
import { asset, miniApp } from "../lib/platform";
import { track, trackClick } from "../lib/analytics";
import { useEffect, useRef, useState } from "react";
import {
  ArrowClockwise,
  Check,
  PencilSimple,
  Plus,
  X,
} from "@phosphor-icons/react";
import {
  searchFoods,
  display,
  initial,
  kcal,
  lookup,
  type Food,
  type Lang,
} from "../lib/food";
import { dailyDishes, localDay, wheelLimit } from "../lib/wheel";
import { Modal, Picture } from "./components";
import "./wheel.css";
import ShareActions from "./share-actions";

type Props = {
  l: Lang;
  muted: boolean;
  title: string;
  selection: string[];
  save: (ids: string[]) => void;
  close: () => void;
  add: (food: Food) => void;
};

export function FoodWheel({
  l,
  muted,
  title,
  selection,
  save,
  close,
  add,
}: Props) {
  const t = translator(l);
  const [editing, edit] = useState(false);
  const [day, setDay] = useState(localDay);
  useEffect(() => {
    const now = new Date();
    const midnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
    );
    const refresh = () => setDay(localDay());
    const timer = window.setTimeout(
      refresh,
      midnight.getTime() - now.getTime(),
    );
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [day]);
  const custom = selection.length > 0;
  const items = custom
    ? selection.map((id) => lookup.get(id)!)
    : dailyDishes(day);
  return (
    <Modal
      l={l}
      title={editing ? t("Chọn món để quay", "Choose foods") : title}
      close={close}
    >
      {editing ? (
        <WheelPicker
          l={l}
          selection={selection}
          save={(ids) => {
            save(ids);
            track("wheel_config", {
              wheel_mode: ids.length ? "custom" : "daily",
            });
            edit(false);
          }}
          cancel={() => edit(false)}
        />
      ) : (
        <SpinGame
          key={custom ? "custom" : day}
          l={l}
          muted={muted}
          items={items}
          custom={custom}
          edit={() => edit(true)}
          choose={(food) => {
            add(food);
            close();
          }}
        />
      )}
    </Modal>
  );
}

const colors = ["#ffe1a1", "#ffb196", "#bde5c2", "#ffdf8a", "#ffc1c3"];

function SpinGame({
  l,
  muted,
  items,
  custom,
  edit,
  choose,
}: {
  l: Lang;
  muted: boolean;
  items: Food[];
  custom: boolean;
  edit: () => void;
  choose: (food: Food) => void;
}) {
  const t = translator(l);
  const [shareFailed, failShare] = useState(false);
  const [webShare, showWebShare] = useState(false);
  const rotor = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  useEffect(() => () => audio.current?.pause(), []);
  const [winner, setWinner] = useState<number>();
  const [spinning, spin] = useState(false);
  const step = 360 / items.length;
  const angle = -(winner ?? 0) * step;
  const result = winner === undefined || spinning ? undefined : items[winner];
  const slices = items.map((_, i) => {
    const color =
      i === items.length - 1 && i % colors.length === 0
        ? colors[2]
        : colors[i % colors.length];
    return color + " " + i * step + "deg " + (i + 1) * step + "deg";
  });
  function turn() {
    failShare(false);
    showWebShare(false);
    const disk = rotor.current;
    if (!disk || spinning) return;
    track("wheel_spin", { wheel_mode: custom ? "custom" : "daily" });
    const target = Math.floor(Math.random() * items.length);
    setWinner(target);
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    audio.current?.pause();
    if (!muted) {
      // The full clip includes the win cue at 3.5s so both sounds use one user gesture.
      const clip = new Audio(
        asset(reduced ? "/audio/win.mp3" : "/audio/wheel.mp3"),
      );
      audio.current = clip;
      clip.volume = 0.65;
      void clip.play().catch(() => {});
    }
    if (reduced) return;
    spin(true);
    // Each dish stays upright as the wheel slows to the center of the winning slice.
    const rotate = (node: Element, sign: number) =>
      node.animate(
        [angle, 5 * 360 - target * step].map((a) => ({
          transform: "rotate(" + sign * a + "deg)",
        })),
        { duration: 3500, easing: "cubic-bezier(.13,.66,.14,1)" },
      );
    disk.querySelectorAll("img").forEach((img) => rotate(img, -1));
    rotate(disk, 1).onfinish = () => spin(false);
  }
  return (
    <div className="wheelGame">
      <div className="wheelTools">
        <span>
          {items.length}{" "}
          {custom
            ? t("món tự chọn", "custom foods")
            : t("món hôm nay", "foods today")}
        </span>
        <button
          className="text"
          disabled={spinning}
          onClick={trackClick("wheel_customize", edit)}
        >
          <PencilSimple weight="bold" />
          {t("Tự chọn món", "Customize")}
        </button>
      </div>
      <div className="wheelStage">
        <div className="wheelRim">
          <div
            className="wheelRotor"
            ref={rotor}
            style={{
              transform: "rotate(" + angle + "deg)",
              background:
                "conic-gradient(from " +
                -step / 2 +
                "deg," +
                slices.join(",") +
                ")",
            }}
          >
            {items.map((food, i) => {
              const radians = (i * step * Math.PI) / 180;
              return (
                <div className="wheelSlice" key={food.id}>
                  <i
                    style={{ transform: "rotate(" + (i - 0.5) * step + "deg)" }}
                  />
                  <img
                    src={asset("/food/" + food.id + ".webp")}
                    title={food[l]}
                    alt={food[l]}
                    style={{
                      left: 50 + 34 * Math.sin(radians) + "%",
                      top: 50 - 34 * Math.cos(radians) + "%",
                      width: Math.min(28, 191 / items.length) + "%",
                      transform: "rotate(" + -angle + "deg)",
                    }}
                  />
                </div>
              );
            })}
          </div>
          <div className="wheelHub" />
          <div className="wheelPointer" />
        </div>
      </div>
      <div role="status" aria-live="polite">
        {result && (
          <div className="wheelWinner">
            <Picture food={result} />
            <h3>{result[l]}</h3>
            <strong>{display(kcal(initial(result)))} kcal</strong>
          </div>
        )}
      </div>
      <div className="wheelActions">
        <button
          className={result ? "again" : "primary"}
          disabled={spinning}
          onClick={turn}
        >
          <ArrowClockwise weight="bold" size={21} />
          {spinning
            ? t("Đang quay…", "Spinning…")
            : result
              ? t("Quay lại", "Spin again")
              : t("Quay nào!", "Spin!")}
        </button>
        {result && (
          <button className="primary" onClick={() => choose(result)}>
            <Plus weight="bold" />
            {t("Thêm vào đĩa", "Add to plate")}
          </button>
        )}
      </div>
      {result && !miniApp && (
        <div className="wheelWebShare">
          <button
            className="text wide"
            aria-expanded={webShare}
            onClick={() => showWebShare(!webShare)}
          >
            {t("Chia sẻ kết quả", "Share this pick")}
          </button>
          {webShare && (
            <ShareActions items={[initial(result)]} l={l} kind="wheel" />
          )}
        </div>
      )}
      {result && miniApp && (
        <button
          className="text wide"
          onClick={() => {
            failShare(false);
            void miniApp
              ?.share(
                t("Kalo chọn món ", "Kalo picked ") +
                  result[l] +
                  " · " +
                  display(kcal(initial(result))) +
                  " kcal",
              )
              .catch(() => failShare(true));
          }}
        >
          {t("Chia sẻ món qua Zalo", "Share pick via Zalo")}
        </button>
      )}
      {result && shareFailed && (
        <p role="alert">
          {t(
            "Hãy mở Kalo trong Zalo để chia sẻ.",
            "Open Kalo in Zalo to share.",
          )}
        </p>
      )}
    </div>
  );
}

function WheelPicker({
  l,
  selection,
  save,
  cancel,
}: Pick<Props, "l" | "selection" | "save"> & { cancel: () => void }) {
  const t = translator(l);
  const [draft, setDraft] = useState(selection);
  const [query, search] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const matches = searchFoods(query);
  const remove = (id: string) => setDraft(draft.filter((x) => x !== id));
  return (
    <div className="wheelPicker">
      <div className="wheelTools">
        <span>
          {t("Chọn 2–10 món", "Pick 2–10 foods")} · {draft.length}/{wheelLimit}
        </span>
        {draft.length ? (
          <button className="text" onClick={() => setDraft([])}>
            {t("Bỏ chọn tất cả", "Clear selection")}
          </button>
        ) : (
          <button
            className="text"
            onClick={() => setDraft(dailyDishes(localDay()).map((f) => f.id))}
          >
            {t("Lấy 10 món hôm nay", "Load today’s 10")}
          </button>
        )}
      </div>
      {draft.length > 0 && (
        <div className="wheelPicked">
          {draft.map((id) => (
            <button
              key={id}
              onClick={() => remove(id)}
              aria-label={t("Bỏ ", "Remove ") + lookup.get(id)![l]}
              title={lookup.get(id)![l]}
            >
              <Picture food={{ id }} />
              <X weight="bold" />
            </button>
          ))}
        </div>
      )}
      <input
        type="search"
        placeholder={t("Tìm món ăn…", "Search foods…")}
        aria-label={t("Tìm món để quay", "Search wheel foods")}
        value={query}
        onChange={(e) => {
          search(e.target.value);
          list.current?.scrollTo(0, 0);
        }}
      />
      <div className="wheelOptions" ref={list}>
        {matches.map((f) => {
          const selected = draft.includes(f.id);
          return (
            <button
              key={f.id}
              aria-pressed={selected}
              disabled={!selected && draft.length === wheelLimit}
              onClick={() =>
                selected ? remove(f.id) : setDraft([...draft, f.id])
              }
            >
              <Picture food={f} />
              {f[l]}
              {selected ? <Check weight="bold" /> : <Plus />}
            </button>
          );
        })}
        {!matches.length && (
          <p>{t("Không tìm thấy món", "No matching foods")}</p>
        )}
      </div>
      <div className="wheelActions">
        <button className="again" onClick={cancel}>
          {t("Hủy", "Cancel")}
        </button>
        <button
          className="primary"
          disabled={draft.length === 1}
          onClick={() => save(draft)}
        >
          {draft.length
            ? t("Áp dụng", "Apply")
            : t("Dùng mặc định", "Use default")}
        </button>
      </div>
    </div>
  );
}

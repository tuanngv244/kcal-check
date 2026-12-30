"use client";
import { translator } from "../lib/i18n";
import { asset, miniApp } from "../lib/platform";
import { useEffect, useRef, type ReactNode } from "react";
import { X, ArrowSquareOut } from "@phosphor-icons/react";
import ingredients from "../../data/ingredients.json";
import {
  lookup,
  label,
  usdaUrl,
  type Food,
  type Lang,
  recipe,
  sourceUrl,
} from "../lib/food";

// Category thumbnails use the same ID-based assets as the food cards.
export const cats = [
  ["all", "Tất cả", "All", ""],
  ["vn", "Món Việt", "Vietnamese", "vn57"],
  ["world", "Món quốc tế", "World", "dish151"],
  ["snack", "Ăn vặt", "Snacks", "dish126"],
  ["carb", "Tinh bột", "Carbs", "168878"],
  ["protein", "Đạm", "Protein", "171534"],
  ["veg", "Rau củ", "Veggies", "170379"],
  ["fruit", "Trái cây", "Fruit", "171688"],
  ["drink", "Đồ uống", "Drinks", "169098"],
  ["other", "Khác", "Other", "173414"],
  ["fav", "Yêu thích", "Favorites", ""],
] as const;

export function Picture({ food }: { food: Pick<Food, "id"> }) {
  return (
    <img
      className="photo"
      src={asset("/food/" + food.id + ".webp")}
      loading="lazy"
      decoding="async"
      width={128}
      height={128}
      alt=""
    />
  );
}

export function Source({ food: f, l }: { food: Food; l: Lang }) {
  const t = translator(l);
  return (
    <section className="source">
      <h3>{t("Nguồn dinh dưỡng", "Nutrition source")}</h3>
      {miniApp ? (
        <strong>
          {recipe(f) ? f.source : "USDA SR Legacy 04/2018 · " + f.id}
        </strong>
      ) : (
        <a href={sourceUrl(f)} rel="noreferrer" target="_blank">
          {recipe(f) ? f.source : "USDA SR Legacy 04/2018 · " + f.id}{" "}
          <ArrowSquareOut />
        </a>
      )}
      {f.parts ? (
        <>
          <p>
            {t(
              "Ước tính một phần từ các nguyên liệu tham khảo dưới đây. Công thức thực tế có thể khác.",
              "Estimated per serving from these reference ingredients. Actual recipes may differ.",
            )}
          </p>
          {f.parts.map(([id, grams]) => {
            const food = lookup.get(id);
            const ref = food ?? ingredients[id as keyof typeof ingredients];
            const name = ref[l];
            return (
              <p key={id}>
                {miniApp ? (
                  name
                ) : (
                  <a href={usdaUrl(id)} rel="noreferrer" target="_blank">
                    {name}
                  </a>
                )}
                {" · "}
                {grams} g · {ref.kcal} kcal / 100 g
              </p>
            );
          })}
        </>
      ) : (
        <p>
          {recipe(f)
            ? t(
                "Tính theo một suất trong tài liệu. Khẩu phần thực tế có thể khác.",
                "Per serving in the cited recipe. Portions can vary.",
              )
            : f.kcal + " kcal / 100 g · " + f.source}
        </p>
      )}
      {f.id === "vn57" && (
        <p>
          {t(
            "140 g bánh phở, 97 g thịt bò, 3 g mỡ và 330 ml nước dùng.",
            "140 g rice noodles, 97 g beef, 3 g fat and 330 ml broth.",
          )}
        </p>
      )}
      {!recipe(f) &&
        f.units.map((u) => (
          <p key={u[1]}>
            1 {label(u, l)} = {u[2]} g <small>({u[4]})</small>
          </p>
        ))}
    </section>
  );
}
export function Modal({
  title,
  heading,
  className,
  close,
  children,
  l,
}: {
  title: string;
  heading?: ReactNode;
  className?: string;
  close: () => void;
  children: ReactNode;
  l: Lang;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={className}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inner">
        <div className="row">
          {heading ?? <h2>{title}</h2>}
          <button
            className="icon"
            onClick={close}
            aria-label={translator(l)("Đóng", "Close")}
          >
            <X size={21} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

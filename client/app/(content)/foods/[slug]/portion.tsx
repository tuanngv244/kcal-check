"use client";
import { useState } from "react";
import {
  display,
  initial,
  kcal,
  units,
  label,
  type Food,
} from "../../../../lib/food";
export default function Portion({ food }: { food: Food }) {
  const first = initial(food);
  const [qty, setQty] = useState(String(first.qty));
  const [unit, setUnit] = useState(first.unit);
  const value = Number(qty);
  const ok =
    qty.trim() !== "" &&
    Number.isFinite(value) &&
    value > 0 &&
    value * units(food)[unit][2] <=
      (food.parts || food.cat === "vn" ? 100 : 20000);
  return (
    <div className="portionTool">
      <h2>Tính theo phần bạn ăn</h2>
      <div className="portionInputs">
        <label>
          Số lượng
          <input
            type="number"
            min="0.01"
            step="any"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
          />
        </label>
        <label>
          Đơn vị
          <select
            value={unit}
            onChange={(e) => {
              const i = Number(e.target.value);
              setUnit(i);
              setQty(units(food)[i][0] === "g" ? "100" : "1");
            }}
          >
            {units(food).map((u, i) => (
              <option key={i} value={i}>
                {label(u, "vi")}
              </option>
            ))}
          </select>
        </label>
      </div>
      <output aria-live="polite">
        {ok
          ? display(kcal({ id: food.id, qty: value, unit }, food)) + " kcal"
          : "Nhập khẩu phần hợp lệ"}
      </output>
      {ok && (
        <a
          className="contentButton"
          href={
            "/?food=" +
            encodeURIComponent(food.id) +
            "&qty=" +
            value +
            "&unit=" +
            unit
          }
        >
          Thêm vào đĩa của tôi
        </a>
      )}
      <small>Sẽ cộng vào đĩa đang có trên thiết bị này.</small>
    </div>
  );
}

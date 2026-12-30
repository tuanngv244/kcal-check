"use client";
import { useState, type FormEvent } from "react";
import {
  bmi,
  bmiGroup,
  ree,
  protein,
  water,
  type ToolName,
} from "../../../lib/nutrition-tools";
import { track } from "../../../lib/analytics";
export default function Calculator({ tool }: { tool: ToolName }) {
  const [result, setResult] = useState<{
    value: string;
    unit: string;
    detail: string;
  }>();
  const body = tool === "bmr-calculator" || tool === "tdee-calculator";
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const kg = Number(d.get("kg")),
      cm = Number(d.get("cm")),
      age = Number(d.get("age")),
      sex = d.get("sex") === "male" ? "male" : "female";
    let value = 0,
      unit = "",
      detail = "";
    if (tool === "bmi-calculator") {
      value = bmi(kg, cm);
      unit = "kg/m²";
      detail = bmiGroup(value);
    }
    if (body) {
      const rest = ree(kg, cm, age, sex);
      value = rest * (tool === "tdee-calculator" ? Number(d.get("pal")) : 1);
      unit = "kcal/ngày";
      detail =
        tool === "tdee-calculator"
          ? "Năng lượng duy trì ước tính. Nhu cầu thực tế có thể khác."
          : "Năng lượng lúc nghỉ (REE), chưa bao gồm hoạt động cả ngày.";
    }
    if (tool === "protein-calculator") {
      value = protein(kg);
      unit = "g/ngày";
      detail = "Mức tham chiếu chung EFSA · 0,83 g/kg/ngày.";
    }
    if (tool === "water-calculator") {
      value = water(sex) / 1000;
      unit = "lít/ngày";
      detail =
        "Tổng nước từ đồ ăn và đồ uống, tương đương " +
        (water(sex) / Number(d.get("cup"))).toFixed(1) +
        " cốc. Không phải lượng nước lọc cần uống thêm.";
    }
    if (!Number.isFinite(value) || value <= 0) return;
    setResult({
      value: body ? String(Math.round(value)) : value.toFixed(1),
      unit,
      detail,
    });
    track("calculator_use", { calculator: tool });
  }
  return (
    <form
      className="nutritionForm"
      onSubmit={submit}
      onChange={() => setResult(undefined)}
    >
      <h2>Thông tin của bạn</h2>
      <p>
        Kết quả tính ngay trên thiết bị. Các số đo không được gửi vào sự kiện
        thống kê.
      </p>
      <div className="formFields">
        {tool !== "water-calculator" && (
          <label>
            Cân nặng (kg)
            <input
              required
              type="number"
              name="kg"
              min="1"
              max="500"
              step="0.1"
              placeholder="60"
            />
          </label>
        )}
        {(body || tool === "bmi-calculator") && (
          <label>
            Chiều cao (cm)
            <input
              required
              type="number"
              name="cm"
              min="50"
              max="250"
              step="0.1"
              placeholder="165"
            />
          </label>
        )}
        {body && (
          <label>
            Tuổi (19–78)
            <input
              required
              type="number"
              name="age"
              min="19"
              max="78"
              step="1"
              placeholder="30"
            />
          </label>
        )}
        {(body || tool === "water-calculator") && (
          <label>
            Giới tính theo công thức
            <select name="sex" defaultValue="female">
              <option value="female">Nữ</option>
              <option value="male">Nam</option>
            </select>
          </label>
        )}
        {tool === "tdee-calculator" && (
          <label className="fullField">
            Mức hoạt động
            <select name="pal" defaultValue="1.4">
              <option value="1.4">Ít hoạt động / nhẹ · 1,4</option>
              <option value="1.7">Hoạt động vừa · 1,7</option>
              <option value="2.0">Hoạt động nhiều · 2,0</option>
            </select>
          </label>
        )}
        {tool === "water-calculator" && (
          <label>
            Dung tích cốc (ml)
            <input
              name="cup"
              type="number"
              min="50"
              max="1000"
              step="10"
              defaultValue="250"
              required
            />
          </label>
        )}
      </div>
      <p className="eligibility">
        Dành cho người{" "}
        {tool === "bmi-calculator" ? "từ 20 tuổi" : "trưởng thành"}, không mang
        thai hoặc cho con bú và không đang theo chế độ dinh dưỡng điều trị.
      </p>
      <button className="contentButton" type="submit">
        Xem kết quả
      </button>
      <div aria-live="polite">
        {result && (
          <div className="toolResult">
            <strong>{result.value}</strong> {result.unit}
            <p>{result.detail}</p>
            <a href="/">Tính calories bữa ăn →</a>
          </div>
        )}
      </div>
    </form>
  );
}

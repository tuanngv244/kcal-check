import { notFound } from "next/navigation";
import {
  toolNames,
  toolsInfo,
  type ToolName,
} from "../../../lib/nutrition-tools";
import { meta, origin } from "../../../lib/seo";
import { Breadcrumb, JsonLd, FoodCards } from "../ui";
import Calculator from "./calculator";
type Props = { params: Promise<{ tool: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return toolNames.map((tool) => ({ tool }));
}
function get(s: string) {
  return toolNames.includes(s as ToolName) ? (s as ToolName) : null;
}
export async function generateMetadata({ params }: Props) {
  const key = get((await params).tool);
  return key
    ? meta(toolsInfo[key].title + " | Kalo", toolsInfo[key].intro, "/" + key)
    : {};
}
export default async function ToolPage({ params }: Props) {
  const key = get((await params).tool);
  if (!key) notFound();
  const info = toolsInfo[key];
  return (
    <>
      <Breadcrumb items={[{ name: info.title, path: "/" + key }]} />
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: info.title,
          url: origin + "/" + key,
          applicationCategory: "HealthApplication",
          operatingSystem: "Web",
          inLanguage: "vi",
          description: info.intro,
          isAccessibleForFree: true,
        }}
      />
      <div className="contentHero">
        <div>
          <p className="eyebrow">CÔNG CỤ KALO</p>
          <h1>{info.title}</h1>
          <p>{info.intro}</p>
          {key === "calories-calculator" && (
            <a className="contentButton" href="/">
              Mở bộ tính bữa ăn
            </a>
          )}
        </div>
        <img
          src="/kalo.webp"
          width={220}
          height={220}
          alt="Kalo đồng hành cùng bữa ăn"
        />
      </div>
      <div className="articleColumns">
        <div className="prose">
          <h2>Cách tính</h2>
          <p className="formula">{info.formula}</p>
          <h2>Đọc kết quả thế nào?</h2>
          <p>{info.note}</p>
          <h2>Nguồn phương pháp</h2>
          <p>
            <a href={info.source}>{info.sourceName}</a>
            {key === "tdee-calculator" && (
              <>
                {" "}
                ·{" "}
                <a href={toolsInfo["bmr-calculator"].source}>
                  Công thức REE Mifflin–St Jeor
                </a>
              </>
            )}
          </p>
          <p>
            <a href="/about">Cách Kalo sử dụng dữ liệu</a>
          </p>
          {key === "calories-calculator" && (
            <>
              <h2>Ba bước tính một bữa ăn</h2>
              <ol>
                <li>Tìm món hoặc nguyên liệu bạn đã ăn.</li>
                <li>Chọn đúng đơn vị rồi nhập lượng ăn.</li>
                <li>Xem tổng kcal, lưu bữa hoặc chia sẻ ảnh.</li>
              </ol>
            </>
          )}
        </div>
        {key !== "calories-calculator" && <Calculator tool={key} />}
      </div>
      {key === "calories-calculator" && (
        <>
          <h2>Bắt đầu với món quen</h2>
          <FoodCards />
        </>
      )}
      <h2>Công cụ liên quan</h2>
      <div className="categoryLinks">
        {toolNames
          .filter((x) => x !== key)
          .map((x) => (
            <a href={"/" + x} key={x}>
              {toolsInfo[x].title}
              <span>Mở công cụ →</span>
            </a>
          ))}
      </div>
      <p>
        <a href="/blog">Đọc thêm trong góc kiến thức →</a>
      </p>
    </>
  );
}

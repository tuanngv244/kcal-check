import { foods } from "../../../lib/food";
import { categories, meta } from "../../../lib/seo";
import { Breadcrumb, FoodCards } from "../ui";
export const metadata = meta(
  "Bảng calories thực phẩm và món ăn Việt Nam | Kalo",
  "Tra cứu calories, khẩu phần và nguồn dữ liệu của món Việt, đồ uống, trái cây và nguyên liệu. Chọn món để tính kcal bữa ăn.",
  "/foods",
);
export default function FoodIndex() {
  return (
    <>
      <Breadcrumb items={[{ name: "Thư viện món ăn", path: "/foods" }]} />
      <div className="contentHero">
        <div>
          <p className="eyebrow">THƯ VIỆN MÓN ĂN</p>
          <h1>
            Món quen mỗi ngày.
            <br />
            Hiểu thêm một chút.
          </h1>
          <p>
            {foods.length} món ăn và nguyên liệu có khẩu phần, calories và nguồn
            tham khảo. Chọn một nhóm để khám phá.
          </p>
          <a className="contentButton" href="/">
            Tìm món & tính bữa ăn
          </a>
        </div>
        <img
          src="/kalo-book.webp"
          width={220}
          height={299}
          alt="Kalo ôm sổ món ăn"
        />
      </div>
      <div className="categoryLinks">
        {Object.entries(categories).map(([key, name]) => (
          <a key={key} href={"/foods/category/" + key}>
            {name}
            <span>{foods.filter((f) => f.cat === key).length} món</span>
          </a>
        ))}
      </div>
      <h2>Món thường gặp</h2>
      <FoodCards />
    </>
  );
}

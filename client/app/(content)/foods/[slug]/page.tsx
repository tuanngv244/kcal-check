import { notFound } from "next/navigation";
import {
  foods,
  initial,
  kcal,
  display,
  label,
  units,
  recipe,
  sourceUrl,
  usdaUrl,
  lookup,
  amount,
} from "../../../../lib/food";
import ingredients from "../../../../../data/ingredients.json";
import {
  categories,
  foodPages,
  foodPath,
  meta,
  origin,
} from "../../../../lib/seo";
import { Breadcrumb, FoodCards, JsonLd } from "../../ui";
import Portion from "./portion";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return [...foodPages.keys()].map((slug) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const f = foodPages.get((await params).slug);
  if (!f) return {};
  const e = initial(f);
  return meta(
    f.vi + " bao nhiêu calo? Khẩu phần & cách tính | Kalo",
    f.vi +
      " có khoảng " +
      display(kcal(e)) +
      " kcal / " +
      e.qty +
      " " +
      label(units(f)[e.unit], "vi") +
      ". Xem khẩu phần, nguồn dữ liệu và tự tính calories theo lượng bạn ăn.",
    foodPath(f),
    "/food/" + f.id + ".webp",
  );
}
export default async function FoodPage({ params }: Props) {
  const f = foodPages.get((await params).slug);
  if (!f) notFound();
  const e = initial(f),
    portion = e.qty + " " + label(units(f)[e.unit], "vi"),
    energy = display(kcal(e));
  const related = foods
    .filter((x) => x.cat === f.cat && x.id !== f.id)
    .slice(0, 6);
  const path = foodPath(f);
  return (
    <>
      <Breadcrumb
        items={[
          { name: "Thư viện món ăn", path: "/foods" },
          { name: categories[f.cat], path: "/foods/category/" + f.cat },
          { name: f.vi, path },
        ]}
      />
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: f.vi + " bao nhiêu calo?",
          url: origin + path,
          inLanguage: "vi",
          description: energy + " kcal / " + portion,
          primaryImageOfPage: origin + "/food/" + f.id + ".webp",
          about: { "@type": "Thing", name: f.vi },
          citation: sourceUrl(f),
        }}
      />
      <div className="foodHero">
        <div>
          <p className="eyebrow">{categories[f.cat]}</p>
          <h1>
            {f.vi}
            <br />
            <span>bao nhiêu calo?</span>
          </h1>
          <p className="calorieAnswer">
            Khoảng <strong>{energy}</strong> kcal <span>/ {portion}</span>
          </p>
          <p>
            Giá trị tham khảo theo dữ liệu bên dưới. Kích thước khẩu phần và
            cách chế biến thực tế có thể làm thay đổi kết quả.
          </p>
        </div>
        <img
          src={"/food/" + f.id + ".webp"}
          width={280}
          height={280}
          fetchPriority="high"
          alt={f.vi}
        />
      </div>
      <div className="articleColumns">
        <div className="prose">
          <h2>Khẩu phần tham khảo</h2>
          {!recipe(f) && (
            <p>
              Dữ liệu gốc ghi {f.kcal} kcal / 100 g. Khẩu phần {portion} tương
              đương {amount(e)} g phần ăn được.
            </p>
          )}
          <div className="tableScroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Lượng ăn</th>
                  <th scope="col">Năng lượng</th>
                </tr>
              </thead>
              <tbody>
                {[0.5, 1, 1.5, 2].map((mult) => (
                  <tr key={mult}>
                    <td>
                      {e.qty * mult} {label(units(f)[e.unit], "vi")}
                    </td>
                    <td>{display(kcal({ ...e, qty: e.qty * mult }))} kcal</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h2>Cách tính calories của {f.vi.toLowerCase()}</h2>
          <p>
            {recipe(f)
              ? "Dữ liệu được tính theo một suất tham khảo. Nhân kcal của một suất với số suất bạn ăn."
              : "Dữ liệu được tính trên 100 g phần ăn được. Nhân số gram bạn ăn với kcal trên 100 g rồi chia cho 100."}
          </p>
          <p className="formula">
            {recipe(f)
              ? display(f.kcal) + " kcal × số suất"
              : f.kcal + " kcal × khối lượng (g) ÷ 100"}
          </p>
          {f.parts && (
            <>
              <h2>Trong khẩu phần này có gì?</h2>
              <p>
                Công thức tham khảo của Kalo dùng các nguyên liệu sau. Khối
                lượng không đại diện cho mọi quán hoặc mọi cách nấu.
              </p>
              <ul>
                {f.parts.map(([id, grams]) => {
                  const ref =
                    lookup.get(id) ??
                    ingredients[id as keyof typeof ingredients];
                  return (
                    <li key={id}>
                      <a href={usdaUrl(id)}>{ref.vi}</a> · {grams} g
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          <h2>Nguồn và giới hạn dữ liệu</h2>
          <p>
            <a href={sourceUrl(f)}>
              {f.parts
                ? "USDA FoodData Central · dữ liệu nguyên liệu"
                : recipe(f)
                  ? f.source
                  : `USDA SR Legacy 04/2018 · FDC ${f.id} · ${f.source}`}
            </a>
            {f.parts
              ? " được Kalo dùng để ước tính năng lượng cho công thức ở trên."
              : "."}
          </p>
          <p>
            {f.id === "vn57"
              ? "Khẩu phần trong tài liệu gồm 140 g bánh phở, 97 g thịt bò, 3 g mỡ và 330 ml nước dùng."
              : !recipe(f)
                ? "Cân phần ăn được và chọn đúng trạng thái sống hoặc chín trong tên thực phẩm để đối chiếu."
                : "Lượng cơm, bánh, thịt, dầu và nước sốt có thể khác giữa các suất cùng tên."}
          </p>
          <p>
            Trang này hiện có dữ liệu năng lượng. Protein, carbohydrate và chất
            béo chưa được xác minh đầy đủ nên chưa hiển thị.{" "}
            <a href="/about">Đọc phương pháp dữ liệu</a>.
          </p>
          <h2>Câu hỏi thường gặp</h2>
          <details open>
            <summary>
              {f.vi} có đúng {energy} kcal không?
            </summary>
            <p>
              Đây là ước tính cho {portion}. Hãy đối chiếu khẩu phần, nguyên
              liệu và nguồn ở trên. Nếu sản phẩm có nhãn dinh dưỡng, ưu tiên số
              liệu trên nhãn của đúng sản phẩm.
            </p>
          </details>
          <details>
            <summary>
              Tôi ăn nhiều hoặc ít hơn một phần thì tính thế nào?
            </summary>
            <p>
              Chọn số lượng và đơn vị trong bộ tính trên trang. Bạn có thể thêm
              kết quả vào đĩa, rồi thêm các món khác để cộng năng lượng cả bữa.
            </p>
          </details>
          <details>
            <summary>Vì sao số calories ở nơi khác khác với Kalo?</summary>
            <p>
              Khác biệt có thể đến từ định lượng, nguyên liệu, trạng thái sống
              hoặc chín và cách lấy số liệu. So sánh cùng đơn vị và cùng khẩu
              phần trước khi đối chiếu.
            </p>
          </details>
          <p>
            <a href="/blog/cach-tinh-calories-khau-phan">
              Hướng dẫn đọc kcal và khẩu phần →
            </a>
          </p>
        </div>
        <div>
          <Portion food={f} />
        </div>
      </div>
      <h2>Cùng nhóm {categories[f.cat].toLowerCase()}</h2>
      <FoodCards list={related} />
    </>
  );
}

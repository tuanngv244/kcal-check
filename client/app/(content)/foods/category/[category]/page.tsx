import { notFound } from "next/navigation";
import { foods } from "../../../../../lib/food";
import { categories, meta } from "../../../../../lib/seo";
import { Breadcrumb, FoodCards } from "../../../ui";
type Props = { params: Promise<{ category: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(categories).map((category) => ({ category }));
}
export async function generateMetadata({ params }: Props) {
  const { category } = await params;
  return categories[category]
    ? meta(
        categories[category] + " bao nhiêu calories? | Kalo",
        "Tra calories và khẩu phần các món thuộc nhóm " +
          categories[category] +
          ". Có nguồn tham khảo và bộ tính bữa ăn.",
        "/foods/category/" + category,
      )
    : {};
}
export default async function Category({ params }: Props) {
  const { category } = await params;
  const name = categories[category];
  if (!name) notFound();
  const list = foods.filter((f) => f.cat === category);
  return (
    <>
      <Breadcrumb
        items={[
          { name: "Thư viện món ăn", path: "/foods" },
          { name, path: "/foods/category/" + category },
        ]}
      />
      <h1>{name}</h1>
      <p className="lead">
        {list.length} món và nguyên liệu. Calories được ghi theo khẩu phần bên
        dưới mỗi món.
      </p>
      <FoodCards list={list} />
    </>
  );
}

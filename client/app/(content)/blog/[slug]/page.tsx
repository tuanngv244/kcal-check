import { notFound } from "next/navigation";
import {
  articles,
  articleCategories,
  readingMinutes,
} from "../../../../lib/articles";
import { lookup, display } from "../../../../lib/food";
import { foodPath } from "../../../../lib/food-slug";
import { ArticleList } from "../list";
import { meta, origin, shareImage } from "../../../../lib/seo";
import { Breadcrumb, JsonLd } from "../../ui";
import { AdSense } from "../../../adsense";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const a = articles.find((a) => a.slug === slug);
  return a ? meta(a.title + " | Kalo", a.description, "/blog/" + a.slug) : {};
}
export default async function Article({ params }: Props) {
  const { slug } = await params;
  const a = articles.find((a) => a.slug === slug);
  if (!a) notFound();
  const category = articleCategories.find((c) => c.slug === a.category);
  const food = a.foodId ? lookup.get(a.foodId) : undefined;
  const related = articles
    .filter((x) => x.slug !== a.slug && x.category === a.category)
    .slice(0, 4);
  return (
    <>
      <AdSense />
      <Breadcrumb
        items={[
          { name: "Góc kiến thức", path: "/blog" },
          ...(category
            ? [{ name: category.name, path: "/blog/category/" + category.slug }]
            : []),
          { name: a.title, path: "/blog/" + slug },
        ]}
      />
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: a.title,
          description: a.description,
          articleSection: category?.name ?? "Kiến thức calories",
          inLanguage: "vi",
          mainEntityOfPage: origin + "/blog/" + slug,
          author: {
            "@type": "Organization",
            name: "Kalo",
            url: origin + "/about",
          },
          publisher: { "@type": "Organization", name: "Kalo", url: origin },
          image: origin + shareImage,
        }}
      />
      <div className="blogArticleLayout">
        <aside className="articleContents" aria-label="Mục lục bài viết">
          <a href={category ? "/blog/category/" + category.slug : "/blog"}>
            ← {category?.name ?? "Góc kiến thức"}
          </a>
          <p>TRONG BÀI NÀY</p>
          <ol>
            {a.sections.map((s, i) => (
              <li key={s.title}>
                <a href={"#phan-" + (i + 1)}>{s.title}</a>
              </li>
            ))}
          </ol>
          <a href="#nguon-tham-khao">Nguồn tham khảo</a>
        </aside>
        <article className="prose articleProse">
          <p className="eyebrow">{category?.name ?? "HƯỚNG DẪN KALO"}</p>
          <h1>{a.title}</h1>
          <p className="lead">{a.description}</p>
          <p className="byline">
            Biên soạn bởi Kalo · {readingMinutes(a)} phút đọc · Nội dung tham
            khảo
          </p>
          {a.sections.map((s, i) => (
            <section key={s.title} id={"phan-" + (i + 1)}>
              <h2>{s.title}</h2>
              <p>{s.text}</p>
            </section>
          ))}
          {food && (
            <a className="articleFood" href={foodPath(food)}>
              <img
                src={"/food/" + food.id + ".webp"}
                alt=""
                width={100}
                height={100}
                loading="lazy"
              />
              <div>
                <small>ĐỐI CHIẾU KHẨU PHẦN</small>
                <strong>{food.vi}</strong>
                <span>
                  Khoảng {display(food.kcal)} kcal / phần mẫu · Xem nguyên liệu
                  →
                </span>
              </div>
            </a>
          )}
          <h2>Thử ngay trong Kalo</h2>
          <ul>
            {a.links.map((x) => (
              <li key={x.href}>
                <a href={x.href}>{x.name}</a>
              </li>
            ))}
          </ul>
          <h2 id="nguon-tham-khao">Nguồn tham khảo</h2>
          <p className="sourceNote">
            {a.category === "suc-khoe"
              ? "Kiến thức sức khỏe phổ thông và gợi ý thực hành do Kalo biên soạn; chưa được thẩm định y khoa. Các nguồn bên dưới giải thích căn cứ được nhắc trong bài."
              : a.category === "nau-an"
                ? "Mẹo bếp do Kalo biên soạn, chưa phải công thức được thử nghiệm chuyên nghiệp. Nguồn bên dưới dùng để đối chiếu dữ liệu nguyên liệu hoặc hướng dẫn an toàn; kcal của món liên quan là ước tính theo phần mẫu."
                : "Đọc thêm phương pháp và dữ liệu gốc bên dưới."}
          </p>
          <ul>
            {a.sources.map((x) => (
              <li key={x.href}>
                <a href={x.href}>{x.name}</a>
              </li>
            ))}
          </ul>
          <p>
            <a href="/about">Phương pháp biên soạn và giới hạn dữ liệu</a>
          </p>
        </article>
      </div>
      <section className="blogSection" aria-labelledby="related">
        <div className="blogSectionHead">
          <div>
            <p className="eyebrow">ĐỌC TIẾP CÙNG KALO</p>
            <h2 id="related">Có thể bạn cũng cần</h2>
          </div>
        </div>
        <ArticleList items={related} />
      </section>
    </>
  );
}

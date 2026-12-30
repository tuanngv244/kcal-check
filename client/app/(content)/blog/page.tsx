import { articles, articleCategories } from "../../../lib/articles";
import { meta } from "../../../lib/seo";
import { Breadcrumb } from "../ui";
import { ArticleList, BlogNavigation } from "./list";
export const metadata = meta(
  "Hướng dẫn sức khỏe & cẩm nang nấu ăn | Kalo",
  "30 hướng dẫn sức khỏe, 30 cẩm nang nấu ăn và kiến thức calories. Mẹo thực hành trong bữa ăn hằng ngày, có nguồn tham khảo và liên kết tra món.",
  "/blog",
);
export default function Blog() {
  return (
    <>
      <Breadcrumb items={[{ name: "Góc kiến thức", path: "/blog" }]} />
      <div className="contentHero blogHero">
        <div>
          <p className="eyebrow">
            GÓC NHỎ CỦA KALO · {articles.length} BÀI VIẾT
          </p>
          <h1>
            Ăn quen.
            <br />
            Hiểu rõ hơn.
          </h1>
          <p>
            Từ một bữa cơm dễ nấu đến một thói quen dễ giữ. Cùng Kalo tìm những
            điều nhỏ có ích cho mỗi ngày.
          </p>
        </div>
        <img
          src="/kalo-book.webp"
          width={220}
          height={299}
          alt="Kalo đọc sổ tay"
        />
      </div>
      <BlogNavigation />
      {articleCategories.map((c) => {
        const items = articles.filter((a) => a.category === c.slug);
        return (
          <section
            className="blogSection"
            key={c.slug}
            aria-labelledby={c.slug}
          >
            <div className="blogSectionHead">
              <div>
                <p className="eyebrow">{items.length} BÀI HƯỚNG DẪN</p>
                <h2 id={c.slug}>{c.name}</h2>
                <p>{c.description}</p>
              </div>
              <a href={"/blog/category/" + c.slug}>
                Xem đủ {items.length} bài <span aria-hidden="true">→</span>
              </a>
            </div>
            <ArticleList items={items.slice(0, 4)} />
          </section>
        );
      })}
      <section className="blogSection" aria-labelledby="basics">
        <div className="blogSectionHead">
          <div>
            <p className="eyebrow">BẮT ĐẦU TỪ ĐÂY</p>
            <h2 id="basics">Hiểu những con số trên đĩa</h2>
            <p>Khẩu phần, calories và cách sử dụng công cụ của Kalo.</p>
          </div>
        </div>
        <ArticleList items={articles.filter((a) => !a.category)} />
      </section>
    </>
  );
}

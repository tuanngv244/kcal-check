import {
  type Article,
  readingMinutes,
  articleCategories,
} from "../../../lib/articles";
import { lookup } from "../../../lib/food";

export function BlogNavigation({ active }: { active?: string }) {
  return (
    <nav className="blogNavigation" aria-label="Chuyên mục kiến thức">
      <a href="/blog" aria-current={!active ? "page" : undefined}>
        Tất cả chuyên mục
      </a>
      {articleCategories.map((c) => (
        <a
          key={c.slug}
          href={"/blog/category/" + c.slug}
          aria-current={active === c.slug ? "page" : undefined}
        >
          {c.name}
        </a>
      ))}
    </nav>
  );
}

export function ArticleList({ items }: { items: Article[] }) {
  return (
    <div className="blogList">
      {items.map((a, i) => {
        const food = a.foodId ? lookup.get(a.foodId) : undefined;
        return (
          <a className="blogEntry" key={a.slug} href={"/blog/" + a.slug}>
            {food ? (
              <img
                src={"/food/" + food.id + ".webp"}
                alt=""
                width={88}
                height={88}
                loading="lazy"
              />
            ) : (
              <span className="articleNumber" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
            )}
            <div>
              <span className="blogReadTime">{readingMinutes(a)} phút đọc</span>
              <h3>{a.title}</h3>
              <p>{a.description}</p>
              <span className="blogReadLink">
                Đọc bài <span aria-hidden="true">↗</span>
              </span>
            </div>
          </a>
        );
      })}
    </div>
  );
}

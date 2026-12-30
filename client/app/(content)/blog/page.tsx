import { articles } from "../../../lib/articles";
import { meta } from "../../../lib/seo";
import { Breadcrumb } from "../ui";
export const metadata = meta(
  "Góc kiến thức về calories và khẩu phần | Kalo",
  "Hướng dẫn đọc calories, tính khẩu phần món Việt và hiểu các công cụ dinh dưỡng. Có nguồn tham khảo và ví dụ thực tế.",
  "/blog",
);
export default function Blog() {
  return (
    <>
      <Breadcrumb items={[{ name: "Góc kiến thức", path: "/blog" }]} />
      <div className="contentHero">
        <div>
          <p className="eyebrow">GÓC KIẾN THỨC</p>
          <h1>
            Ăn quen.
            <br />
            Hiểu rõ hơn.
          </h1>
          <p>
            Những hướng dẫn ngắn để đọc con số trên đĩa và dùng công cụ đúng
            cách.
          </p>
        </div>
        <img src="/kalo-book.webp" width={220} height={299} alt="Kalo đọc sổ" />
      </div>
      <div className="articleLinks">
        {articles.map((a, i) => (
          <a href={"/blog/" + a.slug} key={a.slug}>
            <span className="articleNumber">0{i + 1}</span>
            <div>
              <h2>{a.title}</h2>
              <p>{a.description}</p>
              <b>Đọc hướng dẫn →</b>
            </div>
          </a>
        ))}
      </div>
    </>
  );
}

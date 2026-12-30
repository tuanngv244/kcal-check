import { notFound } from "next/navigation";
import { articles } from "../../../../lib/articles";
import { meta, origin } from "../../../../lib/seo";
import { Breadcrumb, JsonLd } from "../../ui";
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
  return (
    <>
      <Breadcrumb
        items={[
          { name: "Góc kiến thức", path: "/blog" },
          { name: a.title, path: "/blog/" + slug },
        ]}
      />
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: a.title,
          description: a.description,
          inLanguage: "vi",
          mainEntityOfPage: origin + "/blog/" + slug,
          author: {
            "@type": "Organization",
            name: "Kalo",
            url: origin + "/about",
          },
          publisher: { "@type": "Organization", name: "Kalo", url: origin },
          image: origin + "/og",
        }}
      />
      <div className="prose articleProse">
        <p className="eyebrow">HƯỚNG DẪN KALO</p>
        <h1>{a.title}</h1>
        <p className="lead">{a.description}</p>
        <p className="byline">Biên soạn bởi Kalo · Nội dung tham khảo</p>
        {a.sections.map((s) => (
          <section key={s.title}>
            <h2>{s.title}</h2>
            <p>{s.text}</p>
          </section>
        ))}
        <h2>Thử ngay trong Kalo</h2>
        <ul>
          {a.links.map((x) => (
            <li key={x.href}>
              <a href={x.href}>{x.name}</a>
            </li>
          ))}
        </ul>
        <h2>Nguồn tham khảo</h2>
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
      </div>
    </>
  );
}

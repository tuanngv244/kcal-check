import { notFound } from "next/navigation";
import { articles, articleCategories } from "../../../../../lib/articles";
import { meta, origin } from "../../../../../lib/seo";
import { Breadcrumb, JsonLd } from "../../../ui";
import { ArticleList, BlogNavigation } from "../../list";
type Props = { params: Promise<{ category: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return articleCategories.map((c) => ({ category: c.slug }));
}
export async function generateMetadata({ params }: Props) {
  const slug = (await params).category;
  const category = articleCategories.find((c) => c.slug === slug);
  return category
    ? meta(
        category.name + " | Kalo",
        category.description,
        "/blog/category/" + slug,
      )
    : {};
}
export default async function Category({ params }: Props) {
  const { category } = await params;
  const c = articleCategories.find((c) => c.slug === category);
  if (!c) notFound();
  const items = articles.filter((a) => a.category === c.slug);
  return (
    <>
      <Breadcrumb
        items={[
          { name: "Góc kiến thức", path: "/blog" },
          { name: c.name, path: "/blog/category/" + c.slug },
        ]}
      />
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: c.name,
          description: c.description,
          url: origin + "/blog/category/" + c.slug,
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: items.length,
            itemListElement: items.map((a, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: a.title,
              url: origin + "/blog/" + a.slug,
            })),
          },
        }}
      />
      <div className="contentHero blogHero">
        <div>
          <p className="eyebrow">SỔ TAY KALO · {items.length} BÀI VIẾT</p>
          <h1>{c.name}</h1>
          <p>{c.description}</p>
        </div>
        <img src={c.image} width={192} height={192} alt="" />
      </div>
      <BlogNavigation active={c.slug} />
      <ArticleList items={items} />
    </>
  );
}

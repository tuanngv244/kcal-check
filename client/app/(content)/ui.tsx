import {
  foods,
  initial,
  units,
  label,
  kcal,
  display,
  type Food,
} from "../../lib/food";
import { foodPath, origin } from "../../lib/seo";
export function JsonLd({ value }: { value: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(value).replace(/</g, "\\u003c"),
      }}
    />
  );
}
export function Breadcrumb({
  items,
}: {
  items: { name: string; path: string }[];
}) {
  const all = [{ name: "Kalo", path: "/" }, ...items];
  return (
    <>
      <nav className="crumbs" aria-label="Đường dẫn">
        {all.map((x, i) => (
          <span key={x.path}>
            {i > 0 && " / "}
            {i === all.length - 1 ? (
              <span aria-current="page">{x.name}</span>
            ) : (
              <a href={x.path}>{x.name}</a>
            )}
          </span>
        ))}
      </nav>
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((x, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: x.name,
            item: origin + x.path,
          })),
        }}
      />
    </>
  );
}
export function FoodCards({ list = foods.slice(0, 12) }: { list?: Food[] }) {
  return (
    <div className="foodLinks">
      {list.map((f) => {
        const e = initial(f);
        return (
          <a href={foodPath(f)} key={f.id}>
            <img
              src={"/food/" + f.id + ".webp"}
              width={112}
              height={112}
              loading="lazy"
              alt={f.vi}
            />
            <div>
              <h3>{f.vi}</h3>
              <p>
                <b>{display(kcal(e))} kcal</b> / {e.qty}{" "}
                {label(units(f)[e.unit], "vi")}
              </p>
            </div>
          </a>
        );
      })}
    </div>
  );
}

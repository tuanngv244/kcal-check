import { notFound } from "next/navigation";
import {
  lookup,
  initial,
  kcal,
  display,
  label,
  units,
} from "../../../lib/food";
import { Picture, Source } from "../../components";
type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lang?: string }>;
};
export async function generateMetadata({ params }: Props) {
  const f = lookup.get((await params).id);
  return f
    ? {
        title: f.vi + " · " + f.en + " | Kalo",
        description:
          f.vi + " · " + display(kcal(initial(f))) + " kcal · " + f.en,
      }
    : {};
}
export default async function Detail({ params, searchParams }: Props) {
  const f = lookup.get((await params).id);
  if (!f) notFound();
  const l = (await searchParams).lang === "en" ? "en" : "vi",
    e = initial(f);
  return (
    <main lang={l} className="details">
      <a className="brand" href="/">
        Kalo
      </a>
      <div className="image">
        <Picture food={f} />
      </div>
      <h1>{f[l]}</h1>
      <h2>
        {display(kcal(e))} kcal / {e.qty} {label(units(f)[e.unit], l)}
      </h2>
      <Source l={l} food={f} />
      <a href="/">{l === "vi" ? "Về máy tính kcal" : "Back to calculator"}</a>
    </main>
  );
}

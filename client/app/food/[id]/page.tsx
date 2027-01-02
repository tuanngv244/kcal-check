import { permanentRedirect } from "next/navigation";
import { foodPath, origin } from "../../../lib/seo";
import { translator, isLang } from "../../../lib/i18n";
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
export async function generateMetadata({ params, searchParams }: Props) {
  const f = lookup.get((await params).id);
  const lang = (await searchParams).lang;
  const l = isLang(lang) ? lang : "vi";
  return f
    ? {
        title: f[l] + " | Kalo",
        alternates: { canonical: origin + foodPath(f) },
        robots: { index: false, follow: true },
        description: f[l] + " · " + display(kcal(initial(f))) + " kcal",
      }
    : {};
}
export default async function Detail({ params, searchParams }: Props) {
  const f = lookup.get((await params).id);
  if (!f) notFound();
  const lang = (await searchParams).lang;
  if (!isLang(lang) || lang === "vi") permanentRedirect(foodPath(f));
  const l = isLang(lang) ? lang : "vi",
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
      <a href="/">{translator(l)("Về máy tính kcal", "Back to calculator")}</a>
      <footer>
        <a href="/privacy">{translator(l)("Quyền riêng tư", "Privacy")}</a>
        {" · "}
        <a href="/contact">{translator(l)("Liên hệ", "Contact")}</a>
      </footer>
    </main>
  );
}

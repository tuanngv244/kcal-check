import type { Metadata } from "next";
import { foods } from "./food";
import { foodPath, foodSlug } from "./food-slug";
export const origin = "https://ans-game.fun";
export const foodPages = new Map(foods.map((f) => [foodSlug(f), f]));
export { foodPath };
export const categories: Record<string, string> = {
  vn: "Món Việt",
  world: "Món quốc tế",
  snack: "Ăn vặt",
  carb: "Tinh bột",
  protein: "Thịt, cá & đạm",
  veg: "Rau củ",
  fruit: "Trái cây",
  drink: "Đồ uống",
  other: "Nguyên liệu khác",
};
export function meta(
  title: string,
  description: string,
  path: string,
  image = "/og",
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: origin + path },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      siteName: "Kalo",
      title,
      description,
      url: origin + path,
      images: [{ url: origin + image, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [origin + image],
    },
  };
}

import type { MetadataRoute } from "next";
import { foods } from "../lib/food";
import { foodPath, categories, origin } from "../lib/seo";
import { articles } from "../lib/articles";
import { toolNames } from "../lib/nutrition-tools";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/foods",
    "/blog",
    "/about",
    ...toolNames.map((x) => "/" + x),
    ...Object.keys(categories).map((x) => "/foods/category/" + x),
    ...foods.map(foodPath),
    ...articles.map((x) => "/blog/" + x.slug),
  ].map((path) => ({ url: origin + path }));
}

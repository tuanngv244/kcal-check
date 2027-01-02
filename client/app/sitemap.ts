import type { MetadataRoute } from "next";
import { foods } from "../lib/food";
import { foodPath, categories, origin } from "../lib/seo";
import { articles, articleCategories } from "../lib/articles";
import { toolNames } from "../lib/nutrition-tools";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/foods",
    "/blog",
    "/about",
    "/privacy",
    "/contact",
    ...articleCategories.map((x) => "/blog/category/" + x.slug),
    ...toolNames.map((x) => "/" + x),
    ...Object.keys(categories).map((x) => "/foods/category/" + x),
    ...foods.map(foodPath),
    ...articles.map((x) => "/blog/" + x.slug),
  ].map((path) => ({ url: origin + path }));
}

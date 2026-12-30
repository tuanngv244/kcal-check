import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { articles, articleCategories } from "../client/lib/articles";
import { foods, lookup, clean, type Food } from "../client/lib/food";
import { languages, type Lang } from "../client/lib/i18n";
import ingredients from "../data/ingredients.json";
import sitemap from "../client/app/sitemap";

test("Each editorial category has 30 distinct articles with real sections, sources and working internal destinations", () => {
  assert.equal(articles.length, 63);
  assert.equal(new Set(articles.map((a) => a.slug)).size, articles.length);
  assert.equal(new Set(articles.map((a) => a.title)).size, articles.length);
  const urls = new Set(sitemap().map((x) => new URL(x.url).pathname));
  for (const c of articleCategories) {
    const items = articles.filter((a) => a.category === c.slug);
    assert.equal(items.length, 30);
    assert.ok(urls.has("/blog/category/" + c.slug));
    const paragraphs = new Set<string>();
    for (const a of items) {
      assert.match(a.slug, /^[a-z0-9-]+$/);
      assert.ok(urls.has("/blog/" + a.slug));
      assert.ok(a.description.trim().length > 40, a.slug + " description");
      assert.ok(a.sections.length >= 3);
      for (const s of a.sections) {
        assert.ok(s.title && s.text.length > 120, a.slug);
        assert.ok(!paragraphs.has(s.text), "Repeated paragraph: " + a.slug);
        paragraphs.add(s.text);
      }
      assert.ok(a.sources.length);
      for (const s of a.sources)
        assert.equal(new URL(s.href).protocol, "https:");
      for (const l of a.links)
        assert.ok(urls.has(l.href), a.slug + ": " + l.href);
      if (c.slug === "nau-an") assert.ok(a.foodId && lookup.has(a.foodId));
    }
  }
});

test("100 additional Western dishes have six unique names, photos and traceable ingredient calorie calculations", () => {
  const added = foods.filter(
    (f) =>
      /^dish\d+$/.test(f.id) && +f.id.slice(4) >= 301 && +f.id.slice(4) <= 400,
  );
  assert.equal(added.length, 100);
  const refs = ingredients as Record<string, Food>;
  for (const lang of Object.keys(languages) as Lang[]) {
    const prior = new Set(
      foods.filter((f) => !added.includes(f)).map((f) => clean(f[lang])),
    );
    for (const f of added) {
      assert.ok(f[lang]?.trim(), f.id + " " + lang);
      assert.ok(!prior.has(clean(f[lang])), f.id + " duplicate " + lang);
      prior.add(clean(f[lang]));
    }
  }
  for (const f of added) {
    assert.ok(f.parts && f.parts.length > 1, f.id);
    const energy = f.parts.reduce((sum, [id, grams]) => {
      const ref = lookup.get(id) ?? refs[id];
      assert.ok(ref && Number.isFinite(grams) && grams > 0, f.id + " " + id);
      return sum + (ref.kcal * grams) / 100;
    }, 0);
    assert.ok(Math.abs(energy - f.kcal) < 1e-7, f.id);
    const image = readFileSync("client/public/food/" + f.id + ".webp");
    assert.equal(image.toString("ascii", 8, 12), "WEBP");
    assert.ok(image.length > 1000);
  }
});

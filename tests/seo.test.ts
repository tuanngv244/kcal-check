import test from "node:test";
import assert from "node:assert/strict";
import { foods } from "../client/lib/food";
import { foodPages, categories, foodPath } from "../client/lib/seo";
import {
  bmi,
  bmiGroup,
  ree,
  protein,
  water,
} from "../client/lib/nutrition-tools";
import sitemap from "../client/app/sitemap";
test("Public food URLs stay unique and all catalog items have a category and sitemap entry", () => {
  assert.equal(foodPages.size, foods.length);
  const urls = sitemap().map((x) => x.url);
  assert.equal(urls.length, new Set(urls).size);
  for (const f of foods) {
    assert.ok(categories[f.cat]);
    assert.match(foodPath(f), /^\/foods\/[a-z0-9-]+$/);
    assert.ok(urls.includes("https://ans-game.fun" + foodPath(f)));
  }
  assert.ok(urls.every((u) => !u.includes("?") && !u.includes("/api/")));
});
test("Nutrition formulas and BMI category boundaries use the documented units", () => {
  assert.equal(bmi(72, 180), 72 / 3.24);
  assert.equal(bmiGroup(18.5), "Trong khoảng tham chiếu");
  assert.equal(bmiGroup(24.999), "Trong khoảng tham chiếu");
  assert.match(bmiGroup(25), /25/);
  assert.match(bmiGroup(30), /30/);
  assert.equal(ree(70, 175, 30, "male"), 1648.75);
  assert.equal(ree(70, 175, 30, "female"), 1482.75);
  assert.equal(protein(60), 49.8);
  assert.equal(water("male"), 2500);
  assert.equal(water("female"), 2000);
});

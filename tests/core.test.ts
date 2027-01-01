import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  units,
  valid,
  display,
  total,
  kcal,
  lookup,
  clean,
  searchFoods,
  foods,
  recipe,
  amount,
} from "../client/lib/food";
import { languages, isLang } from "../client/lib/i18n";
import ingredients from "../data/ingredients.json";
import miniLines from "../miniapp/src/lines.json";
import { comment, crossing } from "../client/lib/comments";
import { registrationPassword } from "../client/lib/password";
import milestones from "../client/lib/lines.json";
import { dateInZone, mealStreak } from "../client/lib/streak";
import { isReminderDue, mealReminderTimes, reminderMessage, zonedParts } from "../client/lib/reminders";

test("Twenty distinct bilingual voice lines trigger from 300 through 12,000 kcal", () => {
  const entry = initial(foods[0]);
  const plate = (energy: number) => [{ ...entry, qty: energy / kcal(entry) }];
  assert.equal(milestones.length, 20);
  assert.equal(milestones[0].kcal, 300);
  assert.equal(milestones.at(-1)?.kcal, 12000);
  for (const lang of ["vi", "en"] as const) {
    assert.equal(new Set(milestones.map((line) => line[lang])).size, 20);
  }
  let previous = 0;
  for (const { kcal: n, vi, en } of milestones) {
    assert.ok(n > previous && vi && en);
    for (const l of ["vi", "en"]) {
      const clip = readFileSync(`client/public/audio/voice/${l}-${n}.mp3`);
      assert.ok(clip.length > 1000 && clip.toString("ascii", 0, 3) === "ID3");
    }
    const reached = crossing(plate(n - 1), plate(n + 0.01));
    assert.equal(reached?.kcal, n);
    assert.equal(reached?.vi, vi);
    assert.equal(reached?.en, en);
    assert.equal(crossing(plate(n + 0.01), plate(n + 1)), undefined);
    assert.equal(crossing(plate(n + 1), plate(n - 1)), undefined);
    previous = n;
  }
  assert.equal(crossing([], plate(14000))?.kcal, 12000);
});

test("A meal streak counts whole consecutive days and allows today to be unfinished", () => {
  const meals = [
    { day: null, completed: false },
    { day: "2026-12-30", completed: true },
    { day: "2026-12-31", completed: true },
    { day: "2027-01-01", completed: true },
    { day: "2027-01-01", completed: false },
  ];
  assert.equal(mealStreak(meals, "2027-01-01").count, 2);
  assert.equal(mealStreak(meals, "2027-01-02").count, 0);
  meals[4].completed = true;
  assert.equal(mealStreak(meals, "2027-01-01").count, 3);
  assert.equal(mealStreak(meals, "2027-01-02").count, 3);
  assert.equal(mealStreak(meals, "2027-01-03").count, 0);
  const midnight = new Date("2026-12-31T17:00Z");
  assert.equal(dateInZone(midnight, "Asia/Ho_Chi_Minh"), "2027-01-01");
  assert.equal(dateInZone(midnight, "UTC"), "2026-12-31");
});

test("Meal reminders follow the saved meal timezone and default slot times", () => {
  assert.deepEqual(mealReminderTimes.map(({ hour }) => hour), [8, 12, 19, 15]);
  const meal = {
    id: "breakfast-1",
    name: "Bánh mì trứng",
    day: "2027-01-01",
    slot: 0,
    zone: "Asia/Ho_Chi_Minh",
    completed: false,
  } as const;
  assert.equal(
    zonedParts(new Date("2027-01-01T01:15:00Z"), meal.zone).day,
    meal.day,
  );
  assert.equal(isReminderDue(meal, new Date("2027-01-01T01:15:00Z")), true);
  assert.equal(isReminderDue(meal, new Date("2027-01-01T00:20:00Z")), false);
  assert.equal(
    isReminderDue({ ...meal, completed: true }, new Date("2027-01-01T01:15:00Z")),
    false,
  );
  assert.match(reminderMessage(meal, "vi"), /Bánh mì trứng/);
});
import { dailyDishes, localDay, wheelSelection } from "../client/lib/wheel";

test("Daily wheel changes at local midnight and has ten different dishes", () => {
  const day = localDay(new Date(2026, 11, 31, 23, 59));
  assert.equal(day, 20261231);
  const today = dailyDishes(day);
  assert.equal(today.length, 10);
  assert.equal(new Set(today.map((f) => f.id)).size, 10);
  assert.ok(today.every(recipe));
  assert.deepEqual(today, dailyDishes(day));
  assert.notDeepEqual(today, dailyDishes(localDay(new Date(2027, 0, 1))));
});

test("Saved wheel choices ignore duplicates and missing foods", () => {
  const ids = foods.slice(0, 12).map((f) => f.id);
  assert.deepEqual(wheelSelection(null), []);
  assert.deepEqual(wheelSelection([ids[0], ids[0], "missing"]), []);
  assert.deepEqual(
    wheelSelection(["missing", ids[0], ...ids]),
    ids.slice(0, 10),
  );
});

test("Registration requires six characters with a letter and a digit", () => {
  for (const password of [
    "abc123",
    "mật123",
    "a1!@#$",
    "12345B",
    "a1".repeat(70),
  ])
    assert.ok(registrationPassword.test(password), password);
  for (const password of ["a1234", "abcdef", "123456", "12345!", "a1😀😀😀"])
    assert.ok(!registrationPassword.test(password), password);
});

test("Every visible food has labels, energy and auditable source", () => {
  assert.equal(foods.length, lookup.size);
  assert.ok(foods.filter((f) => !recipe(f)).length >= 300);
  assert.ok(
    foods.filter((f) => f.units.length > 0).length / foods.length >= 0.8,
  );
  for (const f of foods) {
    assert.ok(f.vi && f.en && f.source && f.cat);
    assert.ok(f.kcal >= 0 && Number.isFinite(f.kcal));
    assert.ok(valid(initial(f)), f.vi);
    for (const u of f.units)
      assert.ok(u[0] && u[1] && u[2] > 0 && (recipe(f) || u[3]));
  }
});
test("Each language covers all foods, search and mascot milestones", () => {
  assert.ok(foods.length >= 649);
  assert.equal(isLang("constructor"), false);
  for (const l of Object.keys(languages)) {
    assert.ok(isLang(l));
    const names = foods.map((f) => f[l].trim());
    assert.ok(names.every(Boolean));
    assert.equal(new Set(names).size, foods.length, l);
    for (const lines of [milestones, miniLines])
      assert.equal(new Set(lines.map((line) => line[l].trim())).size, 20);
    const pho = lookup.get("dish026")!;
    assert.equal(searchFoods(pho[l])[0].id, pho.id);
  }
  assert.equal(searchFoods("com tam")[0].id, "dish001");
  assert.equal(searchFoods("ramen")[0].id, "dish166");
  assert.notEqual(clean("か"), clean("が"));
  assert.equal(clean("돼지"), "돼지");
});
test("Serving estimates reconcile to USDA ingredients and grams", () => {
  const dishes = foods.filter((f) => f.parts);
  assert.ok(dishes.length >= 275);
  for (const food of dishes) {
    let sum = 0;
    for (const [id, grams] of food.parts!) {
      const ref = lookup.get(id) ?? ingredients[id as keyof typeof ingredients];
      assert.ok(ref && grams > 0, food.vi);
      sum += ref.kcal * grams;
    }
    assert.equal(kcal(initial(food)), sum / 100, food.vi);
  }
});
test("Food-specific portions, fractional quantity, gram basis", () => {
  const rice = lookup.get("168878")!,
    milk = lookup.get("172217")!;
  const entry = initial(rice);
  assert.equal(amount(entry), 158);
  assert.equal(amount(initial(milk)), 244);
  assert.equal(kcal({ ...entry, unit: rice.units.length, qty: 150 }), 195);
  assert.equal(kcal({ ...initial(foods[0]), qty: 0.5 }), 176);
  assert.equal(units(foods[0]).length, 1);
});
test("Round only the final sum", () => {
  const egg = initial(lookup.get("173424")!);
  assert.equal(display(kcal(egg)), "78");
  assert.equal(display(total([egg, egg])), "155");
  assert.equal(display(0.05), "<1");
  assert.equal(display(0), "0");
});
test("Quantity bounds and source validation", () => {
  const e = initial(foods[0]);
  for (const qty of [-1, 1000000, NaN, Infinity])
    assert.equal(valid({ ...e, qty }), false);
  assert.equal(valid({ ...e, qty: 0 }), true);
  assert.equal(valid({ ...e, id: "bad" }), false);
  assert.equal(valid({ ...e, unit: 10 }), false);
});
test("Search folds accents and Kalo responds only to upward milestones", () => {
  assert.equal(clean("Đậu Đỏ"), "dau do");
  const pho = initial(foods[0]);
  for (const l of ["en", "vi"] as const) assert.ok(comment([], l));
  assert.equal(crossing([], [pho])?.mood, "praise");
  assert.equal(crossing([pho], [pho]), undefined);
  assert.equal(crossing([{ ...pho, qty: 3 }], [pho]), undefined);
  assert.equal(crossing([], [{ ...pho, qty: 3 }])?.mood, "tease");
  const rice = { id: "168878", unit: 1, qty: 230 };
  assert.equal(crossing([], [rice]), undefined);
  assert.ok(crossing([rice], [{ ...rice, qty: 231 }])?.vi);
});
test("Kalo GLB ships with an articulated rig and wave animation", () => {
  const glb = readFileSync("client/public/kalo.glb");
  assert.equal(glb.toString("ascii", 0, 4), "glTF");
  assert.equal(glb.readUInt32LE(8), glb.length);
  const json = JSON.parse(glb.toString("utf8", 20, 20 + glb.readUInt32LE(12)));
  const nodes = json.nodes.map((n: { name: string }) => n.name);
  for (const name of [
    "Head",
    "Wave",
    "Grip",
    "Mouth",
    "EyeRight",
    "EyeLeft",
    "Sprout",
    "Tomato",
    "Broccoli",
    "Egg",
  ])
    assert.ok(nodes.includes(name), name);
  assert.equal(json.animations[0].name, "Hello");
});

test("Each catalog ID has its own WebP illustration", () => {
  for (const food of foods) {
    const file = readFileSync("client/public/food/" + food.id + ".webp");
    assert.equal(file.toString("ascii", 0, 4), "RIFF", food.vi);
    assert.equal(file.toString("ascii", 8, 12), "WEBP", food.vi);
  }
});

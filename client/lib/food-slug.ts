import type { Food } from "./food";
export function foodSlug(f: Pick<Food, "id" | "vi">) {
  // Include the stable ID to keep similarly named foods distinct.
  return (
    f.vi
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/gi, "d")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") +
    "-" +
    f.id
  );
}
export const foodPath = (f: Pick<Food, "id" | "vi">) => "/foods/" + foodSlug(f);

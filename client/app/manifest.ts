import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  const icons = [192, 512].map((size) => ({
    src: `/icons/kalo-${size}.png`,
    sizes: `${size}x${size}`,
    type: "image/png",
  }));
  return {
    id: "/",
    name: "Kalo – Tính kcal bữa ăn",
    short_name: "Kalo",
    description: "Tính calo, chọn món và lên lịch ăn cùng Kalo.",
    lang: "vi",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#fdfaf5",
    theme_color: "#ffffff",
    categories: ["food", "lifestyle"],
    icons,
    shortcuts: [
      {
        name: "Vòng quay món ăn",
        short_name: "Quay món",
        url: "/?open=wheel",
        icons: [icons[0]],
      },
    ],
  };
}

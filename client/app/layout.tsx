import "@fontsource-variable/nunito";
import "@fontsource/baloo-2/800.css";
import "./style.css";
export const metadata = {
  title: "Kalo – Tính kcal bữa ăn",
  description:
    "Chọn món Việt, chỉnh khẩu phần và tính năng lượng bữa ăn cùng Kalo.",
  icons: { icon: "/kalo.webp" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}

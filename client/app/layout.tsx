import "@fontsource-variable/nunito";
import "@fontsource/baloo-2/800.css";
import "./style.css";
export const metadata = {
  title: "Kalo – Tính kcal bữa ăn",
  description:
    "Chọn món Việt, chỉnh khẩu phần và tính năng lượng bữa ăn cùng Kalo.",
  icons: {
    icon: "/icons/kalo-192.png",
    apple: "/icons/kalo-180.png",
  },
  appleWebApp: { capable: true, title: "Kalo", statusBarStyle: "default" },
};
export const viewport = { themeColor: "#ffffff", viewportFit: "cover" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}

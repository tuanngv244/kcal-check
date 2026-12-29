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
      <head>
        {process.env.NODE_ENV === "production" && (
          <script
            id="kalo-google-tag"
            dangerouslySetInnerHTML={{
              __html: `
                if (["ans-game.fun", "www.ans-game.fun"].includes(location.hostname)) {
                  window.dataLayer = window.dataLayer || [];
                  window.gtag = function () { window.dataLayer.push(arguments); };
                  window.gtag("js", new Date());
                  const tag = document.createElement("script");
                  tag.async = true;
                  tag.src = "https://www.googletagmanager.com/gtm.js?id=GTM-5F9F42V9";
                  document.head.appendChild(tag);
                }
              `,
            }}
          />
        )}
      </head>
      <body>{children}</body>
    </html>
  );
}

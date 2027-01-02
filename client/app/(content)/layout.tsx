import "./content.css";
export default function ContentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="editorial">
      <header className="contentHeader">
        <a href="/" className="brand">
          Kalo
        </a>
        <nav aria-label="Khám phá Kalo">
          <a href="/foods">Tra món</a>
          <a href="/calories-calculator">Công cụ</a>
          <a href="/blog">Góc kiến thức</a>
        </nav>
      </header>
      <main className="contentMain">{children}</main>
      <footer className="contentFooter">
        <a href="/about">Nguồn dữ liệu & phương pháp</a>
        <a href="/privacy">Quyền riêng tư và cookie</a>
        <a href="/contact">Liên hệ</a>
        <a href="/">Tính kcal bữa ăn</a>
        <p>Kalo · Cùng bạn hiểu hơn về bữa ăn mỗi ngày.</p>
      </footer>
    </div>
  );
}

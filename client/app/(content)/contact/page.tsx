import { meta } from "../../../lib/seo";
import { Breadcrumb } from "../ui";

export const metadata = meta(
  "Liên hệ Kalo | Góp ý và báo sai dữ liệu",
  "Liên hệ Kalo để góp ý về món ăn, báo lỗi khi sử dụng ứng dụng hoặc gửi yêu cầu về dữ liệu cá nhân.",
  "/contact",
);

const email = "tuanngv24.4@gmail.com";

export default function Contact() {
  return (
    <>
      <Breadcrumb items={[{ name: "Liên hệ", path: "/contact" }]} />
      <div className="contentHero contactHero">
        <div>
          <h1>Liên hệ Kalo</h1>
          <p>
            Bạn thấy một khẩu phần chưa hợp lý hay gặp lỗi khi lưu bữa? Gửi
            email cho Kalo để cùng kiểm tra nhé.
          </p>
          <a className="contentButton" href={"mailto:" + email}>
            {email}
          </a>
        </div>
        <img src="/kalo-book.webp" width={200} alt="" />
      </div>
      <div className="prose">
        <h2>Báo sai khẩu phần hoặc nguồn dữ liệu</h2>
        <p>
          Gửi đường dẫn trang món, lượng bạn đang so sánh và số kcal trên nhãn
          hoặc tài liệu gốc. Chẳng hạn, nếu hai gói cùng tên có khối lượng khác
          nhau, hãy cho biết nhãn ghi năng lượng theo 100 g hay theo cả gói. Xem
          thêm <a href="/about">cách Kalo tính khẩu phần</a>.
        </p>
        <h2>Góp ý về bài viết hoặc báo lỗi</h2>
        <p>
          Với bài viết, hãy gửi tên bài và đoạn cần kiểm tra. Với lỗi ứng dụng,
          hãy mô tả thao tác ngay trước khi lỗi xuất hiện, thiết bị và trình
          duyệt. Nếu gửi ảnh chụp màn hình, hãy che thông tin cá nhân.
        </p>
        <h2>Yêu cầu về dữ liệu cá nhân</h2>
        <p>
          Bạn có thể tự xóa bữa đã lưu hoặc tài khoản theo{" "}
          <a href="/privacy#lua-chon">hướng dẫn quản lý dữ liệu</a>. Nếu cần hỗ
          trợ, hãy gửi thư từ địa chỉ bạn dùng để đăng ký. Đừng gửi mật khẩu, mã
          đăng nhập hay hồ sơ sức khỏe.
        </p>
      </div>
    </>
  );
}

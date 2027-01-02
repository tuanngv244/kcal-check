import { meta } from "../../../lib/seo";
import { Breadcrumb } from "../ui";

export const metadata = meta(
  "Quyền riêng tư và cookie | Kalo",
  "Dữ liệu lưu trên thiết bị và tài khoản Kalo, cookie quảng cáo, Google Analytics và cách quản lý hoặc xóa dữ liệu.",
  "/privacy",
);

export default function Privacy() {
  return (
    <>
      <Breadcrumb items={[{ name: "Quyền riêng tư", path: "/privacy" }]} />
      <article className="prose">
        <h1>Quyền riêng tư và cookie</h1>
        <p className="lead">
          Bạn có thể tra món và tính năng lượng trên ans-game.fun mà không cần
          tài khoản. Khi bạn lưu một bữa vào lịch, Kalo cần tài khoản để bạn có
          thể mở lại bữa đó trên các thiết bị khác.
        </p>
        <nav className="privacyLinks" aria-label="Liên kết nhanh">
          <a href="#quang-cao">Cookie quảng cáo</a>
          <a href="#lua-chon">Quản lý và xóa dữ liệu</a>
          <a href="/contact">Liên hệ Kalo</a>
        </nav>
        <h2>Dữ liệu trên thiết bị</h2>
        <p>
          Kalo lưu đĩa hiện tại, món yêu thích, lựa chọn vòng quay, ngôn ngữ và
          âm thanh trong bộ nhớ trình duyệt. Các tùy chọn này vẫn còn sau khi
          đăng xuất. Để dùng ngoại tuyến, trình duyệt có thể lưu giao diện, hình
          món ăn và âm thanh.
        </p>
        <p>
          Nếu cho phép thông báo, tên bữa đã lên lịch có thể xuất hiện trên màn
          hình khóa. Kalo lưu mã bữa và ngày đã nhắc trên thiết bị để tránh nhắc
          lặp. Bạn có thể thu hồi quyền thông báo trong cài đặt trang web.
        </p>
        <h2>Tài khoản và lịch ăn</h2>
        <p>
          Máy chủ lưu email, mật khẩu đã băm, những bữa bạn chọn lưu, khẩu phần,
          ngày, múi giờ và trạng thái đã ăn. Cookie kalo_session duy trì đăng
          nhập tối đa 30 ngày. Kalo lưu thông tin về lần thử đăng nhập dưới dạng
          mã băm của email, thời điểm và số lần thử để hạn chế lạm dụng.
        </p>
        <h2>Thống kê lượt dùng</h2>
        <p>
          Kalo dùng Google Tag Manager để tải Google Analytics, giúp biết trang
          nào được đọc và tính năng nào được dùng. Google có thể nhận địa chỉ
          IP, địa chỉ trang, nguồn truy cập, thông tin trình duyệt và mã nhận
          dạng qua cookie. Các sự kiện do Kalo thiết lập chỉ ghi nhận thao tác
          như lưu bữa hoặc quay món, không gửi kèm mật khẩu, email hay tên bữa
          đã lưu.
        </p>
        <h2 id="quang-cao">Cookie quảng cáo</h2>
        <p>
          Kalo dùng Google AdSense trên các bài viết và trang chi tiết món.
          Google và các nhà cung cấp quảng cáo bên thứ ba có thể đặt và đọc
          cookie, dùng địa chỉ IP, mã nhận dạng thiết bị hoặc pixel theo dõi để
          phân phát, đo lường quảng cáo và phát hiện hoạt động không hợp lệ.
        </p>
        <p>
          Tùy theo lựa chọn của bạn, Google và các đối tác có thể dùng cookie
          quảng cáo để cá nhân hóa quảng cáo dựa trên những lần bạn truy cập
          Kalo và các trang khác. Xem{" "}
          <a href="https://policies.google.com/technologies/partner-sites?hl=vi">
            cách Google sử dụng dữ liệu trên trang đối tác
          </a>
          .
        </p>
        <h2 id="lua-chon">Quản lý và xóa dữ liệu</h2>
        <ul>
          <li>
            Tắt quảng cáo được cá nhân hóa trong{" "}
            <a href="https://myadcenter.google.com/">
              Trung tâm quảng cáo của Google
            </a>{" "}
            hoặc quản lý các nhà cung cấp tham gia tại{" "}
            <a href="https://optout.aboutads.info/">YourAdChoices</a>. Bạn vẫn
            có thể thấy quảng cáo theo ngữ cảnh.
          </li>
          <li>
            Bạn có thể chặn hoặc xóa cookie và dữ liệu trang trong cài đặt trình
            duyệt. Chặn cookie đăng nhập có thể khiến bạn không lưu được bữa.
            Google cũng cung cấp{" "}
            <a href="https://tools.google.com/dlpage/gaoptout?hl=vi">
              tiện ích từ chối Google Analytics
            </a>
            .
          </li>
          <li>
            Để đặt lại đĩa và tùy chọn trên thiết bị, mở{" "}
            <a href="/?open=privacy">cài đặt dữ liệu Kalo</a> và chọn xóa dữ
            liệu trên trình duyệt. Thao tác này không xóa bữa đã lưu trên máy
            chủ.
          </li>
          <li>
            Để xóa từng bữa, mở Đã lưu và chọn bữa cần xóa. Để xóa tài khoản
            cùng toàn bộ lịch ăn, vào Tài khoản → Xóa tài khoản và xác nhận.
          </li>
        </ul>
        <h2>Khi bạn gửi email</h2>
        <p>
          Kalo nhận địa chỉ email, nội dung và tệp bạn đính kèm để kiểm tra phản
          hồi và trả lời yêu cầu. Nếu cần hỗ trợ về dữ liệu cá nhân, hãy{" "}
          <a href="/contact">liên hệ Kalo</a>. Vui lòng không gửi mật khẩu, mã
          đăng nhập hoặc hồ sơ sức khỏe.
        </p>
      </article>
    </>
  );
}

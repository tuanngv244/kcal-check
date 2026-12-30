import { meta } from "../../../lib/seo";
import { Breadcrumb } from "../ui";
export const metadata = meta(
  "Nguồn dữ liệu và cách Kalo tính calories",
  "Tìm hiểu nguồn USDA, công thức tham khảo, giới hạn dữ liệu dinh dưỡng và phương pháp biên soạn nội dung của Kalo.",
  "/about",
);
export default function About() {
  return (
    <>
      <Breadcrumb
        items={[{ name: "Nguồn dữ liệu & phương pháp", path: "/about" }]}
      />
      <div className="prose">
        <h1>Hiểu con số trên đĩa</h1>
        <p className="lead">
          Kalo giúp bạn tra cứu năng lượng và cộng calories của bữa ăn từ khẩu
          phần cụ thể.
        </p>
        <h2>Dữ liệu đến từ đâu?</h2>
        <p>
          Nguyên liệu có mã FDC dùng dữ liệu USDA SR Legacy. Một số món Việt sử
          dụng tài liệu Dinh dưỡng thực hành. Các món có danh sách nguyên liệu
          là công thức tham khảo do Kalo tổng hợp, tính năng lượng từ gram từng
          nguyên liệu. Mỗi trang món dẫn tới nguồn tương ứng.
        </p>
        <p>
          <a href="https://fdc.nal.usda.gov/download-datasets/">
            USDA FoodData Central
          </a>{" "}
          cung cấp dữ liệu gốc để đối chiếu. Một giá trị trên 100 g và một giá
          trị trên một suất cần được quy đổi về cùng khẩu phần trước khi so
          sánh.
        </p>
        <h2>Điều các con số chưa thể hiện</h2>
        <p>
          Kích thước suất ăn, phần bỏ đi, dầu thêm vào và công thức từng quán có
          thể thay đổi. Kalo chưa có đủ dữ liệu đã kiểm chứng về protein,
          carbohydrate và chất béo cho toàn bộ danh mục. Chúng tôi không suy ra
          ba chỉ số này chỉ từ calories.
        </p>
        <h2>Nội dung và hình ảnh</h2>
        <p>
          Hướng dẫn trên website do Kalo biên soạn, dẫn nguồn phương pháp ở cuối
          từng bài. Nội dung chưa qua thẩm định lâm sàng độc lập. Hình món ăn và
          linh vật được tạo bằng AI để minh họa, không thể hiện chính xác kích
          thước hay thành phần khẩu phần.
        </p>
        <h2>Dùng kết quả đúng mục đích</h2>
        <p>
          Các công cụ dinh dưỡng đưa ra ước tính để tham khảo. Nhu cầu cá nhân
          còn phụ thuộc tình trạng sức khỏe và hoàn cảnh sinh hoạt. Nếu cần thực
          đơn điều trị hoặc mục tiêu dinh dưỡng riêng, hãy trao đổi với chuyên
          gia phù hợp.
        </p>
        <h2>Gặp dữ liệu chưa khớp?</h2>
        <p>
          Hãy đối chiếu nhãn sản phẩm, gram phần ăn được và đường dẫn nguồn trên
          trang món. Hiện chưa có biểu mẫu nhận đề xuất công khai. Tài khoản
          quản trị có thể kiểm tra nguồn trong ứng dụng.
        </p>
        <a className="contentButton" href="/foods">
          Khám phá thư viện món
        </a>
      </div>
    </>
  );
}

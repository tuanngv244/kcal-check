import health from "../../data/blog/health.json";
import cooking from "../../data/blog/cooking.json";

export type Article = {
  slug: string;
  title: string;
  description: string;
  category?: string;
  foodId?: string;
  sections: { title: string; text: string }[];
  links: { name: string; href: string }[];
  sources: { name: string; href: string }[];
};
export const articleCategories = [
  {
    slug: "suc-khoe",
    name: "Sống khỏe mỗi ngày",
    description:
      "Bữa ăn, giấc ngủ và những thói quen nhỏ dễ bắt đầu. Kiến thức phổ thông có nguồn tham khảo, không thay thế tư vấn y tế cá nhân.",
    image: "/kalo-book.webp",
  },
  {
    slug: "nau-an",
    name: "Cẩm nang vào bếp",
    description:
      "Từ chảo mì không bết đến hộp cơm mang đi. Cách chuẩn bị, chế biến, chia khẩu phần và bảo quản cho căn bếp hằng ngày.",
    image: "/food/dish314.webp",
  },
];
export function readingMinutes(article: Article) {
  return Math.max(
    1,
    Math.ceil(
      article.sections
        .map((s) => s.text)
        .join(" ")
        .split(/\s+/).length / 220,
    ),
  );
}
const basics: Article[] = [
  {
    slug: "cach-tinh-calories-khau-phan",
    title: "Cách tính calories theo khẩu phần bạn thực sự ăn",
    description:
      "Phân biệt kcal trên 100 g và kcal mỗi suất. Cách cộng một bữa ăn, tránh tính trùng nguyên liệu và đối chiếu nguồn dữ liệu.",
    sections: [
      {
        title: "Bắt đầu từ đơn vị",
        text: "Cùng một món có thể được ghi theo 100 g, một bát hoặc một phần. Trước khi cộng vào bữa ăn, đọc đơn vị đứng cạnh con số. Trong Kalo, mỗi món hiển thị khẩu phần ngay dưới tên. Ví dụ nguyên liệu ghi 130 kcal/100 g thì 150 g cung cấp khoảng 195 kcal.",
      },
      {
        title: "Với món tính theo suất",
        text: "Nếu dữ liệu ghi một phần là 400 kcal, nửa phần tương ứng khoảng 200 kcal khi tỷ lệ nguyên liệu giữ nguyên. Nếu chỉ ăn phần thịt và bỏ cơm, chia đôi tổng kcal có thể không phản ánh đúng. Khi đó có thể chọn từng nguyên liệu và nhập lượng ăn riêng.",
      },
      {
        title: "Với món tính theo gram",
        text: "Dùng công thức kcal = khối lượng ăn được × kcal trên 100 g ÷ 100. Chọn đúng thực phẩm sống hoặc chín trong danh mục. Trọng lượng sau nấu có thể thay đổi nên không dùng gram của món chín với dữ liệu của nguyên liệu sống mà chưa quy đổi.",
      },
      {
        title: "Cộng một bữa ăn trong Kalo",
        text: "Thêm món chính, món phụ và đồ uống vào đĩa. Chỉnh lượng ở từng dòng rồi xem tổng. Với món có công thức tham khảo, đọc danh sách nguyên liệu trước khi thêm riêng dầu, đường hoặc sốt để tránh cộng trùng. Bạn có thể lưu bữa và đánh dấu đã ăn trong Lịch ăn.",
      },
      {
        title: "Con số có thể khác giữa các nguồn",
        text: "So sánh cùng định lượng, trạng thái chế biến và nguồn. Kalo công khai cách tính từng món để bạn đối chiếu. Các công thức tổng hợp là khẩu phần tham khảo, không phải định lượng của một thương hiệu hoặc quán ăn cụ thể.",
      },
    ],
    links: [
      { name: "Tra món trong thư viện", href: "/foods" },
      { name: "Mở bộ tính calories", href: "/calories-calculator" },
    ],
    sources: [
      {
        name: "USDA FoodData Central · mô tả dữ liệu",
        href: "https://fdc.nal.usda.gov/data-documentation.html",
      },
    ],
  },
  {
    slug: "bmr-va-tdee-la-gi",
    title: "BMR và TDEE là gì? Đọc hai con số trước khi đặt mục tiêu",
    description:
      "Hiểu năng lượng lúc nghỉ, năng lượng cả ngày và giới hạn của các công cụ ước tính BMR, TDEE.",
    sections: [
      {
        title: "Năng lượng lúc nghỉ",
        text: "Cơ thể vẫn cần năng lượng khi nghỉ. Công thức Mifflin–St Jeor dự đoán REE từ cân nặng, chiều cao, tuổi và giới tính theo công thức. Kalo dùng phương pháp này trong trang BMR và ghi rõ kết quả là ước tính năng lượng lúc nghỉ.",
      },
      {
        title: "Năng lượng của cả ngày",
        text: "TDEE là tổng năng lượng tiêu hao trong ngày. Hoạt động ở đây bao gồm việc làm, đi lại, chăm sóc nhà cửa và vận động ngoài giờ. Một người ngồi nhiều ở cơ quan vẫn có thể hoạt động nhiều vào buổi tối. Số buổi tập riêng lẻ chưa mô tả hết cả ngày.",
      },
      {
        title: "Kalo ước tính thế nào?",
        text: "Kalo nhân REE với một hệ số hoạt động đại diện trong nhóm PAL của FAO. PAL vốn gắn với BMR nên việc áp dụng cho REE là xấp xỉ. Kết quả dùng để tham khảo nhu cầu duy trì và không có độ chính xác như đo trực tiếp.",
      },
      {
        title: "Đọc giới hạn trước khi dùng",
        text: "Công cụ không tự trừ calories để đặt mục tiêu giảm cân. Năng lượng lúc nghỉ không phải mức ăn đề xuất. Khi cần thay đổi cân nặng hoặc có bệnh lý, hãy trao đổi với chuyên gia phù hợp thay vì chỉ dựa vào một kết quả tính.",
      },
    ],
    links: [
      { name: "Ước tính BMR", href: "/bmr-calculator" },
      { name: "Ước tính TDEE", href: "/tdee-calculator" },
    ],
    sources: [
      {
        name: "Mifflin và cộng sự · 1990",
        href: "https://pubmed.ncbi.nlm.nih.gov/2305711/",
      },
      {
        name: "FAO/WHO/UNU · Nhu cầu năng lượng người lớn",
        href: "https://www.fao.org/4/y5686e/y5686e07.htm",
      },
    ],
  },
  {
    slug: "doc-calories-mon-viet",
    title: "Tra calories món Việt mà không nhầm khẩu phần",
    description:
      "Cách đối chiếu phở, cơm tấm, bánh mì và đồ uống khi định lượng thay đổi giữa các quán.",
    sections: [
      {
        title: "Tên món chưa mô tả đủ một phần ăn",
        text: "Hai đĩa cơm tấm có thể khác lượng cơm, kích thước sườn và phần đồ ăn kèm. Khi tra một món trong Kalo, xem cả tên đầy đủ và công thức. Ví dụ cơm tấm sườn trứng bao gồm trứng trong công thức tham khảo, còn cơm tấm sườn có thể là một mục khác.",
      },
      {
        title: "Xem điều gì đã được tính?",
        text: "Mở trang món để đọc các nguyên liệu và gram tham khảo. Nếu suất thực tế có thêm chả, trứng hoặc đồ uống, chỉ thêm phần chưa có trong công thức vào đĩa. Nếu công thức lệch nhiều so với suất của bạn, chọn nguyên liệu riêng sẽ giúp mô tả bữa rõ hơn.",
      },
      {
        title: "Đồ uống cần đúng loại và dung tích",
        text: "Cà phê đen, cà phê sữa và trà sữa là các mục khác nhau. Chọn tên khớp cách pha trước khi chỉnh số ly. Khi mua sản phẩm đóng gói có nhãn, dùng số liệu và dung tích ghi trên chính sản phẩm để đối chiếu.",
      },
      {
        title: "Giữ một cách ghi nhận nhất quán",
        text: "Bạn có thể đặt tên riêng cho bữa, lưu lại và dùng lại khi ăn một khẩu phần tương tự. Khi dùng lại, Kalo tính lại theo dữ liệu hiện tại. Hãy chỉnh lượng nếu bữa hôm nay khác bữa đã lưu.",
      },
    ],
    links: [
      { name: "Các món Việt trong Kalo", href: "/foods/category/vn" },
      { name: "Các loại đồ uống", href: "/foods/category/drink" },
      {
        name: "Cách đọc khẩu phần",
        href: "/blog/cach-tinh-calories-khau-phan",
      },
    ],
    sources: [{ name: "Phương pháp và nguồn dữ liệu Kalo", href: "/about" }],
  },
];
export const articles: Article[] = [...health, ...cooking, ...basics];

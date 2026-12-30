export const toolNames = [
  "calories-calculator",
  "bmi-calculator",
  "bmr-calculator",
  "tdee-calculator",
  "protein-calculator",
  "water-calculator",
] as const;
export type ToolName = (typeof toolNames)[number];
export const toolsInfo: Record<
  ToolName,
  {
    title: string;
    intro: string;
    formula: string;
    note: string;
    source: string;
    sourceName: string;
  }
> = {
  "calories-calculator": {
    title: "Tính calories bữa ăn",
    intro:
      "Chọn món, chỉnh khẩu phần và cộng kcal của cả bữa. Đĩa của bạn được giữ trên thiết bị và có thể lưu vào lịch khi đăng nhập.",
    formula: "Tổng kcal bữa ăn = tổng kcal của từng món theo lượng thực tế.",
    note: "Dùng đúng đơn vị. Thêm riêng đồ uống, dầu, nước sốt và các món ăn kèm khi chúng chưa nằm trong công thức tham khảo.",
    source: "https://fdc.nal.usda.gov/",
    sourceName: "USDA FoodData Central",
  },
  "bmi-calculator": {
    title: "Tính BMI cho người lớn",
    intro:
      "Nhập chiều cao và cân nặng để tính chỉ số khối cơ thể. BMI là một chỉ số sàng lọc và cần được xem cùng các thông tin sức khỏe khác.",
    formula: "BMI = cân nặng (kg) ÷ chiều cao (m)².",
    note: "Phân loại tham khảo của CDC áp dụng từ 20 tuổi. BMI không trực tiếp đo lượng mỡ hoặc phân biệt cơ và mỡ, không dùng để tự chẩn đoán.",
    source: "https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html",
    sourceName: "CDC · Adult BMI Categories",
  },
  "bmr-calculator": {
    title: "Tính BMR tham khảo",
    intro:
      "Ước tính năng lượng lúc nghỉ từ cân nặng, chiều cao và tuổi theo công thức Mifflin–St Jeor.",
    formula:
      "Nam = 10 × kg + 6,25 × cm − 5 × tuổi + 5. Nữ = 10 × kg + 6,25 × cm − 5 × tuổi − 161.",
    note: "Công thức dự đoán REE (năng lượng lúc nghỉ), thường được dùng trong công cụ BMR. Đây không phải phép đo BMR trong phòng thí nghiệm hay mục tiêu calories nên ăn. Nghiên cứu gốc gồm người 19–78 tuổi.",
    source: "https://pubmed.ncbi.nlm.nih.gov/2305711/",
    sourceName: "Mifflin và cộng sự · 1990",
  },
  "tdee-calculator": {
    title: "Tính TDEE tham khảo",
    intro:
      "Ước tính năng lượng tiêu hao cả ngày từ năng lượng lúc nghỉ và mức hoạt động. Kết quả thể hiện nhu cầu duy trì tham khảo.",
    formula: "TDEE ước tính = REE theo Mifflin–St Jeor × hệ số hoạt động.",
    note: "Các hệ số 1,4 / 1,7 / 2,0 là mốc đại diện trong các nhóm PAL của FAO. Áp dụng chúng cho REE là phép xấp xỉ. Hoạt động bao gồm cả công việc và sinh hoạt, không chỉ buổi tập. Không tự động đặt mức cắt giảm calories.",
    source: "https://www.fao.org/4/y5686e/y5686e07.htm",
    sourceName: "FAO/WHO/UNU · Human energy requirements",
  },
  "protein-calculator": {
    title: "Tính protein tham khảo mỗi ngày",
    intro:
      "Ước tính lượng protein theo mức tham chiếu dân số của EFSA dành cho người trưởng thành khỏe mạnh.",
    formula: "Protein tham khảo = 0,83 g × cân nặng (kg) mỗi ngày.",
    note: "Đây là mức tham chiếu chung, không phải mục tiêu tối ưu cho tập luyện. Thai kỳ, cho con bú hoặc bệnh lý cần cách đánh giá riêng.",
    source: "https://www.efsa.europa.eu/en/press/news/120209",
    sourceName: "EFSA · Population reference intakes for protein",
  },
  "water-calculator": {
    title: "Lượng nước tham khảo mỗi ngày",
    intro:
      "Tra mức tổng nước tham khảo theo EFSA và quy đổi ra số cốc theo dung tích bạn chọn.",
    formula:
      "Tổng nước tham khảo = 2,0 lít/ngày với nữ hoặc 2,5 lít/ngày với nam. Số cốc tương đương = tổng ml ÷ dung tích cốc.",
    note: "Tổng nước bao gồm nước trong thức ăn và mọi đồ uống. Số cốc tương đương không phải lượng nước lọc cần uống thêm. Mức tham khảo dành cho khí hậu và hoạt động vừa phải, chưa tính thai kỳ, cho con bú, trời nóng hay vận động nặng.",
    source: "https://www.efsa.europa.eu/sites/default/files/2017_09_DRVs_summary_report.pdf#page=20",
    sourceName: "EFSA · Dietary Reference Values for water",
  },
};
export function bmi(kg: number, cm: number) {
  return kg / (cm / 100) ** 2;
}
export function ree(
  kg: number,
  cm: number,
  age: number,
  sex: "male" | "female",
) {
  return 10 * kg + 6.25 * cm - 5 * age + (sex === "male" ? 5 : -161);
}
export function protein(kg: number) {
  return kg * 0.83;
}
export function water(sex: "male" | "female") {
  return sex === "male" ? 2500 : 2000;
}
export function bmiGroup(n: number) {
  return n < 18.5
    ? "Dưới khoảng tham chiếu"
    : n < 25
      ? "Trong khoảng tham chiếu"
      : n < 30
        ? "Trên khoảng tham chiếu (25–<30)"
        : "Trên khoảng tham chiếu (từ 30)";
}

# Checklist SEO Kalo

Phạm vi triển khai theo `docs/requests.md`, ưu tiên P0 và P1 để người tìm kiếm vào được trang hữu ích rồi dùng bộ tính. Nội dung SEO đợt đầu bằng tiếng Việt. Bộ tính hiện tại giữ sáu ngôn ngữ.

## 1. Nền tảng kỹ thuật
- [x] Metadata từng trang, canonical HTTPS, Open Graph và ảnh chia sẻ.
- [x] Sitemap tự động, robots, trả 404 đúng cho URL không tồn tại.
- [x] Breadcrumb và structured data khớp nội dung hiển thị.
- [x] Liên kết HTML từ trang chủ tới thư viện món, công cụ và bài viết.
- [x] Chuyển URL món cũ tiếng Việt sang URL có tên món.

## 2. Thư viện món
- [x] Trang `/foods`, phân nhóm và URL riêng cho món trong danh mục.
- [x] Calories, đơn vị, cách tính, nguồn, thành phần tham khảo, FAQ và món liên quan.
- [x] Thay đổi khẩu phần và thêm món vào đĩa từ trang chi tiết.
- [x] Không tự suy ra Protein/Carbs/Fat từ kcal khi dữ liệu chưa có.

## 3. Công cụ và nội dung
- [x] Landing page calories dẫn vào bộ tính hiện tại.
- [x] BMI, BMR/REE, TDEE, protein và nước tham khảo có công thức, phạm vi áp dụng, nguồn.
- [x] Chuyên mục blog và bài hướng dẫn gốc có dẫn nguồn, liên kết công cụ/món.
- [x] Trang giới thiệu phương pháp, giới hạn dữ liệu và hình minh họa.
- [x] Event GA4 cho sử dụng công cụ, không gửi thông số cơ thể.

## 4. Kiểm tra
- [x] TypeScript, production build, Mini App build.
- [x] HTTP, metadata, sitemap, redirect, 404, JSON-LD.
- [x] Công thức, thao tác thêm món, responsive và liên kết nội bộ.
- [x] Kiểm tra PWA và GA4 khi bổ sung route.

## Việc cần quyền hoặc dữ liệu bên ngoài
- [ ] Deploy source mới trên VPS cổng 3190 và kiểm tra domain thực tế.
- [ ] Xác minh Google Search Console bằng DNS hoặc mã do chủ tài khoản cấp, gửi `/sitemap.xml`.
- [ ] Xem GA4 Realtime trên tài khoản thật sau deploy.
- [ ] Theo dõi impressions, clicks, CTR, truy vấn và Core Web Vitals thực tế sau khi có traffic.
- [ ] Microsoft Clarity cần project ID và quyết định triển khai riêng.
- [ ] Bổ sung bộ dữ liệu Protein/Carbs/Fat có nguồn và kiểm chứng trước khi hiển thị.
- [ ] Mạng xã hội, backlink, creator, referral, email/push, quản trị nội dung và thử thách thuộc các giai đoạn tiếp theo. Đợt SEO này chưa triển khai các hệ thống đó.

Không bảo đảm thứ hạng hoặc thời điểm Google lập chỉ mục. Không gửi sitemap hay yêu cầu lập chỉ mục thay chủ tài khoản khi chưa có quyền truy cập.

## Sau khi deploy

1. Chạy `sudo bash deploy.sh --diagnose` trên VPS. Cổng đã chốt là `127.0.0.1:3190`.
2. Mở `/robots.txt`, `/sitemap.xml`, `/foods/pho-bo-vn57` và `/og` trên domain thật. Xác nhận nội dung mới và mã HTTP 200.
3. Trong [Google Search Console](https://search.google.com/search-console), thêm Domain property `ans-game.fun`, sao chép bản ghi TXT mà Google cấp và thêm vào DNS. Dùng đúng giá trị được cấp, sau đó Verify.
4. Trong Sitemaps, gửi `https://ans-game.fun/sitemap.xml`. Dùng URL Inspection kiểm tra trang chủ, một trang món và một công cụ, rồi yêu cầu lập chỉ mục nếu phù hợp.
5. Kiểm tra GA4 Realtime sau khi dùng công cụ. Event mới `calculator_use` chỉ có tên công cụ, không kèm cân nặng, chiều cao, tuổi hay kết quả. `food_add` có thêm nguồn `seo`.
6. Hàng tuần xem Performance, Pages và Core Web Vitals. Theo dõi clicks, impressions, CTR, position theo từng trang và truy vấn. Chỉ thay tiêu đề khi có dữ liệu hoặc nội dung chưa khớp ý định tìm kiếm.

Mã nguồn có canonical về `https://ans-game.fun`, redirect `www` và sitemap chỉ chứa URL tiếng Việt chính thức. Các trang món cũ có `?lang=en/zh/ja/ko/es` tiếp tục dùng được nhưng không nằm trong sitemap và có `noindex`. Chưa tạo các bộ URL SEO bản dịch hoặc hreflang khi chưa có nội dung dịch đầy đủ.

Các nguồn triển khai

- [Google Search Essentials](https://developers.google.com/search/docs/essentials)
- [Google hướng dẫn nội dung hữu ích](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
- [CDC về BMI người lớn](https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html)
- [Mifflin–St Jeor 1990](https://pubmed.ncbi.nlm.nih.gov/2305711/)
- [FAO về nhu cầu năng lượng](https://www.fao.org/4/y5686e/y5686e07.htm)
- [EFSA về protein](https://www.efsa.europa.eu/en/press/news/120209)
- [EFSA tổng hợp giá trị dinh dưỡng tham chiếu](https://www.efsa.europa.eu/sites/default/files/2017_09_DRVs_summary_report.pdf)

## Kết quả kiểm tra tại source

- Đã tạo 649 trang món, 9 trang nhóm và sitemap 671 URL chính thức. Đã đọc kiểm tra HTML xuất sẵn của toàn bộ trang món.
- 18 kiểm thử logic đạt, gồm công thức dinh dưỡng và URL món duy nhất.
- Kiểm thử trình duyệt đạt cho SEO, desktop/mobile, PWA, Mini App và 18 tương tác GA4 cùng request mô phỏng. Dữ liệu thử không được gửi lên GA4 thật.
- Đã kiểm tra các trang nội dung ở chiều rộng 320, 390 và 1280 px.
- Build web đạt. Mini App 9,71 MB, còn cảnh báo chunk JavaScript lớn từ bộ thư viện hiện có.
- Chưa deploy, chưa gửi sitemap lên Google và chưa có số đo traffic hoặc Core Web Vitals thực tế cho phiên bản này.

## Mở rộng thư viện và chuyên mục (30/12/2026)

- [x] Thêm 100 món Âu, Mỹ, Mỹ Latin (`dish301`–`dish400`): 749 món tổng cộng; tên Việt/Anh/Trung/Nhật/Hàn/Tây Ban Nha, thành phần và kcal theo USDA SR Legacy.
- [x] 100 ảnh WebP riêng; ghi nguồn và prompt trong `ASSETS.md`. Mini App dùng bản ảnh nhỏ hơn để giữ giới hạn gói, web giữ ảnh gốc.
- [x] Thêm 30 hướng dẫn sức khỏe + 30 cẩm nang nấu ăn; giữ 3 bài cũ (63 bài).
- [x] Chuyên mục `/blog/category/suc-khoe` và `/blog/category/nau-an`, mục lục, thời gian đọc, bài liên quan, liên kết món ăn.
- [x] Nguồn sức khỏe: WHO, NHS, FDA, CDC, NIH/NIDDK, EFSA. An toàn bếp: FoodSafety.gov, USDA FSIS, FSA. Phân biệt kiến thức phổ thông, mẹo bếp và dữ liệu khẩu phần; không giả danh thẩm định y khoa hoặc công thức đã thử nghiệm.
- [x] Metadata, canonical, Article/CollectionPage/ItemList, breadcrumb và sitemap tự động cho nội dung mới.
- [x] 20 kiểm thử dữ liệu/logic; build web 841 trang tĩnh, sitemap 833 URL; build Mini App 5,21 MB; kiểm tra SEO của 60 bài, desktop/mobile, liên kết món, PWA offline và Mini App. Đọc lại giao diện và bổ sung ví dụ thực hành riêng cho cả 60 bài.
- [ ] Triển khai bản mới lên VPS và gửi lại sitemap trong Search Console (sau khi deploy).

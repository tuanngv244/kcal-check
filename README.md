# Kalo

Máy tính kcal với 749 món và nguyên liệu, chạy bằng Next.js, Node.js và PostgreSQL. Khách có thể tính, đánh dấu món yêu thích và tải ảnh bữa ăn. Đăng ký bằng email để lưu mẫu bữa ăn và lên lịch.

## Chọn ngôn ngữ và tìm món

Bấm biểu tượng quả địa cầu để chọn tiếng Việt, Anh, Trung giản thể, Nhật, Hàn hoặc Tây Ban Nha. Kalo nhớ lựa chọn trên thiết bị. Có thể tìm bằng cả sáu ngôn ngữ trong danh mục và bộ chọn món của vòng quay, kể cả khi giao diện đang dùng ngôn ngữ khác. Ví dụ, nhập `com tam`, `珍珠奶茶`, `鶏肉のフォー`, `비빔밥` hoặc `arroz con pollo`. Tên do người dùng tự đặt cho bữa ăn được giữ nguyên.

Tên món nằm trong `data/catalog.json`. Các cột bản dịch ở `client/lib/messages.json` lần lượt là zh, ja, ko, es. Các nhãn tiếng Việt và Anh nằm trong lời gọi `t()` tại mỗi màn hình. Trang chi tiết hỗ trợ mã ngôn ngữ, ví dụ `/food/dish026?lang=ja`.

## Chạy ở máy cá nhân

Dùng Node.js 22.12+ hoặc 20.18 và npm. Nếu chưa có máy chủ PostgreSQL, đặt `initdb` và `pg_ctl` của PostgreSQL 16 trong PATH. Từ thư mục gốc chạy

```sh
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3190
```

Mở [Kalo](http://127.0.0.1:3190). Nếu không đặt biến môi trường `DATABASE_URL`, trình khởi chạy tạo cụm PostgreSQL riêng trong `.kalo`, chỉ nghe trên Unix socket trong thư mục này. Chạy bằng tài khoản người dùng thông thường. Giữ thư mục riêng tư. Dừng ứng dụng bằng Ctrl+C.

Với máy chủ PostgreSQL riêng, đặt `DATABASE_URL` trong môi trường shell trước khi chạy. Dùng cơ sở dữ liệu dành riêng cho Kalo. Trình khởi chạy thực thi `server/schema.sql` và đồng bộ danh mục mỗi lần khởi động. Các lệnh cho bản production là `npm run build` và `npm start`.

## Cài Kalo trên màn hình chính (PWA)

Bản web dùng PWA độc lập với Zalo. Lệnh `sudo bash deploy.sh` build cả website, biểu tượng, manifest, service worker và gói ảnh, âm thanh ngoại tuyến. Không cần Mini App ID. Máy chủ cần phục vụ HTTPS và chuyển tiếp cả `/sw.js`, `/manifest.webmanifest` và `/_next/static/`. Giữ nguyên quy tắc không cache `/sw.js` ở proxy.

1. Mở trang chủ Kalo trong Safari hoặc Chrome. Nếu đang xem trong Zalo, dùng tùy chọn mở bằng trình duyệt ngoài.
2. Chạm nút mũi tên tải xuống cạnh loa. Trên iPhone, chọn Chia sẻ → Thêm vào Màn hình chính trong Safari. Trên Android, dùng nút cài hoặc menu Chrome. Xem [hướng dẫn Apple](https://support.apple.com/vi-vn/guide/iphone/iphea86e5236/ios) và [hướng dẫn Chrome](https://support.google.com/chrome/answer/9658361?hl=vi&co=GENIE.Platform%3DAndroid).
3. Mở Kalo từ biểu tượng khi còn mạng để tải xong dữ liệu. Có thể dùng lối tắt Vòng quay món ăn nếu hệ điều hành hỗ trợ.

Trang chủ, bộ tính kcal, ảnh món, âm thanh, Kalo 3D và vòng quay dùng được khi mất mạng sau khi lưu xong. Trình duyệt có thể dọn bộ nhớ khi thiếu chỗ. Đăng nhập, lưu bữa và xem lịch ăn cần kết nối. Service worker chỉ lưu các tệp công khai trong danh sách tạo lúc build. Bản cập nhật thay cache cũ khi các cửa sổ Kalo trước đã đóng. Nếu mất mạng thì không có hàng đợi gửi thay đổi tài khoản lên máy chủ.

Chạy thử với `npm run build` rồi `npm start -- --hostname 127.0.0.1 --port 3197`. Mở [Kalo cục bộ](http://127.0.0.1:3197) hoặc chạy `npm run test:pwa` từ terminal khác. Chế độ dev không đăng ký service worker. Dùng cổng khác với bản production để tránh dùng chung cache trình duyệt.

## Thay Tu Tiên trên https://ans-game.fun

Kalo dùng cổng cố định `3190` trên VPS, khớp với Nginx `proxy_pass http://127.0.0.1:3190;`. Vào đúng thư mục Kalo đã dùng trên VPS để giữ lại `.env.deploy`. Với bản clone Git, chạy `git pull --ff-only origin main` trước khi triển khai. Kiểm tra `grep '^port=' deploy.sh` in ra `port=3190`. Lệnh `sudo bash deploy.sh --diagnose` hiển thị trạng thái container, kiểm tra cổng nội bộ và tên miền độc lập.

Chép source Kalo lên VPS Linux. Có thể dùng thư mục mới hoặc ghi đè thư mục source cũ, kể cả khi công cụ chép tệp bỏ qua `.dockerignore`. Giữ nguyên `/opt/cuukhe-runtime` để có thể mở lại game. Trong thư mục có `deploy.sh` của Kalo, chạy

```sh
sudo bash deploy.sh
```

Lệnh này dùng Docker Engine, Docker Compose v2 có `--wait-timeout`, `tar`, `gzip`, `flock` và `curl`. Nginx và HTTPS của Tu Tiên tiếp tục chuyển tiếp `ans-game.fun` tới `127.0.0.1:3190`. Nginx cần giữ `Host $host` cho các yêu cầu đăng nhập và lưu bữa. Kalo đặt cookie Secure khi triển khai trên domain này, kể cả khi Nginx cũ thiếu header `X-Forwarded-Proto`.

1. Script kiểm tra cổng 3190 rồi chỉ đóng gói các tệp cần cho Kalo vào Docker. Các thư mục game cũ như `apps`, `art`, `.local` và tệp `.env*` được bỏ qua. Kalo chạy thử trên cổng nội bộ tạm với PostgreSQL của Kalo. Dịch vụ lạ trên cổng 3190 sẽ khiến script dừng.
2. Sau khi bản thử đạt, script dừng container `cuukhe/game` đã xác minh qua `/opt/cuukhe-runtime/compose.yaml`. Cả game và CMS trên cổng 5089 sẽ dừng. Container, cấu hình cũ và volume `cuukhe_world` vẫn còn. Tài khoản game không chuyển sang Kalo.
3. Kalo phục vụ giao diện và API trên cổng 3190 chỉ ở loopback. Script kiểm tra `/health`, `/`, `/api/account`, `/manifest.webmanifest` và `/sw.js` cả nội bộ lẫn qua HTTPS. Nếu kiểm tra thất bại, script thử mở lại game hoặc bản Kalo trước với image và cấu hình Compose đã lưu. Bản thử có đồng bộ danh mục và khởi tạo bảng. Khôi phục ứng dụng không hoàn tác thay đổi trong PostgreSQL.

Cập nhật source và chạy lại cùng lệnh khi có phiên bản mới. Cấu hình nằm tại `/opt/kalo-runtime`. Lần đầu script nhập `.env.deploy` cũ nếu có trong source, hoặc tạo mật khẩu khi chưa có volume. Nếu đã triển khai Kalo trước đây, giữ đúng file mật khẩu cũ. Sao lưu riêng `/opt/kalo-runtime/.env.deploy` và cơ sở dữ liệu trong `kalo_pgdata`.

### Kiểm tra và khôi phục

```sh
bash deploy.sh --check
bash deploy.sh --diagnose
sudo docker compose --env-file /opt/kalo-runtime/.env.deploy -f /opt/kalo-runtime/compose.yaml ps
sudo docker compose --env-file /opt/kalo-runtime/.env.deploy -f /opt/kalo-runtime/compose.yaml logs --tail=80 app
```

`--check` kiểm tra source và cú pháp Compose trước khi triển khai. `--diagnose` kiểm tra Kalo đang chạy mà không đổi dịch vụ. Nếu cổng nội bộ hoạt động nhưng HTTPS lỗi, kiểm tra cấu hình Nginx, DNS, chứng chỉ và quy tắc Cloudflare cho VPS.

Để chủ động chuyển lại Tu Tiên sau khi Kalo đã lên thành công, kiểm tra container game cũ còn trong `/opt/cuukhe-runtime/compose.yaml` rồi chạy

```sh
sudo docker compose --env-file /opt/kalo-runtime/.env.deploy -f /opt/kalo-runtime/compose.yaml stop app &&
sudo docker compose --env-file /dev/null -p cuukhe -f /opt/cuukhe-runtime/compose.yaml start game
```

## Kalo 3D và âm thanh

Chạy `npm run mascot` để tạo lại `client/public/kalo.glb` từ `scripts/mascot.mjs`. Mô hình có các bộ phận riêng và một hoạt cảnh vẫy tay. Trên web, Three.js điều khiển chuyển động trong `client/lib/scene.ts`. Kalo chớp mắt, nhìn theo con trỏ, vẫy tay và xoay một vòng khi chạm. Hoạt ảnh dừng khi nhân vật ra ngoài màn hình hoặc khi người dùng bật giảm chuyển động. Trình duyệt thiếu WebGL dùng ảnh dự phòng.

Kalo phát tiếng chọn món và lời thoại thu sẵn bằng Sound, có tiếng Việt và tiếng Anh. Với tiếng Trung, Nhật, Hàn và Tây Ban Nha, web ưu tiên giọng đọc cục bộ trùng ngôn ngữ trên thiết bị. Nếu không có giọng phù hợp, Kalo vẫn hiển thị lời thoại và phát hiệu ứng. Bản thu tiếng Việt và tiếng Anh có câu trêu dùng từ ngữ thô tục. Trong `client/lib/lines.json` có 20 mốc gồm 300, 600, 750, 900, 1.200, 1.400, 1.600, 2.000, 2.400, 3.000, 3.600, 4.200, 4.800, 5.400, 6.200, 7.000, 8.000, 9.000, 10.500 và 12.000 kcal. Đây là mốc hoạt ảnh để giải trí. Nếu tổng tăng qua nhiều mốc, Kalo chỉ đọc mốc cao nhất. Khi thay đổi lời thoại, cập nhật cả MP3 tương ứng tại `client/public/audio/voice/{vi|en}-{kcal}.mp3`. Ứng dụng phát trực tiếp tệp cục bộ và không cần khóa API.

Nút loa điều khiển tiếng chọn món, lời thoại và vòng quay. Tắt âm thanh vẫn giữ phụ đề. Vòng quay có tiếng lách cách và chuông kết quả. Chế độ giảm chuyển động chỉ phát tiếng chuông.

## Chuỗi ăn

Đăng nhập, lưu bữa kèm ngày và mở **Lịch ăn**. Mỗi bữa được đánh dấu **Đã ăn** hoặc bỏ đánh dấu trong đúng ngày theo múi giờ của bữa đó. Khi toàn bộ bữa của một ngày được xác nhận, ngày đó có biểu tượng lửa. Ngày không xếp lịch hoặc có bữa chưa hoàn thành sẽ ngắt chuỗi khi sang ngày kế tiếp. Hôm nay được tính theo ngày trên thiết bị khi hiển thị chuỗi. Các mẫu bữa không kèm ngày được bỏ qua.

Trạng thái được lưu trong `kalo_meals.completed_at`. Khi khởi động, ứng dụng tự thêm cột này vào cơ sở dữ liệu hiện tại. Các bữa cũ mặc định chưa được xác nhận.

## Vòng quay món ăn

Nhấn biểu tượng vòng quay cạnh nút tài khoản để chơi ngay, kể cả khi chưa đăng nhập. Mỗi ngày Kalo chọn 10 món khác nhau từ nhóm Món Việt. Danh sách đổi lúc nửa đêm theo giờ thiết bị. Kết quả mỗi lượt quay được chọn ngẫu nhiên trong danh sách đang hiển thị. Bạn có thể quay lại hoặc thêm món trúng vào đĩa.

Trong **Tự chọn món**, tìm từ 2 đến 10 món trong toàn bộ danh mục hoặc dùng **Lấy 10 món hôm nay** để chỉnh danh sách gợi ý. Nhấn **Áp dụng** để lưu trên trình duyệt này. Để quay về chế độ tự đổi mỗi ngày, chọn **Bỏ chọn tất cả** rồi **Dùng mặc định**.

## Google AdSense

Trang chủ dùng thẻ `google-adsense-account` để [xác minh quyền sở hữu](https://support.google.com/adsense/answer/7584263?hl=vi). Mã tải quảng cáo chỉ nằm trên trang chi tiết món tiếng Việt và bài viết. Khi đổi tài khoản, cập nhật đồng thời `client/app/adsense.tsx` và `client/public/ads.txt`.

Trước khi gửi xét duyệt lại, hãy kiểm tra các mục sau trên bản đã triển khai.

- [ ] Mở [ads.txt](https://ans-game.fun/ads.txt), xác nhận HTTP 200 và đối chiếu mã nhà xuất bản với AdSense → Trang web → ans-game.fun. [Google khuyến nghị dùng ads.txt](https://support.google.com/adsense/answer/12171612?hl=vi).
- [ ] Mở [Quyền riêng tư](https://ans-game.fun/privacy) và [Liên hệ](https://ans-game.fun/contact) khi chưa đăng nhập. Đối chiếu mô tả cookie với nhà cung cấp thực tế trong AdSense và các thẻ trong GTM.
- [ ] Trong mục Quyền riêng tư và thông báo của AdSense, kiểm tra thiết lập thu thập sự đồng ý và URL chính sách. Nếu phân phát quảng cáo cá nhân hóa tại EEA, Anh hoặc Thụy Sĩ, dùng [CMP được Google chứng nhận](https://support.google.com/adsense/answer/13554116?hl=vi).
- [ ] Kiểm tra bản xem trước của Quảng cáo tự động trên điện thoại. Loại trừ vị trí chồng lên bộ tính khẩu phần, nút thêm món và điều hướng.
- [ ] Đối chiếu [lý do Google nêu trong email hoặc tài khoản](https://support.google.com/adsense/answer/81904?hl=vi), xử lý các mục còn thiếu rồi mới xác nhận và gửi lại.

## Google Analytics 4

Bản web production tải thẻ `GTM-5F9F42V9` trên `ans-game.fun` và `www.ans-game.fun`, trừ trang quyền riêng tư và liên hệ. Thẻ đã kết nối với luồng Kalo `G-6DV4M6KW88`. Tránh cài thêm thẻ cho cùng luồng để không đếm trùng lượt xem. Mini App và localhost không tải thẻ. Kalo bỏ qua tương tác khi thiết bị ngoại tuyến.

| Thao tác | Sự kiện | Cách đọc |
| --- | --- | --- |
| Bấm nút | `ui_click` | `control` phân biệt các nút như `account`, `calendar`, `wheel_open`, `mascot`, `save_meal`, `share_meal` |
| Tìm và xem món | `food_search`, `category_select`, `food_info`, `favorite_change` | `has_results` cho biết có kết quả hay không khi nhấn Enter hoặc rời ô tìm kiếm. `category` là mã nhóm món |
| Chỉnh đĩa | `food_add`, `portion_change`, `food_remove`, `plate_clear` | `entry_point` của `food_add` cho biết nguồn thêm món là `card`, `detail` hay `wheel`. `action` phân biệt cách chỉnh khẩu phần |
| Vòng quay | `wheel_config`, `wheel_spin` | `wheel_mode` là `daily` hoặc `custom` |
| Tài khoản | `sign_up`, `login`, `logout` | Chỉ ghi nhận khi máy chủ trả thành công |
| Bữa ăn | `meal_save`, `meal_completion`, `meal_reuse`, `meal_remove`, `meal_image_download` | So sánh lượt bấm `save_meal` với sự kiện lưu thành công `meal_save`. `scheduled` cho biết người dùng có thêm bữa vào lịch hay không |
| Tuỳ chọn | `sound_toggle`, `language_change` | Trạng thái mới nằm trong `sound_state` và `ui_language` |
| Cài PWA | `pwa_install_click`, `pwa_link_copy`, `pwa_installed` | `method` phân biệt hộp thoại cài đặt và hướng dẫn. Chỉ ghi nhận cài đặt khi trình duyệt phát `appinstalled` |

Xem số lượt theo tên sự kiện trong **Báo cáo → Thời gian thực**. Để phân tích từng nút, vào **Quản trị → Hiển thị dữ liệu → Định nghĩa tuỳ chỉnh** và [tạo phương diện phạm vi Sự kiện](https://support.google.com/analytics/answer/14239696?hl=vi) cho thông số `control`. Làm tương tự với `entry_point` và `wheel_mode` để so sánh nguồn thêm món và chế độ quay.

Danh sách tham số trong [analytics.ts](client/lib/analytics.ts) chỉ dùng các giá trị định sẵn. Các sự kiện tương tác không gửi thông tin đăng nhập, nội dung tìm kiếm, tên món, khẩu phần hay số kcal.

Chia sẻ bữa ăn và kết quả vòng quay hỗ trợ ảnh xem trước, tải PNG, Web Share khi thiết bị hỗ trợ và sao chép lời nhắn kèm link cho Threads/Facebook. Nút sao chép dùng chiến dịch `kalo_user_share`; ảnh có địa chỉ website để người xem tìm lại Kalo. Xem [docs/social-growth.md](docs/social-growth.md) để phân biệt sao chép/mở hộp chia sẻ với việc đăng bài và thiết lập báo cáo theo nguồn.

Tạo link cho bài đăng riêng bằng `npm run campaign -- --source threads --content mascot_01`. Thêm `--entry wheel` để mở thẳng vòng quay, thay `--source facebook` cho bài Facebook. Lệnh chỉ in link, không đăng nội dung. `npm run test:sharing` kiểm tra chia sẻ và các phương án dự phòng bằng API trình duyệt giả lập trên bản production local.

## Kiểm tra

- `npm test` chạy kiểm thử dữ liệu, phép tính, tìm kiếm, mô hình GLB và các mốc phản hồi.
- `npm run check` kiểm tra TypeScript.
- `npm run test:analytics` kiểm tra sự kiện trên bản production chạy cục bộ (đặt `URL` nếu dùng cổng khác 3190). Chrome chặn yêu cầu gửi ra ngoài. Đặt `KALO_GTM_JS` trỏ tới bản sao cục bộ của thẻ GTM để kiểm tra thêm mã đo lường và tham số trong yêu cầu GA4.
- `npm run test:browser` dùng Google Chrome trên máy, mặc định truy cập localhost cổng 3190. Có thể đặt `URL` để chọn máy chủ thử nghiệm khác. Bài kiểm thử tạo tài khoản tạm và xóa sau khi hoàn tất.
- `node tests/preview.mjs` chụp bố cục ở ba kích thước màn hình trên macOS.

## Dữ liệu và biên tập

- 358 thực phẩm từ [USDA FoodData Central, SR Legacy 04/2018](https://fdc.nal.usda.gov/download-datasets/). Mã FDC, mô tả gốc, kcal theo 100 g và mã khẩu phần được lưu trong `data/catalog.json`. Chỉ quy đổi những đơn vị có dữ liệu cho từng món. Một cốc là cup theo bản ghi USDA. Bấm biểu tượng thông tin trên thẻ để đọc mô tả và số gam tương ứng.
- 16 món Việt có năng lượng theo suất tham khảo trong [Dinh dưỡng thực hành](https://www.scribd.com/document/1033311128/Dinh-du-o-ng-thu-c-ha-nh), bảng giá trị dinh dưỡng trang 113–115. Các mã vn đi kèm số thứ tự trong bảng. Có thể nhập 0.5 cho nửa suất. Món chế biến phụ thuộc vào công thức thực tế.
- 275 món và đồ uống theo phần dùng định lượng mẫu. Mỗi cặp trong `parts` gồm mã FDC và khối lượng tính bằng gam. Lấy kcal trên 100 g từ danh mục hoặc 69 nguyên liệu tham chiếu bổ sung trong `data/ingredients.json`. Năng lượng mỗi phần là tổng của từng khối lượng nhân với kcal trên 100 g rồi chia cho 100. Mở nút thông tin trên thẻ để xem các định lượng và liên kết nguồn. Một số nguyên liệu dùng thực phẩm tương đương, chẳng hạn bánh phở quy đổi theo bún gạo chín. Các con số chỉ là ước tính, có thể thay đổi theo hàng quán và cách nấu.
- Để cập nhật danh mục đã có từ dữ liệu USDA, giải nén [gói CSV](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip), chạy `python3 scripts/import.py /đường/dẫn/thư_mục_chứa_food.csv` rồi khởi động lại ứng dụng. `data/menu.txt` ánh xạ tên Việt/Anh sang mã cho 349 mục gốc. Bộ nhập giữ tên dịch và các mục bổ sung trong danh mục hiện có, sau đó tính lại kcal của công thức. Mỗi món dùng ảnh WebP riêng trong `client/public/food/`, tên tệp trùng mã món. Ví dụ, phở bò dùng `vn57.webp`. Khi thêm món, đặt ảnh cùng mã vào thư mục này. Khi thay đổi danh mục, chạy lại kiểm thử và build.
- Dữ liệu công khai được đóng gói vào client để tìm kiếm và cộng tức thì. API tính lại từ danh mục trên máy chủ. Mỗi bữa lưu giữ giá trị gốc, đơn vị, nguồn và tổng tại thời điểm ghi. Khi dùng lại, bữa mới áp dụng dữ liệu hiện tại. Lịch lưu ngày địa phương, buổi và múi giờ, chưa có nhắc giờ hay lặp định kỳ.
- Để cấp quyền duyệt cho một tài khoản đã tạo, đặt `KALO_ADMIN_ID` thành UUID tương ứng trong `kalo_users` và khởi động lại. Mục Tài khoản có chức năng kiểm tra nguồn, ghi quyết định và phiên bản vào `kalo_reviews`. Quyết định chỉ phục vụ rà soát. Thay đổi danh sách công khai qua bộ nhập.
- Xem [ASSETS.md](ASSETS.md) để biết công cụ và prompt tạo ảnh. Hình Kalo tĩnh được dùng cho logo và làm ảnh dự phòng. 749 món có hình minh họa riêng theo phong cách 3D.

## Trước khi mở công khai

Đây là bản thử nghiệm cục bộ. Cần rà soát thủ công bản dịch, quy cách khẩu phần và quyền dùng dữ liệu, kiểm tra quyền riêng tư, khả năng tiếp cận và tên thương hiệu. Đăng nhập hiện dùng email và mật khẩu, chưa gửi email xác minh, đặt lại mật khẩu hay hỗ trợ OAuth. Trước khi vận hành thực tế cần cấu hình HTTPS, giới hạn lưu lượng, sao lưu và chính sách xóa dữ liệu.

## Zalo Mini App

Mở [sổ tay Kalo trên Zalo](docs/zalo/index.html) bằng trình duyệt để xem hướng dẫn, mẫu mô tả và hồ sơ xác thực. Từ thư mục gốc, dùng Node 22.12+ hoặc 20.18 và npm.

```sh
npm ci
npm ci --prefix miniapp
npm run dev:mini
```

Vite dùng chung mã React, dữ liệu, mô hình 3D và hình ảnh với website. Bản localhost dùng bộ nhớ trình duyệt. Trên điện thoại, Kalo dùng Native Storage và mở bảng chia sẻ Zalo cho đĩa hoặc món trúng vòng quay. Bản Mini App dùng lời trêu bằng chữ ở 20 mốc, giữ hiệu ứng chọn món và quay, loại các bản thu có từ tục khỏi gói. Chạy `npm run build:mini` rồi `npm run test:mini` để kiểm tra bản đóng gói và sổ tay bằng Chrome.

### Cấu hình đăng nhập

* Thêm `ZALO_APP_ID` và `ZALO_SECRET_KEY` của ứng dụng cha vào **/opt/kalo-runtime/.env.deploy** trên VPS, giữ nguyên các biến PostgreSQL. Nếu VPS chưa cài Kalo, chạy `sudo bash deploy.sh` để khởi tạo trước. Chạy lại lệnh đó sau khi cập nhật biến. Không đưa khóa vào thư mục miniapp, biến VITE_, Dockerfile hoặc Git.
* Mini App gọi `https://ans-game.fun/api/zalo` từ `https://h5.zdn.vn`. Máy chủ xác minh access token với Zalo Graph và chỉ yêu cầu ID. Nếu thiếu khóa, API trả 503 và website tiếp tục hoạt động. Kiểm tra quyền dùng API của Zalo App trên cổng quản lý khi thử với tài khoản thật.
* Người dùng chủ động đăng nhập khi cần lưu hoặc xem lịch ăn. Tài khoản Zalo và tài khoản email tách biệt. Đăng xuất trong Mini App kết thúc phiên giao diện Kalo, không đăng xuất ứng dụng Zalo. Kalo không lưu access token trong PostgreSQL.

### Tải bản Testing

Thêm `ZALO_MINI_APP_ID` vào **.env ở thư mục gốc** máy phát triển. Dùng ID của Mini App con do Zalo cấp, giữ nguyên ID ứng dụng cha. Chạy `npm run deploy:mini` để build lại và mở ZMP CLI. CLI dùng tệp riêng `miniapp/.env` cho APP_ID và thông tin đăng nhập. Giữ kín cả hai tệp. Kiểm tra đúng ID, đăng nhập QR khi được hỏi, chọn **Deploy your existing project → dist → Testing**, nhập mô tả rồi quét QR thử nghiệm. Kiểm tra đăng nhập, lưu bữa, đồng bộ sau khi mở lại, quyền riêng tư và chia sẻ trên máy thật. Chỉ gửi duyệt và phát hành qua cổng quản lý khi đã xác thực xong. Lệnh deploy.sh trên VPS không phát hành Mini App.

## SEO và nội dung công khai

Checklist triển khai và hướng dẫn Search Console nằm ở [docs/seo-checklist.md](docs/seo-checklist.md).

- `/foods` và `/foods/category/[category]` liên kết tới toàn bộ danh mục món.
- `/foods/[ten-mon-id]` có khẩu phần, nguồn, công thức, câu hỏi thường gặp và bộ tính lượng ăn. URL `/food/[id]` tiếng Việt chuyển hướng vĩnh viễn tới trang mới. Các bản ngôn ngữ cũ vẫn truy cập được, có `noindex`.
- Sáu landing page gồm `/calories-calculator`, `/bmi-calculator`, `/bmr-calculator`, `/tdee-calculator`, `/protein-calculator`, `/water-calculator`. Công cụ calories dùng ứng dụng chính, năm công cụ còn lại tính trên thiết bị.
- `/blog` có 63 bài: 30 hướng dẫn sức khỏe tại `data/blog/health.json`, 30 cẩm nang nấu ăn tại `data/blog/cooking.json` và 3 bài nền tảng trong `client/lib/articles.ts`. Hai chuyên mục là `/blog/category/suc-khoe` và `/blog/category/nau-an`. Sửa nội dung rồi build lại để cập nhật HTML và sitemap; bài sức khỏe cần nguồn phù hợp, cẩm nang bếp liên kết `foodId` để xem khẩu phần mẫu.
- `/about` giải thích nguồn, giới hạn dữ liệu và hình ảnh minh họa.
- `/sitemap.xml` sinh từ danh mục và nội dung hiện có. `/robots.txt`, canonical, Open Graph, `/og` và JSON-LD được tạo cùng bản build.
- Các URL SEO mới dùng tiếng Việt. Không tạo dữ liệu Protein/Carbs/Fat khi nguồn danh mục chưa có.

Chạy `URL=http://127.0.0.1:3197 npm run test:seo` với bản production đang chạy để kiểm tra metadata, sitemap, redirect, công thức và thao tác thêm món trên Chrome. `npm test` bao gồm kiểm tra công thức và tính duy nhất của URL món. Các trang tài khoản và API không được đưa vào sitemap.

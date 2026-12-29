# Kalo

Máy tính kcal song ngữ chạy bằng Next.js, Node.js và PostgreSQL. Khách có thể tính, đánh dấu món yêu thích và tải ảnh bữa ăn. Đăng ký bằng email để lưu mẫu bữa ăn và lên lịch.

## Chạy ở máy cá nhân

Dùng Node.js 22.12+ hoặc 20.18 và npm. Nếu chưa có máy chủ PostgreSQL, đặt `initdb` và `pg_ctl` của PostgreSQL 16 trong PATH. Từ thư mục gốc chạy

```sh
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3190
```

Mở [Kalo](http://127.0.0.1:3190). Nếu không đặt biến môi trường `DATABASE_URL`, trình khởi chạy tạo cụm PostgreSQL riêng trong `.kalo`, chỉ nghe trên Unix socket trong thư mục này. Chạy bằng tài khoản người dùng thông thường. Giữ thư mục riêng tư. Dừng ứng dụng bằng Ctrl+C.

Với máy chủ PostgreSQL riêng, đặt `DATABASE_URL` trong môi trường shell trước khi chạy. Dùng cơ sở dữ liệu dành riêng cho Kalo. Trình khởi chạy thực thi `server/schema.sql` và đồng bộ danh mục mỗi lần khởi động. Các lệnh cho bản production là `npm run build` và `npm start`.

## Triển khai trên VPS bằng Docker

Chép mã nguồn lên VPS có Docker Engine đang chạy và Docker Compose v2 hỗ trợ `--wait-timeout`. Trong thư mục chứa `deploy.sh`, chạy

```sh
sudo bash deploy.sh
```

Mở `http://<IP-VPS>:3190` nếu cổng này được phép truy cập. Container `app` phục vụ cả giao diện Next.js và API. Container `db` chạy PostgreSQL 16 trong mạng Docker riêng. Lần đầu chạy, script tạo `.env.deploy` với mật khẩu ngẫu nhiên. Kalo tạo bảng và đồng bộ danh mục khi khởi động. Script chỉ báo thành công khi trang chủ và API kết nối cơ sở dữ liệu đều phản hồi.

- Khi cập nhật, giữ lại `.env.deploy`, chép mã nguồn mới và chạy lại cùng lệnh. Dữ liệu nằm trong volume `kalo_pgdata`. Sao lưu cơ sở dữ liệu và giữ bản sao riêng của `.env.deploy`. Tránh dùng `docker compose down -v` vì tùy chọn này xóa volume.
- Để đổi cổng, sửa `KALO_PORT` trong `.env.deploy` rồi chạy lại. Nếu VPS đã có Nginx hoặc Caddy chạy trên máy chủ, đặt `KALO_BIND=127.0.0.1`, chuyển tiếp tới `http://127.0.0.1:3190` và giữ nguyên header `Host` cùng giao thức gốc qua `X-Forwarded-Proto`. Mặc định ứng dụng nghe HTTP trên mọi địa chỉ IPv4. Cấu hình HTTPS trước khi cho người dùng đăng nhập qua Internet.
- Xem trạng thái bằng `sudo docker compose --env-file .env.deploy ps` và xem nhật ký bằng `sudo docker compose --env-file .env.deploy logs --tail=80`.

## Kalo 3D và âm thanh

Chạy `npm run mascot` để tạo lại `client/public/kalo.glb` từ `scripts/mascot.mjs`. Mô hình có các bộ phận riêng và một hoạt cảnh vẫy tay. Trên web, Three.js điều khiển chuyển động trong `client/lib/scene.ts`. Kalo chớp mắt, nhìn theo con trỏ, vẫy tay và xoay một vòng khi chạm. Hoạt ảnh dừng khi nhân vật ra ngoài màn hình hoặc khi người dùng bật giảm chuyển động. Trình duyệt thiếu WebGL dùng ảnh dự phòng.

Kalo phát tiếng chọn món và lời thoại thu sẵn bằng Sound, có tiếng Việt và tiếng Anh. Các câu trêu có từ ngữ thô tục. Trong `client/lib/lines.json` có 20 mốc gồm 300, 600, 750, 900, 1.200, 1.400, 1.600, 2.000, 2.400, 3.000, 3.600, 4.200, 4.800, 5.400, 6.200, 7.000, 8.000, 9.000, 10.500 và 12.000 kcal. Đây là mốc hoạt ảnh để giải trí. Nếu tổng tăng qua nhiều mốc, Kalo chỉ đọc mốc cao nhất. Khi thay đổi lời thoại, cập nhật cả MP3 tương ứng tại `client/public/audio/voice/{vi|en}-{kcal}.mp3`. Ứng dụng phát trực tiếp tệp cục bộ và không cần khóa API.

Nút loa điều khiển tiếng chọn món, lời thoại và vòng quay. Tắt âm thanh vẫn giữ phụ đề. Vòng quay có tiếng lách cách và chuông kết quả. Chế độ giảm chuyển động chỉ phát tiếng chuông.

## Chuỗi ăn

Đăng nhập, lưu bữa kèm ngày và mở **Lịch ăn**. Mỗi bữa được đánh dấu **Đã ăn** hoặc bỏ đánh dấu trong đúng ngày theo múi giờ của bữa đó. Khi toàn bộ bữa của một ngày được xác nhận, ngày đó có biểu tượng lửa. Ngày không xếp lịch hoặc có bữa chưa hoàn thành sẽ ngắt chuỗi khi sang ngày kế tiếp. Hôm nay được tính theo ngày trên thiết bị khi hiển thị chuỗi. Các mẫu bữa không kèm ngày được bỏ qua.

Trạng thái được lưu trong `kalo_meals.completed_at`. Khi khởi động, ứng dụng tự thêm cột này vào cơ sở dữ liệu hiện tại. Các bữa cũ mặc định chưa được xác nhận.

## Vòng quay món ăn

Nhấn biểu tượng vòng quay cạnh nút tài khoản để chơi ngay, kể cả khi chưa đăng nhập. Mỗi ngày Kalo chọn 10 món khác nhau từ nhóm Món Việt. Danh sách đổi lúc nửa đêm theo giờ thiết bị. Kết quả mỗi lượt quay được chọn ngẫu nhiên trong danh sách đang hiển thị. Bạn có thể quay lại hoặc thêm món trúng vào đĩa.

Trong **Tự chọn món**, tìm từ 2 đến 10 món trong toàn bộ danh mục hoặc dùng **Lấy 10 món hôm nay** để chỉnh danh sách gợi ý. Nhấn **Áp dụng** để lưu trên trình duyệt này. Để quay về chế độ tự đổi mỗi ngày, chọn **Bỏ chọn tất cả** rồi **Dùng mặc định**.

## Kiểm tra

- `npm test` chạy kiểm thử dữ liệu, phép tính, tìm kiếm, mô hình GLB và các mốc phản hồi.
- `npm run check` kiểm tra TypeScript.
- `npm run test:browser` dùng Google Chrome trên máy, mặc định truy cập localhost cổng 3190. Có thể đặt `URL` để chọn máy chủ thử nghiệm khác. Bài kiểm thử tạo tài khoản tạm và xóa sau khi hoàn tất.
- `node tests/preview.mjs` chụp bố cục ở ba kích thước màn hình trên macOS.

## Dữ liệu và biên tập

- 333 thực phẩm từ [USDA FoodData Central, SR Legacy 04/2018](https://fdc.nal.usda.gov/download-datasets/), lấy ngày 28/12/2026. Mã FDC, mô tả gốc, kcal theo 100 g và mã khẩu phần được lưu trong `data/catalog.json`. Chỉ quy đổi những đơn vị có dữ liệu cho từng món. Một cốc là cup theo bản ghi USDA. Bấm biểu tượng thông tin trên thẻ để đọc mô tả và số gam tương ứng.
- 16 món Việt có năng lượng theo suất tham khảo trong [Dinh dưỡng thực hành](https://www.scribd.com/document/1033311128/Dinh-du-o-ng-thu-c-ha-nh), bảng giá trị dinh dưỡng trang 113–115. Các mã vn đi kèm số thứ tự trong bảng. Có thể nhập 0.5 cho nửa suất. Món chế biến phụ thuộc vào công thức thực tế.
- Để tái tạo danh mục, giải nén [gói CSV](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip), chạy `python3 scripts/import.py /đường/dẫn/thư_mục_chứa_food.csv` rồi khởi động lại ứng dụng. `data/menu.txt` ánh xạ tên Việt/Anh sang mã. Mỗi món dùng ảnh WebP riêng trong `client/public/food/`, tên tệp trùng mã món. Ví dụ, phở bò dùng `vn57.webp`. Khi thêm món, đặt ảnh cùng mã vào thư mục này. Khi thay đổi danh mục, chạy lại kiểm thử và build.
- Dữ liệu công khai được đóng gói vào client để tìm kiếm và cộng tức thì. API tính lại từ danh mục trên máy chủ. Mỗi bữa lưu giữ giá trị gốc, đơn vị, nguồn và tổng tại thời điểm ghi. Khi dùng lại, bữa mới áp dụng dữ liệu hiện tại. Lịch lưu ngày địa phương, buổi và múi giờ, chưa có nhắc giờ hay lặp định kỳ.
- Để cấp quyền duyệt cho một tài khoản đã tạo, đặt `KALO_ADMIN_ID` thành UUID tương ứng trong `kalo_users` và khởi động lại. Mục Tài khoản có chức năng kiểm tra nguồn, ghi quyết định và phiên bản vào `kalo_reviews`. Quyết định chỉ phục vụ rà soát. Thay đổi danh sách công khai qua bộ nhập.
- Xem [ASSETS.md](ASSETS.md) để biết công cụ và prompt tạo ảnh. Hình Kalo tĩnh được dùng cho logo và làm ảnh dự phòng. 349 món có hình minh họa riêng theo phong cách 3D.

## Trước khi mở công khai

Đây là bản thử nghiệm cục bộ. Cần rà soát thủ công bản dịch, quy cách khẩu phần và quyền dùng dữ liệu, kiểm tra quyền riêng tư, khả năng tiếp cận và tên thương hiệu. Đăng nhập hiện dùng email và mật khẩu, chưa gửi email xác minh, đặt lại mật khẩu hay hỗ trợ OAuth. Trước khi vận hành thực tế cần cấu hình HTTPS, giới hạn lưu lượng, sao lưu và chính sách xóa dữ liệu.

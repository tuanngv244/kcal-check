# Đưa người đọc Threads/Facebook vào trải nghiệm Kalo

## Phần đã có trong website

- Chia sẻ bữa ăn và kết quả vòng quay: xem ảnh trước, tải PNG có địa chỉ `ans-game.fun`, chia sẻ qua thiết bị nếu được hỗ trợ.
- Nút sao chép cho Threads/Facebook tạo lời nhắn + link có UTM. Người dùng tự dán, đính kèm ảnh và quyết định đăng. Website không tự đăng bài.
- Link vòng quay mở `/?open=wheel`, không bắt người đọc tìm nút trên trang chính. Không sao chép kết quả quay, danh sách món tùy chỉnh hoặc dữ liệu tài khoản vào URL; mỗi người tự quay với lựa chọn trên thiết bị của mình.
- Khi Web Share không hỗ trợ gửi ảnh, gửi lời nhắn/link; vẫn có nút tải ảnh. Khi không có Web Share, dùng tải ảnh và sao chép. Clipboard bị chặn thì hiện ô để sao chép thủ công.
- Hướng dẫn cài PWA nhắc mở bằng Safari/Chrome khi đang xem trong Threads/Facebook/Zalo mà không thấy tùy chọn cài.

## Link cho bài đăng của chủ website

Chạy tại source (không gửi hay xuất bản bài):

```sh
npm run campaign -- --source threads --content mascot_01
npm run campaign -- --source threads --content wheel_01 --entry wheel
npm run campaign -- --source facebook --content wheel_01 --entry wheel
```

Thêm `--campaign kalo_week_01` để chia chiến dịch. Dùng một `content` riêng cho mỗi bài, cùng quy ước chữ thường; không đặt email, tên người dùng hoặc thông tin sức khỏe vào tham số. Các giá trị là nhãn do mình quản lý, không phải ID người đọc.

- `utm_source`: `threads` hoặc `facebook`.
- `utm_medium`: `social`.
- `utm_campaign`: mặc định `kalo_discovery`, có thể thay khi chạy lệnh.
- `utm_content`: ví dụ `mascot_01`, `wheel_01`, `food_search_01`.

Nút chia sẻ trong ứng dụng dùng chiến dịch riêng `kalo_user_share`. Native share có nguồn `share`, medium `referral` vì trình duyệt không cho biết người dùng đã chọn ứng dụng nào. Nút sao chép Threads/Facebook gắn nguồn theo nút đã chọn, không bảo đảm người dùng thực sự dán lên đúng nền tảng. UTM áp dụng cho truy cập mới và không phân loại lại lịch sử. Không gắn UTM vào liên kết nội bộ website.

## Đọc báo cáo GA4

Không cần thêm một lớp lưu nguồn riêng vào localStorage. Google tag xử lý UTM từ URL truy cập. So sánh `Session source / medium` và `Session campaign` trong Traffic acquisition; dùng `Session manual ad content` trong Exploration khi cần phân biệt bài đăng. Xem dữ liệu cùng khoảng ngày và loại trừ lượt tự thử khi đánh giá.

Các event cốt lõi đã có:

| Event | Ý nghĩa | Cách đọc |
| --- | --- | --- |
| `food_add` | Thêm món thành công | Số người thêm món / số người vào; `entry_point` phân biệt card, detail, wheel, seo |
| `meal_save` | Lưu bữa thành công | Số người lưu, không phải số người chỉ bấm nút lưu |
| `meal_reuse` | Dùng lại bữa đã lưu | Dấu hiệu sử dụng lặp lại; chưa tự chứng minh quay lại vào ngày khác |
| `meal_completion` | Đánh dấu đã ăn hoặc hoàn tác | Lọc `action=complete` khi đếm hoàn thành |
| `wheel_spin` | Bắt đầu quay | So với người thêm món từ `entry_point=wheel` |
| `pwa_installed` | Trình duyệt phát `appinstalled` | Không đo đầy đủ mọi cách cài, đặc biệt cài thủ công trên iOS |

Event mới:

| Event | Tham số | Giới hạn |
| --- | --- | --- |
| `share_link_copy` | `destination=threads/facebook`, `content_type=meal/wheel` | Clipboard ghi thành công; không phải đã đăng bài. Sao chép thủ công không phát event này. |
| `share_handoff` | `method=files/link`, `content_type=meal/wheel` | Web Share promise hoàn tất; tùy hệ điều hành có thể chỉ xác nhận mở/giao cho hộp chia sẻ. Không chứng minh bài đã xuất bản. Hủy/lỗi không tính. |
| `meal_image_download` | Không có | Đã khởi tạo tải ảnh bữa ăn, không xác nhận người dùng đăng ảnh. |
| `wheel_image_download` | Không có | Đã khởi tạo tải ảnh kết quả quay. |

Không gửi tên món, danh sách bữa, kcal, email, nội dung người dùng nhập hoặc ảnh vào các event trên. Nội dung chia sẻ chỉ được chuyển cho clipboard/hộp chia sẻ khi người dùng bấm. GA bị chặn hay mất mạng không được làm hỏng thao tác.

Trong GA4, đăng ký custom dimensions phạm vi Event cho các tham số cần đưa vào báo cáo: `entry_point`, `destination`, `content_type`, `method`, `action`, `scheduled`, `has_results`. Kiểm tra định nghĩa đã có trước khi tạo để tránh trùng. Có thể đánh dấu `meal_save` là key event; không đánh dấu mọi click thành chuyển đổi. Thay đổi quản trị GA4 này chưa được thực hiện từ source.

Tạo Funnel exploration theo luồng `page_view` → `food_add` → `meal_save`, cho phép bước không liền kề vì có thể có tìm kiếm, chỉnh lượng, đăng nhập ở giữa. Phân nhóm theo nguồn/medium phiên. Với người mới trong giai đoạn đủ thời gian theo dõi, xem riêng cohort quay lại ngày 7; không suy ra retention từ tỷ lệ pageview hay tổng event. Không bắt buộc người dùng đi qua `food_search`, vì họ có thể thêm món từ danh sách hoặc vòng quay.

## Vòng thử trong hai tuần

1. Đăng nội dung mascot, vòng quay và tình huống tính khẩu phần; mỗi bài dùng link riêng.
2. Ghi ngày đăng, nền tảng, mã bài và lượt hiển thị bài nếu nền tảng cung cấp.
3. Đối chiếu phiên đến, số người thêm món, số người lưu bữa và nhóm quay lại. Hiển thị cả số tuyệt đối vì mẫu đang nhỏ; chưa đặt kết luận theo một tỷ lệ đơn lẻ.
4. Chọn một điểm cần sửa: nhiều người vào nhưng chưa thêm món → xem trải nghiệm đầu; thêm món nhưng không lưu → xem bước lưu/đăng nhập; chơi vòng quay nhưng không dùng kết quả → xem nút thêm vào đĩa.
5. Khi có thêm dữ liệu, tập trung dạng nội dung đem lại người sử dụng lặp lại; chưa cần tăng số lượng tính năng hoặc bài blog chỉ để tăng tổng event.

Nguồn: [Google Analytics – UTM](https://support.google.com/analytics/answer/10917952), [MDN – Web Share và giới hạn kết quả](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share).

## Kiểm tra bản triển khai

- TypeScript và build web/Mini App đạt; Mini App 5,22 MB.
- 21 kiểm thử dữ liệu/logic đạt. Kiểm thử desktop/mobile và Mini App giữ nguyên luồng hiện có.
- `test:sharing` kiểm tra PNG, UTM, Clipboard bị chặn, Web Share gửi file/link/hủy/lỗi, trình duyệt không hỗ trợ, ảnh lỗi, màn hình 320/390/1280 px và bỏ qua tracking offline. Web Share được giả lập; cần kiểm tra ứng dụng nhận trên iOS/Android thật trước khi xác nhận ảnh và caption được nền tảng giữ lại đầy đủ.
- Kiểm thử Google tag cục bộ xác nhận 20 tương tác và request GA4, gồm `share_link_copy`. Request được chặn, không gửi dữ liệu thử đến Google.
- PWA tạo và tải ảnh chia sẻ được khi ngoại tuyến.
- Chưa deploy VPS, chưa thay đổi cấu hình quản trị GA4 hoặc đăng bài mạng xã hội.

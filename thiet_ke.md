# Thiết kế và kiểm chứng — Bài S1

## 1. Vì sao chọn việc này

Việc được chọn là **thêm mục `Đã xong` ở cuối báo cáo riêng (`personalReport`) của từng thành viên** (hiển thị `Đã xong: <n>` và danh sách các việc đã hoàn thành của người đó theo đúng định dạng `line`).

Lý do chọn:
1. **Giải quyết khoảng trống thực tế của báo cáo cá nhân**: Trong bản gốc, báo cáo chung (`weeklyReport`) đã có dòng `Đã xong: 1`, nhưng báo cáo riêng (`personalReport`) chỉ hiển thị `Quá hạn` và `Sắp đến hạn`. Với dữ liệu mẫu ngày `2026-12-11`, khi chạy `node src/app.js 2026-12-11 Hà`, đầu ra chỉ có `Quá hạn: 0` và phần `Sắp đến hạn` trống — dù Hà thực tế đã hoàn thành việc `T4` (`Duyệt giao diện`, `done: true`). Việc bổ sung mục `Đã xong` giúp mỗi thành viên và trưởng nhóm nhìn thấy cả phần việc đã hoàn tất, không chỉ thấy việc trễ.
2. **Độc lập với các việc đã có trong ngân hàng bài**: Khác hoàn toàn với 6 việc đã liệt kê trong đề (`Việc chưa giao`, `Tỷ lệ xong`, `Không có việc nào`, `ngày dạng 11/12/2026`, `đổi tên trường`, `thêm Ánh`).
3. **Phạm vi nhỏ, rủi ro hồi quy thấp, dễ kiểm chứng bằng lệnh**: Chỉ cần bổ sung 4 dòng (và cập nhật 1 dòng chú thích) trong `personalReport` của `src/report.js` (tổng 5 dòng thay đổi, nhỏ hơn nhiều so với giới hạn 40 dòng), không đụng tới báo cáo chung (`ban_luu.txt` giữ nguyên 100%) và không đụng tới `test/`. Đồng thời có thể viết rõ các lệnh kiểm chứng sao cho trên bản gốc **Chưa đạt** (3 lệnh kiểm việc mới) và trên bản cuối **Đạt** (7/7 lệnh).

## 2. Các cách hiểu khác đã loại và lý do

1. **Cách hiểu 1 (đã loại): Chỉ thêm dòng đếm `Đã xong: <n>` ngay dưới dòng tiêu đề báo cáo riêng (không liệt kê tên việc).**
   - *Lý do loại*: Đặt dòng mới ở đầu báo cáo sẽ làm dịch chuyển vị trí các dòng cũ (`Quá hạn: ...` bị đẩy xuống), dễ gây vỡ nếu người dùng hoặc công cụ khác đọc báo cáo theo thứ tự dòng. Hơn nữa, chỉ ghi số đếm mà không liệt kê tên việc thì người xem vẫn không biết cụ thể thành viên đó đã xong việc gì.
2. **Cách hiểu 2 (đã loại): Khi thành viên có `0` việc đã xong (như Nam, Bình, An), ẩn luôn dòng `Đã xong: 0` hoặc in thêm dòng `- Không có việc nào`.**
   - *Lý do loại*: Nếu ẩn dòng `Đã xong: 0`, bố cục báo cáo riêng sẽ thiếu nhất quán so với mục `Quá hạn: 0` (vốn vẫn luôn in ra ngay cả khi bằng 0). Nếu in thêm `- Không có việc nào` thì vừa trùng phạm vi với bài `Không có việc nào` trong ngân hàng bài, vừa không đồng bộ với hai mục `Quá hạn` và `Sắp đến hạn` của bản gốc.
3. **Cách hiểu 3 (đã loại): Thêm danh sách việc đã xong vào cuối báo cáo chung (`weeklyReport`) thay vì báo cáo riêng.**
   - *Lý do loại*: Báo cáo chung đã có dòng tổng `Đã xong: 1` và đầu ra chuẩn được khóa bằng `ban_luu.txt`. Chèn thêm danh sách việc đã xong vào báo cáo chung sẽ làm dài bản tổng quan tuần và làm thay đổi đầu ra của lệnh cũ `node src/app.js 2026-12-11`.

## 3. Bảng kết quả chạy từng lệnh trên bản gốc và bản cuối

Các lệnh dưới đây tương ứng với 7 mục trong mảng `checks` của [kiem_chung.js](kiem_chung.js), được chạy trực tiếp trên repo `todo-s1` ở commit gốc (`73f5642`) và commit cuối (`5eef584`):

| Lệnh và mong đợi | Bản gốc | Bản cuối |
|---|---|---|
| `npm test` đạt 4/4 test (`tests 4`, `pass 4`, `fail 0`, mã thoát `0`) | Đạt | Đạt |
| `node src/app.js 2026-12-11` có đầu ra báo cáo chung khớp hoàn toàn với `ban_luu.txt` | Đạt | Đạt |
| `node src/app.js 2026-12-11 Nam` vẫn có `Quá hạn: 2`, `- Gửi báo cáo tuần · Nam · 09/12`, `- Sửa lỗi đăng nhập · Nam · 10/12` | Đạt | Đạt |
| `node src/app.js 2026-12-11 Khánh` in đúng `Không có ai tên Khánh trong nhóm` (không có `Đã xong:`) | Đạt | Đạt |
| `node src/app.js 2026-12-11 Hà` kết thúc bằng hai dòng `Đã xong: 1` và `- Duyệt giao diện · Hà · 07/12` | Chưa đạt | Đạt |
| `node src/app.js 2026-12-11 Nam` kết thúc bằng `Đã xong: 0` và không lẫn `Duyệt giao diện` của Hà | Chưa đạt | Đạt |
| `node src/app.js 2026-12-11 Bình` vẫn có `- Chuẩn bị demo · Bình · 14/12` và kết thúc bằng `Đã xong: 0` | Chưa đạt | Đạt |

**Tổng kết kiểm chứng:**
- Trên **bản gốc**: `4/7` lệnh đạt (4 lệnh hồi quy đạt; cả 3 lệnh kiểm việc mới đều chưa đạt — xác nhận bộ lệnh thực sự kiểm được việc mới).
- Trên **bản cuối**: `7/7` lệnh đạt.

## 4. Đối chiếu kỷ luật Git và phạm vi sửa

- `git log --oneline`: 2 commit (`73f5642` bản gốc, `5eef584` bản cuối).
- `git diff --name-only HEAD~1 HEAD`: chỉ sửa duy nhất `src/report.js` (không sửa `test/filters.test.js`, `test/report.test.js`, hay các tệp dữ liệu).
- `git diff --numstat --ignore-cr-at-eol HEAD~1 HEAD`: `4` dòng thêm, `1` dòng xóa (tổng `5` dòng ≤ 40 dòng).
- `git status --short`: trống (không còn tệp sửa dở hay tệp lạ chưa theo dõi; `ban_luu.txt` được `.gitignore` bỏ qua).

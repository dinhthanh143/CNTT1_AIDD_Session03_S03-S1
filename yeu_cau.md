# Yêu cầu: Thêm mục "Đã xong" ở cuối báo cáo riêng của từng thành viên

## Mục tiêu

Bổ sung mục `Đã xong` ở cuối báo cáo riêng (`personalReport`) của ứng dụng Todo để mỗi thành viên trong nhóm (và trưởng nhóm) xem được số lượng cùng danh sách các việc mình đã hoàn thành ngay trong báo cáo cá nhân.

## Bối cảnh

- Ứng dụng Todo nằm trong repo `todo-s1` (Node.js CommonJS), gồm 7 việc mẫu (`T1`–`T7`) trong `src/tasks.js` và 4 thành viên (`An`, `Bình`, `Hà`, `Nam`) trong `src/team.js`.
- Báo cáo chung chạy bằng `node src/app.js 2026-12-11` đã có dòng `Đã xong: 1`, đầu ra chuẩn được lưu tại `ban_luu.txt`.
- Báo cáo riêng chạy bằng `node src/app.js 2026-12-11 <Tên>` do hàm `personalReport(tasks, now, name)` trong `src/report.js` tạo ra, hiện chỉ in:
  1. Tiêu đề `Báo cáo tuần của <Tên> đến <ngày>`
  2. `Quá hạn: <n>` kèm danh sách việc quá hạn của `<Tên>` (định dạng `line`: `- <title> · <owner> · <dd/mm>`)
  3. `Sắp đến hạn (thứ Bảy – thứ Hai):` kèm danh sách việc sắp đến hạn của `<Tên>`
- Với dữ liệu mẫu ngày `2026-12-11`, Hà đã hoàn thành việc `T4` (`Duyệt giao diện`, hạn `2026-12-07`, `done: true`), nhưng khi chạy `node src/app.js 2026-12-11 Hà` chỉ thấy `Quá hạn: 0` và mục `Sắp đến hạn` trống, không phản ánh việc Hà đã làm xong.

## Ràng buộc

- **Phạm vi tệp**: chỉ sửa `src/report.js` (trong hàm `personalReport`); không sửa `src/app.js`, `src/filters.js`, `src/tasks.js`, `src/team.js`, `package.json`, và tuyệt đối không sửa các tệp trong `test/` (`test/filters.test.js`, `test/report.test.js`).
- **Quy mô thay đổi**: tổng số dòng thêm và bớt trong `src/` không quá 40 dòng.
- **Bảo toàn hành vi cũ**:
  - Đầu ra của báo cáo chung `node src/app.js 2026-12-11` phải giữ nguyên 100% giống `ban_luu.txt`.
  - Các dòng cũ của báo cáo riêng (tiêu đề, `Quá hạn`, danh sách quá hạn, `Sắp đến hạn (thứ Bảy – thứ Hai):`, danh sách sắp đến hạn) giữ nguyên thứ tự và định dạng; chỉ bổ sung mục `Đã xong` ở cuối báo cáo riêng.
  - Khi `<Tên>` không thuộc `team` (ví dụ `Khánh`), vẫn trả về đúng `Không có ai tên Khánh trong nhóm`, không in mục `Đã xong`.
- **Quy cách mục mới**:
  - Tiêu đề mục là `Đã xong: <n>` (với `<n>` là số việc có `done === true` và `owner === name`).
  - Luôn hiển thị dòng `Đã xong: <n>` kể cả khi `<n>` bằng `0`; khi `<n>` bằng `0` thì không in thêm dòng placeholder (không in `- Không có việc nào`).
  - Mỗi việc đã xong dùng đúng hàm định dạng `line` sẵn có (`- <title> · <owner> · <dd/mm>`), giữ nguyên thứ tự xuất hiện trong mảng `tasks`.
- **Quy ước kỹ thuật**: JavaScript CommonJS chạy bằng Node 18+, dùng `const`/`let`, so sánh `===`, thụt lề 2 khoảng trắng, tên biến/hàm tiếng Anh, tệp lưu UTF-8; không cài thêm thư viện ngoài; không viết thêm test tự động.

## Tiêu chí hoàn thành

1. **Báo cáo riêng của người có việc đã xong (`Hà`)**: chạy `node src/app.js 2026-12-11 Hà` cho mã thoát `0`, hai dòng cuối của đầu ra lần lượt là:
   - `Đã xong: 1`
   - `- Duyệt giao diện · Hà · 07/12`
2. **Báo cáo riêng của người chưa có việc đã xong (`Nam`)**: chạy `node src/app.js 2026-12-11 Nam` cho mã thoát `0`, vẫn có các dòng cũ (`Quá hạn: 2`, `- Gửi báo cáo tuần · Nam · 09/12`, `- Sửa lỗi đăng nhập · Nam · 10/12`, `Sắp đến hạn (thứ Bảy – thứ Hai):`) và kết thúc bằng dòng `Đã xong: 0` (không có việc nào của người khác bên dưới).
3. **Báo cáo riêng của người có việc sắp đến hạn nhưng chưa có việc đã xong (`Bình`)**: chạy `node src/app.js 2026-12-11 Bình` cho mã thoát `0`, vẫn có `- Chuẩn bị demo · Bình · 14/12` và kết thúc bằng dòng `Đã xong: 0`.
4. **Trường hợp tên không có trong nhóm (`Khánh`)**: chạy `node src/app.js 2026-12-11 Khánh` cho mã thoát `0`, in đúng `Không có ai tên Khánh trong nhóm` và không chứa `Đã xong:`.
5. **Báo cáo chung không đổi**: chạy `node src/app.js 2026-12-11` cho mã thoát `0`, đầu ra khớp hoàn toàn với `ban_luu.txt` (chạy `node src/app.js 2026-12-11 | diff ban_luu.txt -` trong Git Bash không có khác biệt).
6. **Bộ test cũ vẫn đạt đủ**: chạy `npm test` cho mã thoát `0`, kết quả 4/4 test đạt (`# tests 4`, `# pass 4`, `# fail 0`).
7. **Kỷ luật Git và phạm vi sửa**: đã commit vào repo `todo-s1`, `git status --short` không còn thay đổi chưa commit, `git diff --name-only HEAD~1` chỉ có `src/report.js` (không đụng `test/`), và tổng số dòng thay đổi trong `src/` không vượt quá 40 dòng.

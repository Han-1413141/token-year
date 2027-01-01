# Token Year · Tiếng Việt

<details>
<summary>🌐 Ngôn ngữ (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · **Tiếng Việt** · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Trang web](https://year.modelcost-ai.com/?lang=vi) · [Mã nguồn](https://github.com/Han-1413141/token-year) · [Hướng dẫn đầy đủ · en](../../README.md) · [Giấy phép · MIT](../../LICENSE)

Token Year biến lịch sử các phiên AI trên máy của bạn thành báo cáo tương tác cho năm 2026.

Tìm ngày bạn dùng AI nhiều nhất, xem mức sử dụng theo giờ và khám phá những mô hình bạn dùng nhiều nhất.

## Bắt đầu nhanh

Hãy dùng máy tính lưu các phiên của bạn. Cài Git, Node.js 24 và npm. Nếu muốn phân tích yêu cầu đầu tiên của mỗi phiên, bạn cần Python 3.11 trở lên.

Bạn cần kết nối Internet để cài các gói phụ thuộc. Sau đó, bạn có thể tạo báo cáo ngoại tuyến mà không cần đăng nhập.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Mở `my-year/token-year-2026.html` trong Chrome hoặc Edge. Chọn một ngày trên bản đồ nhiệt để xem chi tiết từng giờ.

Khi chạy lần thứ hai, hãy chọn thư mục đầu ra mới. Ví dụ này bỏ qua bước phân tích tin nhắn nhưng vẫn đọc các sự kiện trong phiên để đếm token.

```sh
node cli.mjs --out ./my-year/second --no-text
```

## Những gì được tính

Tổng số bao gồm lượng token đầu vào, đầu ra và bộ nhớ đệm đã ghi nhận, kể cả khi chạy nền. Tệp đã xóa và các phiên chỉ lưu trên đám mây có thể khiến dữ liệu bị thiếu.

Chi phí API ước tính có thể khác với số tiền trên hóa đơn.

## Quyền riêng tư

Giữ riêng tệp HTML và tệp JSON đầy đủ. Nếu muốn tham gia bảng xếp hạng, hãy kiểm tra và chỉ gửi `my-year/token-year-2026.entry.json`.

## Câu lệnh cho trợ lý AI chạy trên máy

Hãy dùng trợ lý giữ nội dung tệp và kết quả từ cửa sổ dòng lệnh trên máy của bạn. Nếu không, hãy tự chạy các lệnh.

```text
Làm theo hướng dẫn tại https://github.com/Han-1413141/token-year để tạo báo cáo Token Year 2026 của tôi trên máy.
Kiểm tra các gói phụ thuộc, quét ngoại tuyến các phiên được hỗ trợ trên máy rồi mở tệp HTML.
Tóm tắt tổng số token, ngày tôi dùng AI nhiều nhất, mô hình tôi dùng nhiều nhất và những phần dữ liệu còn thiếu.
Không gửi dữ liệu của tôi đi đâu hay tham gia bảng xếp hạng.
```

## Dự án liên quan

[ModelCost](https://modelcost-ai.com/?lang=vi) · [Mã nguồn](https://github.com/Han-1413141/ModelCost)

# Token Year · Năm 2026 của bạn cùng AI

<details>
<summary>🌐 Ngôn ngữ (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · **Tiếng Việt** · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Mở Token Year](https://year.modelcost-ai.com/?lang=vi) · [ModelCost](https://modelcost-ai.com/?lang=vi) · [ModelCost trên GitHub](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.vi.md)

Bạn đã thức khuya đến mấy giờ để trò chuyện với AI? Ngày nào bạn dùng nhiều token nhất và mô hình nào khiến bạn thường xuyên quay lại? Token Year biến lịch sử phiên trên máy tính thành báo cáo năm 2026 mà bạn có thể đọc ngoại tuyến.

![Đoàn tàu dưới ánh trăng](../../public/art/cover.webp)

Trang web và báo cáo ngoại tuyến chọn ngôn ngữ theo tùy chọn trình duyệt của bạn. Bạn có thể chọn trong số 39 ngôn ngữ và biến thể theo khu vực ở góc trên bên phải hoặc thêm `?lang=en`, `?lang=zh` hay `?lang=ja` vào URL. Bạn không cần quét lại khi đổi ngôn ngữ. Ghi chú của bạn vẫn giữ nguyên ngôn ngữ ban đầu.

<details>
<summary>Bắt đầu nhanh</summary>

Hãy dùng máy tính lưu các phiên của bạn. Cài Git, Node.js 24 và npm. Nếu muốn phân tích yêu cầu đầu tiên của mỗi phiên, bạn cần Python 3.11 trở lên.

Bạn cần kết nối Internet để cài các gói phụ thuộc. Sau đó, bạn có thể tạo báo cáo ngoại tuyến mà không cần đăng nhập.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Mở `my-year/token-year-2026.html` trong Chrome hoặc Edge. Chọn một ngày trên bản đồ nhiệt để xem chi tiết từng giờ.

Cùng lần quét đó cũng tạo báo cáo chi phí riêng tại `my-year/cost-year-2026.html`.

Khi chạy lần thứ hai, hãy chọn thư mục đầu ra mới. Ví dụ này bỏ qua bước phân tích tin nhắn nhưng vẫn đọc các sự kiện trong phiên để đếm token.

```sh
node cli.mjs --out ./my-year/second --no-text
```

### Những gì được tính

Tổng số bao gồm lượng token đầu vào, đầu ra và bộ nhớ đệm đã ghi nhận, kể cả khi chạy nền. Tệp đã xóa và các phiên chỉ lưu trên đám mây có thể khiến dữ liệu bị thiếu.

Chi phí API ước tính có thể khác với số tiền trên hóa đơn.

### Quyền riêng tư

Giữ riêng cả hai tệp HTML và tệp JSON đầy đủ. Nếu muốn tham gia bảng xếp hạng, hãy kiểm tra và chỉ gửi `my-year/token-year-2026.entry.json`.

### Câu lệnh cho trợ lý AI chạy trên máy

Hãy dùng trợ lý giữ nội dung tệp và kết quả từ cửa sổ dòng lệnh trên máy của bạn. Nếu không, hãy tự chạy các lệnh.

```text
Làm theo hướng dẫn tại https://github.com/Han-1413141/token-year để tạo báo cáo Token Year 2026 của tôi trên máy.
Kiểm tra các gói phụ thuộc, quét ngoại tuyến các phiên được hỗ trợ trên máy rồi mở tệp token-year-2026.html.
Tóm tắt tổng số token, ngày tôi dùng AI nhiều nhất, mô hình tôi dùng nhiều nhất và những phần dữ liệu còn thiếu.
Không gửi dữ liệu của tôi đi đâu hay tham gia bảng xếp hạng.
Tạo token-year-2026.html và cost-year-2026.html trong cùng một lần quét. Cho tôi đường dẫn cục bộ có thể nhấp để mở từng báo cáo, không tải gì lên mạng.
```

</details>

## Tạo báo cáo của bạn

Trên máy tính lưu lịch sử phiên, hãy tải xuống hoặc dùng Git để sao chép [Token Year](https://github.com/Han-1413141/token-year). Mở thư mục dự án trong cửa sổ dòng lệnh. Dùng Node.js 24 và npm. Tính năng phân tích yêu cầu đầu tiên là tùy chọn, sử dụng Python 3.11+ và thư viện chuẩn. Bạn cần kết nối Internet để cài các gói phụ thuộc. Quá trình tạo báo cáo đọc trực tiếp nhật ký trên máy, hoạt động ngoại tuyến và không yêu cầu đăng nhập.

```sh
npm ci
npm start
```

Mở `my-year/token-year-2026.html` trong Chrome hoặc Edge. Dùng các phím mũi tên hoặc các điểm dừng ở cuối trang để chuyển chương. Nhấp vào số token để xem con số chính xác. Đặt tiêu điểm vào bản đồ nhiệt rồi dùng các phím mũi tên để di chuyển giữa các ngày. Nhấp vào một ngày có hoạt động hoặc nhấn Enter để xem chi tiết, sau đó trỏ vào biểu đồ hoặc dùng phím mũi tên trái và phải để xem từng giờ.

Giữ cả 4 tệp trên máy tính của bạn và tránh đưa chúng vào kho mã công khai.

| Tệp trong `my-year/` | Nội dung |
| --- | --- |
| `token-year-2026.html` | Báo cáo sử dụng · Báo cáo tương tác độc lập, có sẵn mọi tài nguyên cần thiết |
| `cost-year-2026.html` | Chi phí ước tính cả năm · AgentRates |
| `token-year-2026.json` | Số liệu thống kê đầy đủ và ghi chú riêng tư |
| `token-year-2026.entry.json` | Chỉ gồm số liệu tổng hợp theo năm, mô hình và hoạt động đủ điều kiện tham gia bảng xếp hạng tự nguyện |

**Lịch sử sử dụng mô hình** · Báo cáo Token năm + Báo cáo chi phí năm

Mô hình　/　Lần dùng đầu tiên　/　Lần dùng gần nhất　/　Số ngày có dữ liệu　/　Số Token đã dùng　/　Chi phí ước tính

Những ngày có sử dụng mô hình được tô sáng. Thời gian hiển thị theo múi giờ địa phương tại thời điểm tạo báo cáo.

Chọn một thư mục đầu ra mới cho mỗi lần chạy. CLI ngăn ghi đè các báo cáo hiện có.

```sh
node cli.mjs --out ./my-year/second --no-text
node cli.mjs --home /path/to/profile --out ./my-year/another
```

Theo mặc định, trình quét dùng thư mục cá nhân của bạn và tuân theo thiết lập `CODEX_HOME` đối với Codex. Dùng `--home` để chọn một hồ sơ hiện có. Dùng `--no-text` để bỏ qua phân tích tin nhắn, bao gồm số ký tự, cụm từ, phân loại yêu cầu đầu tiên và các chỉ số nhật ký liên quan. Việc đếm token vẫn cần phân tích các sự kiện trong phiên.

### Sao chép lời nhắc này vào trợ lý AI cục bộ

Hãy dùng trợ lý có thể giữ dữ liệu riêng tư trên máy tính của bạn. Nếu trợ lý gửi nội dung tệp hoặc kết quả dòng lệnh lên dịch vụ đám mây, hãy tự chạy các lệnh ở trên.

> Hãy tạo báo cáo Token Year năm 2026 của tôi trên máy tính này bằng https://github.com/Han-1413141/token-year. Xem xét mã nguồn và các gói phụ thuộc, kiểm tra Node.js 24 và Python 3.11+ (tùy chọn), rồi làm theo README. Quét ngoại tuyến tất cả công cụ AI cục bộ được hỗ trợ, kể cả các phiên đã nén và lưu trữ, đồng thời loại bỏ bản ghi trùng lặp khi có thể. Trước tiên, tạo cả hai tệp HTML, tệp JSON đầy đủ và tệp token-year-2026.entry.json riêng. Dùng dấu thời gian và công cụ để xác minh tin nhắn tôi gửi muộn nhất trong đêm cũng như các tác vụ chính vào ngày tôi dùng nhiều token nhất. Với các tin nhắn tiếp nối ngắn, chỉ tra lại ngữ cảnh trong cùng cuộc trò chuyện. Loại các lượt bàn giao, lần chạy theo lịch và lượt tiếp tục chạy ngầm khỏi tin nhắn do chính tôi gửi. Nếu xác minh được chi tiết, hãy dùng --memories và thư mục đầu ra mới để mô tả các tác vụ và bước ngoặt bằng lời của bạn. Giữ các lượt bàn giao và lần chạy theo lịch trong mục hoạt động nền. Mở tệp token-year-2026.html bằng tiếng Việt. Tóm tắt tổng số token cả năm, ngày giờ và tác vụ của tin nhắn đó, ngày bận rộn nhất cùng mô hình đứng đầu và các giờ cao điểm của ngày ấy, mức đỉnh hôm qua, mô hình dẫn đầu cả năm và độ bao phủ dữ liệu. Ước tính chi phí API tương đương bằng CNY theo mô hình, đầu vào, bộ nhớ đệm và đầu ra. Nêu tỷ lệ dữ liệu có giá và ngày áp dụng giá. Phân tích cụm từ, yêu cầu đầu tiên, tóm tắt tác vụ, mức độ suy luận, chế độ cộng tác và VBTI ngay trên máy. Bỏ qua mọi nội dung thiếu bằng chứng. Tuyệt đối không gửi nhật ký, cuộc trò chuyện, báo cáo hoặc thông tin cá nhân đi nơi khác. Không đưa tôi lên bảng xếp hạng. Tạo token-year-2026.html và cost-year-2026.html trong cùng một lần quét. Cho tôi đường dẫn cục bộ có thể nhấp để mở từng báo cáo, không tải gì lên mạng.

## Trình quét có thể đọc những gì?

[Tokscale](https://github.com/junhoyeo/tokscale) 4.30.0 chạy ngoại tuyến cho các ứng dụng như Claude Code, OpenCode, DeepSeek Harness, Cursor, Gemini CLI, Copilot, Antigravity, Qwen, Kimi, Trae và WorkBuddy. Số liệu tổng hợp theo ngày và theo giờ được đối chiếu cho từng ngày và chỉ tính một lần. Synthetic là kênh được suy ra từ các ứng dụng khác nên không được cộng riêng vào tổng. Codex và SClaw dùng trình phân tích cục bộ chuyên biệt.

- Với Codex, trình quét đọc `sessions`, `archived_sessions`, các tệp lưu trữ nén và các thư mục theo ngày đã di chuyển. Trình quét ưu tiên bản ghi phản hồi, loại trùng theo ID phản hồi và bỏ qua các bản chụp trạng thái cũ trong cuộc trò chuyện có bản ghi phản hồi. Với phiên chỉ có dữ liệu kiểu cũ, trình quét dùng `token_count`. Định dạng hỗn hợp, ID bị thiếu hoặc nhật ký bị hỏng có thể khiến bản ghi bị bỏ sót hoặc tính trùng.
- Tổng số bao gồm hoạt động đầu vào, đầu ra và bộ nhớ đệm đã ghi nhận, kể cả công việc chạy ngầm và tác tử phụ. Token suy luận và token bộ nhớ đệm đã có trong tổng chỉ được tính một lần. Đây là số liệu sử dụng. Hãy kiểm tra hóa đơn của nhà cung cấp để biết chi phí thực tế.
- Dữ liệu có thể bị thiếu nếu lịch sử chỉ có trên đám mây, bản ghi Cursor chưa được lưu vào bộ nhớ đệm, trường mức sử dụng bị thiếu hoặc tệp đã bị xóa. Lần quét đầu tiên có thể mất thời gian nếu dữ liệu lớn. Hãy đợi quét xong rồi mở báo cáo.

### Nhập dữ liệu từ công cụ khác

Cung cấp dấu thời gian kèm múi giờ, ứng dụng khách, mô hình và tổng số token đã tính sẵn. Không cần nội dung tin nhắn. Chỉ thêm những sự kiện còn thiếu sau khi quét. Công cụ nhập không thể loại trùng một cách đáng tin cậy giữa các nguồn.

Để ước tính chi phí, thêm `tokens` với các thành phần không trùng nhau và có tổng bằng `total`. Trường bị bỏ qua được tính là 0. Bản ghi chỉ có tổng vẫn được tính vào mức sử dụng nhưng không được định giá.

```json
[{
  "timestamp": "2026-12-30T21:20:00+08:00",
  "client": "My CLI",
  "model": "gpt-6.3-astra",
  "total": 182900,
  "tokens": {
    "input": 10000,
    "cacheRead": 170000,
    "cacheWrite": 0,
    "output": 2500,
    "reasoning": 400
  }
}]
```

Dùng lệnh đầu tiên để kết hợp các nguồn hoặc lệnh thứ 2 để chỉ sử dụng dữ liệu nhập.

```sh
node cli.mjs --extra usage.json --out my-year/combined
node cli.mjs --extra usage.json --extra-only --out my-year/import
```

## Ghi chú riêng tư

Khi chạy `npm start`, chương trình cũng tạo ghi chú từ các tin nhắn nhận diện được là của người dùng trong Codex, Claude Code, WorkBuddy, DSH, OpenCode, MiMo Code và SClaw. Các ứng dụng chỉ có số liệu sử dụng vẫn được tính vào lịch hoạt động và các mức đỉnh. Quy tắc từ khóa chủ yếu hỗ trợ tiếng Trung và tiếng Anh. Ghi chú tự động dùng các chủ đề, nhãn chi tiết và mốc thời gian định sẵn, kèm dòng thời gian có thể mở rộng khi đủ dữ liệu. Hệ thống có thể phân loại sai tác vụ.

- Một tin nhắn tiếp nối ngắn như “tiếp tục” có thể dùng tối đa 12 giờ ngữ cảnh trước đó trong cùng ứng dụng và cuộc trò chuyện. Nếu qua nửa đêm, mốc sớm nhất có thể tra lại là 18:00 hôm trước. Khi chủ đề chưa rõ, báo cáo có thể chỉ hiển thị thời gian.
- Vào ngày bận rộn nhất, mỗi tin nhắn phân loại được chỉ tính vào một chủ đề. 2 chủ đề xuất hiện nhiều nhất cho biết bạn đã trao đổi về điều gì. Số tin nhắn không cho biết mỗi tác vụ đã dùng bao nhiêu token.
- Các lượt bàn giao giữa trợ lý và công việc theo lịch được hiển thị riêng khi xác định được thời gian.

### Bổ sung chi tiết đã xác minh

Đối chiếu `activity.latestMessage`, `activity.background`, `peak` và `dates[peak]` trong tệp JSON đầy đủ với bản ghi trên máy. Lưu một hoặc nhiều ghi chú khớp với dữ liệu vào tệp riêng tư như `.local/story.memories.json`. Ví dụ dưới đây là hư cấu.

```json
{
  "latest": {
    "date": "2026-03-08", "minute": 85, "client": "codex",
    "title": "Vài điểm ảnh cuối",
    "summary": "Tàu chạy quá sân ga. Sau khi tôi dời mốc dừng, tàu dừng ngay dưới đèn.",
    "steps": [["01:12", "Tôi cho tàu chạy chậm lại để tìm chỗ lệch."], ["01:25", "Tôi thử mốc mới."]]
  },
  "background": {
    "date": "2026-04-06", "minute": 167, "client": "dsh", "kind": "relay",
    "title": "Loạt ảnh cuối",
    "summary": "Một trợ lý bàn giao mục lục album cho trợ lý kia. Vẫn còn vài ngày cần kiểm tra.",
    "steps": [["02:47", "Trợ lý thứ hai đã nhận mục lục."]]
  },
  "peak": {
    "date": "2026-08-15", "total": 2000000,
    "title": "Thứ Bảy bên ảnh cũ",
    "summary": "Tôi xóa ảnh trùng và dùng vé tàu để kiểm tra đồng hồ máy ảnh.",
    "steps": [["10:00", "Tôi gộp các ảnh trùng nhau."], ["15:10", "Tôi chọn ảnh bìa."]],
    "groups": [["Sắp xếp ảnh", 1200000], ["Các trang album", 500000]]
  }
}
```

```sh
node cli.mjs --memories .local/story.memories.json --out my-year/with-notes
```

Dùng lại các tùy chọn `--home` và `--extra` nếu đã đặt từ đầu. CLI sẽ dừng nếu ngày, phút, ứng dụng khách, loại hoạt động nền hoặc tổng mức sử dụng ở đỉnh không khớp với lần quét mới. Không thể kết hợp `--memories` và `--no-text`.

- `minute` là số phút tính từ nửa đêm theo giờ địa phương. Chỉ dùng `latest` cho nội dung người dùng nhập trực tiếp và `background` cho sự kiện `relay` hoặc `schedule`. Kiểm tra lại ghi chú cũ có trường `relayed`, xóa trường đó và phân loại lại. Cả 2 dòng thời gian đều không được kéo dài quá thời điểm xảy ra sự kiện tương ứng. Với sự kiện trước 05:00, hãy giữ nguyên tiền tố như trong `前晚 22:40` để chỉ các mốc từ 18:00 tối hôm trước trở đi.
- Tiêu đề dài tối đa 24 ký tự, phần tóm tắt tối đa 110 ký tự. Nếu có, `steps` gồm 1–4 mục theo thứ tự thời gian tăng nghiêm ngặt, mỗi mục tối đa 124 ký tự. Một đỉnh có các bước có thể gồm tối đa 3 nhóm `groups` không giao nhau, mỗi nhóm có tên riêng không trùng lặp dài tối đa 20 ký tự. Hãy loại các phản hồi trùng trước rồi truy các tác vụ con trong cùng ngày về luồng cha. Để trống phần phân bổ nếu chưa rõ mức sử dụng thuộc về đâu. Công cụ kiểm tra định dạng và tổng số. Bạn cần đối chiếu thông tin với bản ghi gốc.
- Ghi chú được lưu trong bản HTML và JSON đầy đủ. Không đưa vào trích dẫn, đường dẫn, tên, tài khoản hay thông tin xác thực. Thẻ chia sẻ, mục trên bảng xếp hạng và nhật ký VBTI một ngày đều không chứa ghi chú.

## Cách đọc số liệu

1 nghìn tỷ bằng 1,000 B. B, M và K lần lượt là tỷ, triệu và nghìn. Thứ hạng được tính theo số nguyên chính xác.

- **Ngày tháng** theo múi giờ máy tính của bạn. Báo cáo bao quát năm 2026. Hôm qua là ngày liền trước ngày tạo báo cáo. Hoạt động từ 22:00 đến hết 04:59 được tính là một đêm và gán cho ngày bắt đầu. Tổng số token được tính theo ngày dương lịch, kể cả khi chuyển năm.
- **Mô hình** được sắp xếp theo số token. Hệ thống xác định họ mô hình của nhà cung cấp dựa vào tên. Phiên bản đầu tiên và cuối cùng được xác định theo ngày ghi nhận. Nếu chỉ có bản ghi theo ngày, hệ thống không suy đoán thứ tự trong ngày. Gói Codex được xác định từ nhãn trong nhật ký. Một ngày có nhiều nhãn có thể xuất hiện ở nhiều gói. Mở chi tiết gói để xem ngày và phiên bản. Chòm sao thay đổi theo mô hình và một số mô hình dùng chung hình minh họa. Thư viện ở góc trên bên phải có 14 họ mô hình, bao gồm chân dung DeepSeek kinh điển trong bộ váy xanh trắng với đuôi cá voi bên phải. Các mô hình chưa nhận diện được vẫn được tính.
- **Văn bản** được phân tích từ các tin nhắn nhận diện được là của người dùng trong 7 ứng dụng nêu trên. Bộ lọc cố gắng loại bỏ nội dung từ công cụ, chỉ dẫn được chèn vào và tác tử. Nội dung dán vào và hoạt động tự động không có dấu hiệu nhận biết vẫn có thể lọt qua. Báo cáo riêng tư giữ lại chữ Hán xuất hiện nhiều nhất và cụm từ lặp lại chỉ gồm chữ Hán, kèm số lần xuất hiện. Cụm từ dài 2–18 ký tự trong tin nhắn tối đa 1,000 ký tự và mỗi cụm chỉ tính một lần trong mỗi tin nhắn. Tên hoặc chi tiết nhạy cảm có thể vẫn còn sau khi lọc. Dùng `--no-text` để bỏ qua phần này.
- **Tác vụ** được suy ra từ tin nhắn đầu tiên nhận diện được trong mỗi luồng chính của Codex. Các nhóm tác vụ mô tả ý định. Mức độ suy luận và chế độ cộng tác cần có dấu hiệu rõ ràng trong lượt chính. Các lần gọi công cụ và tác tử phụ có đánh dấu được tính riêng.
- **Tin nhắn đêm khuya** được xếp theo giờ từ 05:00 đến hết 04:59 sáng hôm sau. Nếu trùng giờ, ngày gần đây hơn được ưu tiên. Chỉ tính tin nhắn gửi trực tiếp trong năm 2026 có dấu thời gian. Báo cáo hiển thị ngày thực tế và đếm số ngày dương lịch khác nhau có tin nhắn từ 00:00 đến 04:59. Mô hình Codex chỉ xuất hiện khi các bằng chứng trong cùng lượt nhất quán. Trang này được bỏ qua nếu không có tin nhắn phù hợp hoặc nếu dùng `--no-text`. Dấu thời gian ghi nhận mức sử dụng không bao giờ được dùng thay cho tin nhắn.
- **Công việc chạy ngầm** hiển thị lượt bàn giao hoặc lần kích hoạt theo lịch muộn nhất có thể nhận diện. Trình quét kiểm tra dấu hiệu về luồng, nguồn gốc và tự động hóa, loại các lần chạy Codex exec không tương tác, các lần chạy không có giao diện và tác tử phụ khỏi nội dung nhập trực tiếp. Một số công cụ đánh dấu chỉ dẫn nhận được là tin nhắn người dùng. Trong bộ nhớ, trình quét ghép chỉ dẫn gửi đi từ Codex với tin nhắn nhận được dựa trên ứng dụng khách, ID phiên nếu có, thứ tự và khoảng thời gian 10 phút. Trình quét còn đối chiếu đối số với tin nhắn ngắn hoặc toàn văn đã chuẩn hóa với tin nhắn dài hơn. Mỗi kết quả ghép chỉ được dùng một lần. Chỉ có ID RPC thì chưa đủ. Lượt bàn giao ngắn, nhật ký thiếu và các tập lệnh khác có thể khiến trình quét bỏ sót. Một lần kích hoạt chỉ cho thấy công việc đã bắt đầu, không đảm bảo đã hoàn thành.
- **Ngày cao điểm** gộp mức sử dụng cùng mô hình trên các công cụ khác nhau. Mức trung bình chỉ tính trên những ngày có hoạt động. Khi bằng nhau, ngày hoặc giờ sớm hơn được ưu tiên. Xem 5 ngày đứng đầu hoặc chọn bất kỳ ngày có hoạt động nào trên bản đồ nhiệt để xem thứ hạng, mô hình và công cụ. Biểu đồ theo giờ chỉ hiển thị khi tổng các giờ bằng tổng ngày. Chỉ xác định được mô hình dẫn đầu theo giờ khi có đủ dữ liệu mô hình cho cả giờ đó. Tổng chính xác từng ngày và các mốc thời gian chỉ có trong báo cáo riêng tư và tệp JSON đầy đủ. Bản đồ nhiệt tùy chọn trên thẻ thể hiện mức hoạt động tương đối.

## Ước tính giá trị API bằng CNY

Cả hai báo cáo dùng bảng giá ngoại tuyến của [AgentRates](https://rates.modelcost-ai.com/) (`agentrates@0.3.0`, `2026-12-28.20`) và các thành phần sử dụng đã ghi nhận để ước tính theo giá API cơ bản tiêu chuẩn. Ghi bộ nhớ đệm dùng giá ngắn hạn. Báo cáo chi phí phân tích theo tháng, ngày, mô hình, công cụ và khoản phí. Phần sử dụng thiếu dữ liệu hoặc chưa rõ kênh tính phí được liệt kê riêng. Dữ liệu tổng hợp không cho biết điều kiện của từng yêu cầu nên không áp dụng giá ngữ cảnh dài, theo khung giờ hoặc tăng tốc. Không cộng thêm số tiền do công cụ trả về hay phí thuê bao. Xem hóa đơn để biết số tiền thực tế.

[tỷ giá trung tâm USD/CNY](https://www1.xinhuanet.com/fortune/20261231/84274289c8bb42bdbfc99fe53ad90667/c.html) · 2026-12-31 · 1 USD = 6.6988 CNY

Con số chính chỉ bao gồm phần sử dụng có dữ liệu giá. Công cụ ước tính cho cả năm lấy đơn giá trung bình của phần đó làm giá trị ban đầu và cho phép bạn chỉnh sửa. Phần chưa có giá có thể khác về tỷ trọng các mô hình hoặc mức sử dụng bộ nhớ đệm.

## ModelCost và VBTI

Khám phá tác vụ hư cấu đã che thông tin nhạy cảm trên trang chủ để thấy sự khác biệt giữa chia sẻ tác vụ nhằm so sánh chi phí và lưu nhật ký riêng tư. Khi bạn mở ví dụ, chuyển danh mục hoặc lưu nhật ký, hệ thống không gửi dữ liệu đi.

[ModelCost Stats](https://github.com/Han-1413141/ModelCost/blob/main/modelcost-stats/i18n/README.vi.md) 0.5.0 dùng `task-features/1.3`. Trong 600 trường, 207 trường có thể dùng bằng chứng sẵn có tại thời điểm gửi yêu cầu. Công cụ độc lập còn xử lý dữ liệu thực thi, chi phí và nghiệm thu. Với mỗi cuộc trò chuyện chính của Codex, sau khi lọc, Token Year chuyển tối đa 8,192 đơn vị mã UTF-16 của yêu cầu đầu tiên nhận diện được trong năm 2026 tới Python qua đường ống cục bộ. Hệ thống chỉ giữ số trường hợp khớp và đủ điều kiện của 12 đặc trưng Boolean, số cuộc trò chuyện, số lần cắt ngắn và thông tin phiên bản. Các đặc trưng có thể trùng nhau và không chứng minh được tác vụ đã thành công. Báo cáo vẫn hoạt động nếu thiếu Python hoặc phân tích thất bại. `--no-text` bỏ qua bước này.

Phần mã theo [giấy phép MIT](../../public/opencost.LICENSE.txt) trong `src/modelcost_stats/` chạy trên máy. Bản dựng trang web không chứa Python và số liệu cá nhân. Để so sánh thực tế, hãy chọn các tác vụ có phạm vi và tiêu chí nghiệm thu tương tự nhau rồi kiểm tra bằng chứng, chi phí và tùy chọn chia sẻ trong ModelCost.

[Quy tắc VBTI](https://github.com/Han-1413141/ModelCost/blob/main/docs/vbti.md) cục bộ dùng các tín hiệu sẵn có về tác tử, lượt tương tác, độ sâu và công cụ. Để làm bài đánh giá đầy đủ, hãy truy cập [VBTI](https://modelcost-ai.com/vbti/test/?lang=vi).

Để gửi phản hồi riêng tư, hãy chọn một ngày và kiểm tra nhật ký trước khi xuất. Nhật ký gồm ngày, múi giờ và các chỉ số tổng hợp về hoạt động Codex. Bạn có thể thêm danh mục tác vụ đã xác minh, tùy chọn này mặc định tắt. Nhật ký không bao gồm cuộc trò chuyện, đường dẫn, tài khoản, ID phiên, số token hay số tiền. Kiểm tra tính hợp lệ của JSON trên máy bằng `journal-prepare` trong [ứng dụng khách ModelCost](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.vi.md#contribute). Chỉ gửi riêng sau khi xác nhận bản xem trước và phạm vi lưu trữ. Giữ kín biên nhận và thông tin xác thực. Quy trình này độc lập với bảng xếp hạng.

## Chia sẻ thẻ hoặc tham gia bảng xếp hạng

Tệp HTML nhúng sẵn tập lệnh và hình ảnh, đồng thời chặn các yêu cầu dữ liệu qua mạng. Bạn có thể tùy chọn chia sẻ.

**Thẻ chia sẻ.** Mở chức năng chia sẻ từ trang bìa hoặc điểm dừng cuối cùng. Chọn đoàn tàu dưới ánh trăng hoặc một trong 14 người bạn đồng hành AI. Nếu có, người bạn mặc định sẽ tương ứng với mô hình dẫn đầu của bạn. Việc chọn nhân vật khác không nói lên điều gì về mức sử dụng. Thẻ hiển thị tổng số token cả năm ở dạng rút gọn, số ngày có hoạt động và mã QR tạo ngay trên máy chỉ dẫn đến trang chủ Token Year. Bạn có thể chọn hiển thị thêm mô hình hoặc họ mô hình nhận diện được, số đêm có hoạt động và bản đồ nhiệt tương đối. Kiểm tra bản xem trước rồi sao chép ảnh để dán vào WeChat hoặc lưu tệp PNG 1200 × 1600. Không có dữ liệu nào được gửi tự động. Ảnh chân dung có điều khoản sử dụng phi thương mại riêng bên dưới.

**Bảng xếp hạng.** Mở bảng từ trang bìa báo cáo. Báo cáo chỉ chuyển các số liệu tổng hợp dự kiến chia sẻ sang cửa sổ mới để bạn xem xét. Nếu trình duyệt chặn cửa sổ bật lên, hãy chọn `token-year-2026.entry.json` trên trang web. Trình duyệt đọc tệp ngay trên máy. Chỉ khi bạn xác nhận, dữ liệu đã chọn mới được gửi đến API.

Theo mặc định, dữ liệu được chọn gồm tổng số token chính xác cả năm, mô hình riêng lẻ đứng đầu và số token tương ứng, số ngày có hoạt động và số phút đã ghi nhận cho các lượt chính của Codex nếu có. Số phút bao gồm thời gian chờ và tính riêng các lượt chạy song song. Chỉ tên mô hình công khai hoặc họ mô hình nhận diện được mới xuất hiện. Bỏ chọn mô hình và hoạt động để chỉ chia sẻ tổng số. Các lần cập nhật sẽ ghi nhớ lựa chọn của bạn. Ngày tháng, cuộc trò chuyện, cụm từ, giá, phân tích tác vụ, đặc trưng ModelCost và tài khoản không xuất hiện trên bảng.

Bảng xếp hạng sắp xếp các mục tự nguyện tham gia theo số token cả năm. Biệt danh công khai và tổng số chính xác có thể khiến người khác nhận ra bạn. Nhà cung cấp dịch vụ lưu trữ xử lý lưu lượng mạng và ứng dụng không lưu địa chỉ IP. Không thể xác minh mỗi người chỉ tham gia một lần hay số liệu có khớp với hóa đơn hay không. Dùng cùng trình duyệt để cập nhật hoặc rút khỏi bảng. Xóa dữ liệu trang web có thể làm mất thông tin xác thực dùng để quản lý mục của bạn. Xem [hướng dẫn về bảng xếp hạng](../../worker/README.md).

## Phát triển

```sh
npm test
npm run dev
npm run build
```

Mở `http://127.0.0.1:4326/`. Khi phát triển cục bộ, các lệnh SQL của Worker chạy bằng SQLite trong bộ nhớ và dữ liệu được đặt lại khi khởi động lại. `npm run demo` tạo một ví dụ hư cấu cố định. Quá trình dựng kiểm tra tính hợp lệ của Cloudflare Build Output và đóng gói trang web công khai cùng Worker mà không triển khai.

Để [tự lưu trữ](../../worker/README.md), đặt `reportHost` trong `public/site.js` thành tên máy chủ của bạn, không kèm thành phần nào khác, rồi cấu hình D1 và không gian tên giới hạn tần suất trong `cloudflare.config.ts`. Tên mặc định là `modelcost-token-year` cho Worker và `modelcost-year-2026` cho D1. Áp dụng lần lượt từ `migrations/0001.sql` đến `0003.sql`, bỏ qua các bản di chuyển đã áp dụng. Dựng xong, hãy phát hành bằng `cf deploy --prebuilt`. Khi đổi tên máy chủ, bạn cũng cần tạo lại báo cáo và thẻ chia sẻ. Các tệp HTML và PNG hiện có vẫn trỏ đến địa chỉ cũ.

## Ghi công và giấy phép

Mã nguồn và các tranh phong cảnh gốc do AI tạo sử dụng [giấy phép MIT](../../LICENSE). Tài nguyên của bên thứ ba vẫn áp dụng điều khoản riêng.

- Các chân dung kinh điển lấy từ [loạt tác phẩm AI của ZipZipPipe](https://www.pixiv.net/artworks/148186519) và [phần tiếp theo](https://www.pixiv.net/artworks/150718881). 上善无形 thiết kế nhân vật cá voi và [甶丶](https://github.com/lmy414/ai-girl-stickers/issues/35) sáng tạo chú thỏ MiMo. Hãy giữ nguyên thông tin ghi công và nguồn. Chỉ sử dụng cho mục đích phi thương mại. Xem [điều khoản về chân dung](../../public/portraits.LICENSE.txt) để biết quyền sử dụng từng tác phẩm, nguồn ảnh nền trong suốt, cách tách nền và chuyển đổi. Giấy phép MIT không áp dụng cho bộ sưu tập này.
- Bảng xếp hạng VBTI và hình minh họa nhân vật do [những người đóng góp cho OpenCost](https://github.com/Han-1413141/ModelCost/tree/6cbcbd219098df8e6e33e016e0a159a131f15448/shared) thực hiện theo [giấy phép MIT](../../public/opencost.LICENSE.txt).
- [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) cung cấp `dist/qrcode.js`, được đưa vào dự án dưới tên `public/qrcode.js` theo [giấy phép MIT](../../public/qrcode.LICENSE.txt).
- [Lobe Icons](https://github.com/lobehub/lobe-icons) được cấp phép theo [MIT](../../public/icons.LICENSE.txt). Các nhãn hiệu thuộc về chủ sở hữu tương ứng.

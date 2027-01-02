---
id: preserve-and-rerun
title: Preserve & Rerun (So sánh)
description: "Chụp lại lần chạy thất bại và chạy lại test chỉ với một cú nhấp bằng Preserve & Rerun, sau đó so sánh hai lần chạy để tìm ra điểm khác biệt."
---

Khi một test thất bại, vòng lặp debug thông thường là: chạy lại test, rồi so sánh hai đống log dài để tìm ra điều gì đã thay đổi. Preserve & Rerun gói gọn tất cả vào một cú nhấp. Tính năng này **chụp lại lần chạy thất bại và chạy lại test trong một thao tác**, sau đó hiển thị cả hai lần chạy cạnh nhau trong chế độ xem **Compare**, căn chỉnh theo từng lệnh - nhờ đó bạn thấy chính xác hai lần chạy bắt đầu khác nhau ở đâu mà không phải đọc lại gì cả.

Đây là cách nhanh nhất để chẩn đoán một flaky test: lệnh có hành vi khác nhau giữa lần pass và lần fail sẽ được làm nổi bật cho bạn, cùng với assertion bị lỗi.

Có sẵn trên mọi adapter - **WebdriverIO**, **[Selenium WebDriver](/docs/devtools/selenium)** (JavaScript và Python), và **[Nightwatch.js](/docs/devtools/nightwatch)**. Bộ lọc chạy lại khác nhau tùy framework (WebdriverIO `--spec` kèm grep, Selenium `--grep` / `--testNamePattern`, Nightwatch `DEVTOOLS_RERUN_LABEL`, pytest node id); dashboard thì giống hệt nhau.

## Demo {#demo}

![Preserve & Rerun Demo](/img/devtools/preserve-rerun.gif)

## Cách hoạt động {#how-it-works}

1. Chạy test như bình thường. Khi một test kết thúc ở trạng thái **failed**, di chuột lên hàng của nó trong sidebar.
2. Một biểu tượng bug-play (🐞▶) xuất hiện cạnh nút chạy lại ▶ thông thường. Biểu tượng này chỉ hiện trên các hàng test/suite thất bại, ở những nơi đã hỗ trợ chạy lại thông thường (ví dụ: scenario Cucumber ở hàng scenario, test Mocha/Jasmine ở hàng test hoặc suite).
3. Nhấp vào đó. DevTools chụp lại snapshot của lần chạy thất bại, sau đó khởi chạy lại chỉ riêng test đó với các network response mà lần chạy thất bại đã ghi lại (xem [Phát lại network đã ghi, hoặc chạy lại trực tiếp](#replay-the-recorded-network-or-rerun-live)).
4. Tab **Compare** mở ra với hai lần chạy được căn chỉnh theo lệnh. Điểm phân kỳ và lỗi assertion (**Expected vs Received**) được chỉ rõ.

## Phát lại network đã ghi, hoặc chạy lại trực tiếp {#replay-the-recorded-network-or-rerun-live}

Preserve & Rerun chạy lại lỗi đúng như khi nó xảy ra: với các network response mà lần chạy thất bại đã ghi lại. Một khi bạn đã chọn **Rerun live** trong Compare, Preserve & Rerun trên test đó cũng sẽ chạy lại trực tiếp, cho đến khi bạn chọn lại **Replay network**. Tab **Compare** sau đó chạy lại test dựa trên cùng baseline đó, bao nhiêu lần tùy ý, theo hai cách:

- **Replay network** chạy lại test với mọi lời gọi `fetch` / `XMLHttpRequest` được trả lời từ bản ghi của baseline thay vì từ server. Một lời gọi được khớp theo method và URL, và theo số lần test đã thực hiện lời gọi đó, nên lời gọi thứ ba tới một endpoint sẽ nhận response đã ghi thứ ba. Việc đếm bắt đầu khi test bắt đầu, nên các request do bước thiết lập session và hook `before` tạo ra sẽ không bị động đến. Trong Firefox, việc tải trang và submit form cũng được phát lại.
- **Rerun live** chạy lại test với server thật.

Compare làm nổi bật nút mà lần chạy gần nhất được khởi chạy từ đó. Hãy chạy cả hai và đọc chúng cùng nhau:

| Rerun live | Replay network | Ý nghĩa |
|---|---|---|
| pass | fail | Dữ liệu server gửi lần đó đã gây ra lỗi, và replay tái hiện lỗi theo yêu cầu |
| fail | pass | Không phải do dữ liệu: hãy xem xét timing, thứ tự hoặc ứng dụng |
| pass | pass | Một race về timing mà dữ liệu đã ghi không tái hiện được |
| fail | fail | Không phải flaky: test hoặc ứng dụng bị hỏng |

Compare tự đọc cặp kết quả cho bạn: khi lần rerun replay gần nhất và lần rerun live gần nhất đều đã hoàn tất, kết luận sẽ xuất hiện dưới **Latest run**, ví dụ "Failed when replayed, passed live: the recorded data caused it." Nếu mới chỉ chạy một trong hai, nó sẽ gợi ý lần rerun nên thử tiếp theo. Chỉ những lần rerun được khởi chạy từ dashboard mới được tính: lần chạy khởi động từ terminal không ghi lại gì, và lần rerun khởi động khi test đó vẫn đang chạy cũng vậy.

Trong một lần rerun có replay, phần network của Compare đánh dấu mỗi request được trả lời từ bản ghi là **replayed**, và phần chi tiết request trong tab Network cho biết nó được phục vụ từ bản ghi của baseline. Request không được đánh dấu là request đã tới server. Nightwatch chỉ đánh dấu chúng khi có tùy chọn `bidi: true`, vì nếu không có tùy chọn này, các hàng network của nó không đến từ WebDriver BiDi.

Replay cần WebDriver BiDi, được Chrome, Edge và Firefox hỗ trợ. Trong Chrome và Edge, việc tải trang, script và hình ảnh luôn tới server: ChromeDriver không thể trả lời một lần tải trang bị giữ lại trong khi một cú click hoặc một lệnh WebDriver khác đang chờ nó. Nếu baseline không ghi lại được gì mà trình duyệt này có thể phục vụ (một trang render phía server trong Chrome, hoặc một session Safari hay Appium), Preserve & Rerun sẽ chạy lại trực tiếp thay thế và **Replay network** sẽ không chạy lại, đồng thời một thông báo trong dashboard sẽ giải thích lý do. Trình duyệt chạy lại không có BiDi sẽ ghi log cảnh báo và để các request của nó tới server.

## Tính năng chính {#key-features}

- **Snapshot + chạy lại chỉ với một cú nhấp** - Lưu giữ lần chạy thất bại và thực thi lại với network đã ghi trong một thao tác duy nhất, không cần thay đổi code hay khởi động lại toàn bộ suite.
- **Căn chỉnh theo từng lệnh** - Hai lần chạy được bố trí cạnh nhau và căn chỉnh theo lệnh, nên các khác biệt hiện ra ngay lập tức.
- **Làm nổi bật điểm lỗi** - Đưa bạn thẳng tới lệnh nơi hai lần chạy bắt đầu khác nhau.
- **Diff assertion** - Hiển thị assertion bị lỗi với Expected và Received cạnh nhau.
- **Khác biệt về network** - Bên dưới các lệnh, Compare liệt kê request của cả hai lần chạy và đánh dấu từng request có thứ tự, status, response body hoặc sự hiện diện khác nhau giữa hai lần; khi bật **Differences only**, nó chỉ liệt kê những request đó. Mỗi request hiển thị lệnh mà nó hoàn tất trước đó, nên một response đến trước một cú click ở lần chạy này và sau cú click đó ở lần chạy kia sẽ được đánh dấu `order`; nhấp vào vị trí của nó để mở lệnh đó. Request được khớp theo method, path và số lần gọi, nên việc thay đổi host, port và query string không bị tính là khác biệt. Mỗi request hiển thị host của nó, và các request tới site khác với site của trang (quảng cáo, analytics, font) được gộp vào **Other sites** với số đếm riêng, vì chúng khác nhau ở mỗi lần chạy.
- **Thứ tự trả lời** - Một `fetch` hoặc XHR được trả lời trước một request khác ở lần chạy này và sau nó ở lần chạy kia sẽ được đánh dấu `answer order`, và ô của mỗi lần chạy hiển thị vị trí của nó trong số các response của lần chạy đó ("answered 1st", "answered 2nd"). Một test thất bại khi cùng các response đến theo thứ tự khác sẽ thể hiện race ở đây: ví dụ, một lời chào được hiển thị trước khi thông tin user mà nó cần được trả về. Request tới site khác và request thất bại sẽ bị loại ra. Một lần replay không có thứ tự đã ghi sẽ trả lời mỗi request đã ghi ngay khi trang yêu cầu, nên các request mà nó trả lời không có dấu lẫn thứ hạng; các request live của nó vẫn được so sánh.
- **Response body đặt cạnh nhau** - Nhấp vào một request để mở response body của cả hai lần chạy cạnh nhau, với các dòng khác nhau được đánh dấu. JSON được thụt lề mỗi field một dòng, và mọi giá trị được giữ nguyên như server đã gửi.
- **Response gây ra lỗi** - Khi lần chạy được lưu giữ thất bại vì một giá trị nhận được, chẳng hạn `Received string: "playa"`, response chứa giá trị đó được đánh dấu `has "playa"` và được liệt kê đầu tiên, kể cả khi bật **Differences only**, và các dòng khớp của nó được viền nổi bật. Một giá trị chỉ được tính khi đứng riêng, nên `100` không được tìm thấy trong `1000`.
- **Cửa sổ pop-out** - Mở phần so sánh trong một cửa sổ riêng, có theme, để có không gian xem rộng hơn.
- **Phân loại flaky test** - Xem lệnh nào khác nhau giữa lần pass và lần fail mà không cần đọc lại log.
- **Replay hoặc chạy lại trực tiếp** - Chạy lại với cùng baseline bằng API response đã ghi hoặc trực tiếp, để phân biệt nguyên nhân do dữ liệu với nguyên nhân do timing hoặc code.

## Hạn chế {#limitations}

- **Replay** chỉ phục vụ các lời gọi mà trang thực hiện bằng `fetch` hoặc `XMLHttpRequest` (và, trong Firefox, các lần tải trang có HTML đã được ghi lại). Bản thân redirect không được phát lại; request mà nó dẫn tới thì có.
- **Thứ tự network và lệch đồng hồ**: vị trí của một request được tính từ đồng hồ của trình duyệt, còn vị trí của mỗi lệnh được tính từ đồng hồ của test runner. Trên một grid từ xa có đồng hồ lệch nhau, một request có thể rơi sai phía của một lệnh và hiển thị khác biệt `order` không thực sự xảy ra.
- **Cucumber**: tính năng chạy lại từng step bị vô hiệu hóa vì bộ lọc `--name` của Cucumber nhắm vào scenario, không phải từng Gherkin step riêng lẻ. Preserve & Rerun ở cấp scenario vẫn hoạt động.

## Ghi lại thứ tự các sự kiện của trang {#recording-the-order-of-page-events}

Một lần rerun có replay trả lời mỗi request bằng body mà nó có trong lần chạy được lưu giữ. Một test chỉ thất bại khi cùng các response đến theo thứ tự khác - một flake do timing - sẽ vẫn pass hoặc fail ngẫu nhiên nếu replay bỏ qua thứ tự đó. `recordOrder: true` ghi lại thứ tự này, và Replay network sau đó sẽ lặp lại nó.

Khi bật tùy chọn này, mỗi trang sẽ đánh số các sự kiện tác động tới nó từ bên ngoài, theo thứ tự trang nhận thấy:

- một `fetch` hoặc `XMLHttpRequest` được trả lời, hoặc thất bại;
- một callback `setTimeout` hoặc `setInterval`, và một animation frame;
- một cú click, nhấn phím, input, change hoặc submit form do trình duyệt dispatch (các event do script của trang tự tạo sẽ bị loại ra).

Mỗi lệnh test cũng được đặt vào thứ tự đó: trước khi lệnh chạy, adapter đọc vị trí hiện tại của trang, tốn một lời gọi tới trang cho mỗi lệnh. Mọi adapter đều ghi lại thứ tự này: WebdriverIO, Selenium (JavaScript) và Nightwatch với `recordOrder: true`, và adapter Python với `record_order` (xem [Selenium](/docs/devtools/selenium)). Thứ tự được lưu cùng với test mà Preserve & Rerun lưu giữ, và các file trace mang nó dưới dạng `trace.order`. Khi tắt tùy chọn này (mặc định), không có gì được ghi lại và không có lời gọi bổ sung nào.

### Phát lại theo thứ tự đã ghi {#replaying-in-the-recorded-order}

Khi lần chạy được lưu giữ đã ghi lại thứ tự, Replay network phát lại cả thứ tự đó lẫn các body. Mỗi response `fetch` hoặc `XMLHttpRequest`, timer và animation frame đều được giữ lại, rồi giải phóng từng cái một theo thứ tự mà trang trong lần chạy được lưu giữ đã nhận thấy, trước lệnh test đứng sau nó trong lần chạy đó. Đồng hồ của trang chỉ tiến tới thời điểm đã ghi của từng sự kiện được giải phóng, và `Math.random` được seed. Khi đó, một lỗi gây ra bởi thứ tự xảy ra của các sự việc, chẳng hạn một response đến trước một response khác hoặc sau một cú click, sẽ thất bại ở mọi lần replay.

Những gì replay không thể theo (một request mà trang không bao giờ thực hiện, một timer mà trang không bao giờ đặt) sẽ bị bỏ qua và ghi log, và chính các assertion của test quyết định kết quả. Chỉ top frame được sắp thứ tự, và một timer bị giữ mà replay chưa giải phóng sau 5 giây kể từ thời điểm đến hạn sẽ tự chạy, nên script đang chờ nó sẽ không bị treo.

### Dấu thứ tự trong Compare {#order-marks-in-compare}

Phần network của Compare đánh dấu một request là `order` khi response của nó đến trước một lệnh ở lần chạy này và sau lệnh đó ở lần chạy kia, và `answer order` khi nó được trả lời trước một request khác ở lần chạy này và sau request đó ở lần chạy kia. Mỗi `fetch` hoặc XHR được trả lời ở cả hai lần chạy hiển thị vị trí của nó trong số các response của lần chạy đó ("answered 1st"), tô đỏ ở nơi nó bị thay đổi vị trí. Với `recordOrder`, dòng dưới kết luận cũng cho biết thứ tự mà trang của lần chạy thất bại đã nhận thấy các response, timer và input, ví dụ "Failed run's page saw: answer /settings › timer › answer /user › click", để một lần replay đã giữ nguyên thứ tự đó, và do đó khớp ở mọi hàng, vẫn nêu tên được thứ tự ấy.

Một lần replay không có thứ tự đã ghi sẽ trả lời mỗi request đã ghi ngay khi trang yêu cầu, nên các request mà nó trả lời không có dấu lẫn thứ hạng; các request live của nó vẫn được so sánh.

### Replay có bám theo bản ghi hay không {#whether-a-replay-followed-the-recording}

Mọi lần replay đều tự đối chiếu với bản ghi, và phần kết luận của Compare dưới **Latest run** bắt đầu bằng kết quả đó. Không có chế độ riêng nào cần chọn.

- "Replay followed the recording: 4 recorded events released in order, the page matched at every check" nghĩa là replay đã đại diện đúng cho lần chạy đã ghi, nên kết quả pass hoặc fail của nó phản ánh baseline.
- "Replay left the recording: ..." nêu ra vị trí đầu tiên mà replay không bám theo, và sau đó không đưa ra kết luận, vì kết quả pass hoặc fail đó không phải của baseline. Những vị trí như vậy bao gồm các request mà replay không thể chặn (không có WebDriver BiDi), một sự kiện đã ghi mà nó không thể giải phóng, một lệnh đã ghi mà test kết thúc trước khi tới, một lời gọi tới URL đã ghi nhưng lại tới server (bản ghi không có response cho nó, hoặc trình duyệt từ chối response đã ghi), hoặc trang trông khác với trang đã ghi.
- Một lần replay không có thứ tự đã ghi sẽ cho biết nó đã phục vụ bao nhiêu response đã ghi.

WebdriverIO, Selenium (JavaScript) và Nightwatch so sánh trang với bản ghi khi lần chạy có ghi lại thứ tự. Adapter Python báo cáo các sự kiện và lời gọi, nhưng không so sánh trang.

### Các request không có trong bản ghi {#requests-the-recording-does-not-have}

Một `fetch` hoặc `XMLHttpRequest` không có trong bản ghi sẽ không bao giờ tới server trong lúc replay. Trang từ chối request có method và path mà lần chạy được lưu giữ chưa từng gọi trước khi nó được gửi đi, giống như một lỗi network, và một lời gọi vượt quá số lần mà bản ghi đã gọi tới một URL sẽ bị làm thất bại tại bước intercept. Một request có URL thay đổi mỗi lần chạy, chẳng hạn query cache-busting hoặc session, vẫn được khớp: khi URL chính xác không khớp, nó nhận lời gọi đã ghi tiếp theo có cùng method và path.

Một lời gọi mà lần chạy đã ghi chưa bao giờ nhận được response, chẳng hạn một long poll vẫn còn mở khi lần chạy kết thúc, sẽ tiếp tục mở trong replay cho đến khi lần chạy kết thúc, lúc đó nó bị làm thất bại để không có lời gọi nào tồn tại lâu hơn lần chạy; replay không tính nó là đã được phục vụ cũng như đã tới server. Một response đã ghi không có nội dung (một beacon 204) được phục vụ từ bản ghi.

Một lần replay đã chặn request vẫn được coi là bám theo bản ghi, và kết luận của Compare bổ sung thông tin về những gì nó đã chặn, ví dụ "1 request the recording does not have was blocked (first: GET http://127.0.0.1:4570/extra)". Việc tải trang, script, stylesheet, font và hình ảnh vẫn tới server, và chỉ top frame được bảo vệ.
---
id: trace-player
title: Trình phát Trace
description: "Mở các artifact của trace mode trong trình phát show-trace hoặc trình phát được lưu trữ tại trace.webdriver.io để phát lại và xem xét, liên kết trực tiếp vào chúng, hoặc tải chúng vào các trace viewer khác."
---

Trình phát `show-trace` mở bất kỳ trace nào được tạo trong [Trace Mode](/docs/devtools/wdio/trace-mode) ngay trong giao diện WebdriverIO DevTools — một chế độ **player** chuyên dụng, chỉ đọc, dùng để phát lại ngoại tuyến, xem xét và so sánh khác biệt bởi AI agent.

Trình phát này cũng chạy dưới dạng một trang web tại [trace.webdriver.io](https://trace.webdriver.io), không cần cài đặt gì; xem [Trình phát được lưu trữ](#hosted-player).

## Demo {#demo}

![Trace Player Demo](/img/devtools/trace-player.gif)

## `show-trace` — trình phát chính chủ {#show-trace--the-first-party-player}

Mở một trace trong giao diện DevTools:

```sh
show-trace trace-<sessionId>.zip          # bin on PATH after install
npx show-trace trace-<sessionId>.zip      # or via npx
pnpm show-trace trace-<sessionId>.zip     # from the devtools monorepo
npx show-trace test-results/              # a folder of per-test zips opens as a list of tests
```

Bin `show-trace` đi kèm với mỗi adapter (`@wdio/devtools-service`, `@wdio/nightwatch-devtools`, `@wdio/selenium-devtools`), vì vậy nó có sẵn trong bất kỳ dự án nào cài đặt một trong số đó, không cần thêm dependency nào. Nó cũng là một bin của chính `@wdio/devtools-backend`, nên một dự án không có adapter JavaScript (ví dụ một dự án Python) có thể chạy `npx -p @wdio/devtools-backend show-trace <trace.zip>`. Nó khởi động cùng giao diện DevTools ở chế độ **player** chuyên dụng và mở giao diện đó trong trình duyệt của bạn:

- **Danh sách action** (bên trái) — các lệnh đã được ghi lại, kèm theo tab **Metadata** bên cạnh. Một lệnh wait là một hàng, với các lệnh mà điều kiện của nó đã phát ra được lồng bên dưới, ở trạng thái thu gọn trừ khi wait đó thất bại hoặc chứa hàng đang được chọn; xem [Waits](/docs/devtools/wdio/trace-mode#waits).
- **Khung trình duyệt** (ở giữa) — trang được tái dựng cho action đang chọn (xem [DOM time-travel](#trace-player-features) bên dưới). Khi trace có filmstrip/video, nút chuyển **Snapshot / Screencast** sẽ chuyển sang video đã ghi.
- **Dải timeline** (phía trên) — một filmstrip gồm các ảnh thu nhỏ tại vị trí thời gian thực của chúng cùng một thanh tua với đầu phát có thể kéo. Nhấp vào một ảnh thu nhỏ hoặc kéo đến bất kỳ đâu để tua.
- **Thanh điều khiển** — phát/tạm dừng, đi từng bước và tốc độ.
- **Các tab dock** (phía dưới) — **Source**, **Log**, **Console**, **Network**, **Errors** (mỗi tab có huy hiệu hiển thị số lượng), cùng các tab chỉ có trong player là **A11y** và **Transcript**. Nhấp vào một hàng **Network** để xem chi tiết request (headers, thời gian, trạng thái).
- **Phím tắt** — `Space` phát/tạm dừng, `←`/`→` đi qua từng action, `Home`/`End` nhảy đến action đầu/cuối, `,`/`.` thay đổi tốc độ, `/` focus vào bộ lọc, `?` hiển thị tất cả phím tắt.

> Chấp nhận các tệp `.zip`, hoặc các thư mục để tìm kiếm chúng; hãy nén trace dạng `ndjson-directory` trước, hoặc mở nó trong một viewer tương thích khác. Các phím tắt tương tự cũng hoạt động trong dashboard trực tiếp (`←`/`→` duyệt danh sách lệnh, `?` hiển thị trợ giúp).

### Mở toàn bộ một lần chạy {#opening-a-whole-run}

Với [`traceGranularity: 'test'`](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity), mỗi test ghi `trace.zip` riêng, vì vậy một lần chạy là một thư mục chứa các tệp đó. Hãy đưa cho `show-trace` thư mục đó, hoặc nhiều tệp zip, và player sẽ liệt kê mọi trace bên cạnh timeline: mỗi test một hàng kèm kết quả của nó, các test thất bại được xếp trước, sau đó theo thứ tự chúng đã chạy. Chọn một hàng sẽ phát trace đó mà không cần tải lại (`↑`/`↓` di chuyển giữa các hàng, `Enter` mở một hàng).

```sh
npx show-trace test-results/                     # every zip under the folder, subfolders included
npx show-trace a/trace.zip b/trace.zip           # several zips
```

- Mỗi tệp zip được đọc một lần khi danh sách được điền dần, và được giữ lại cho đến khi nó được chọn.
- Mọi thứ trong thư mục không phải là `.zip` (ảnh chụp màn hình, video, artifacts manifest) đều bị bỏ qua. Một tệp zip không thể mở vẫn nằm trong danh sách kèm lý do, và các tệp còn lại mở bình thường.
- Tệp zip không ghi lại trạng thái test, nên kết quả được đọc từ chính trace: **failed** khi một action hoặc step trong đó thất bại, **passed** khi nó có chứa action và không action nào thất bại, **unknown** khi nó không chứa action nào. Một assertion không ghi lại hàng nào (API `expect` của Nightwatch, hoặc một `expect` mà spec import từ `@jest/globals` thay vì dùng bản global của jest) có thể khiến một test thất bại trong khi trace của nó vẫn hiển thị là passed.
- Khi mở một tệp zip duy nhất, nó sẽ mở y như trước, không có danh sách.

### Mở một trace do người khác ghi {#opening-a-trace-someone-else-recorded}

Một trace được phát lại không chạy bất kỳ script nào. Trang mà trace đã ghi lại được hiển thị trong một frame sandbox, và các script, inline event handler, `srcdoc` cùng URL `javascript:` của nó đều bị loại bỏ ở mỗi lần cập nhật, trong cả `show-trace` lẫn dashboard trực tiếp, vì vậy có thể mở trace của người khác một cách an toàn. Stylesheet và font của trang được phát lại từ trace khi trace có lưu chúng (`traceResources`, bật theo mặc định); hình ảnh, cùng các stylesheet mà trace không lưu, vẫn được tải từ trang web đang được kiểm thử.

Tuy vậy, mở một trace vẫn là mở bản ghi của lần chạy đó: nó chứa mọi thứ mà lần chạy đã hiển thị hoặc đã nhập (xem [Hạn chế của Trace Mode](/docs/devtools/limitations)).

### Tính năng của Trace player {#trace-player-features}

Không chỉ đi qua từng frame tĩnh, player còn tái dựng và đối chiếu chéo lần chạy:

- **DOM time-travel** — khung trình duyệt phát lại luồng DOM-mutation đã ghi (và trạng thái trường biểu mẫu — `value` của input, `checked` của checkbox, bao gồm cả các trường bị xóa về rỗng) để dựng lại DOM *thực* tại thời điểm của action đang chọn, chứ không chỉ là một ảnh chụp màn hình. Những thời điểm không có frame được ghi lại (assertion, wait tĩnh) vẫn hiển thị trạng thái thật của trang.
- **Stylesheet và font được lưu trữ**: trang được phát lại hiển thị với các stylesheet và font mà lần chạy đã dùng, được phục vụ từ archive thay vì từ trang web đang được kiểm thử, nên nó hiển thị giống hệt ngay cả sau khi trang web thay đổi và với trang web mà bạn không thể truy cập. Hình ảnh vẫn được tải từ trang web. Xem [`traceResources`](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources).
- **Tab A11y + lớp phủ phần tử ("pick locator")** — tab **A11y** hiển thị cây accessibility (role + accessible name) được ghi lại cho lệnh đang chọn. Bật lớp phủ phần tử trên thanh công cụ trình duyệt để khoanh viền mọi phần tử mà test đã tương tác; **di chuột** qua một ô để làm nổi bật hàng tương ứng trong cây A11y, **nhấp** để sao chép một locator bền vững. Locator được viết theo cú pháp của runner đã ghi: `a*=Logout` với WebdriverIO, `//a[contains(., "Logout")]` kèm chú thích `By.xpath()` với Selenium, và CSS thuần với Nightwatch kèm XPath dự phòng. Trên một phiên Appium native, chúng có dạng `android=new UiSelector()…` hoặc `-ios predicate string:…`. Liên kết này là hai chiều — di chuột qua một hàng trong cây sẽ làm nổi bật phần tử tương ứng trong snapshot.
- **Tab Transcript + Copy-for-LLM** — tab **Transcript** hiển thị `transcript.md` của lần chạy (bản tóm tắt dễ đọc cho người/LLM theo thứ tự thực thi). Chỉ với một cú nhấp, **Copy** sẽ gói transcript cùng mọi lỗi của các lệnh thất bại thành ngữ cảnh sẵn sàng để dán cho LLM.
- **Đánh dấu input trên timeline** — mỗi action được đánh dấu trên thanh tua theo loại: action bàn phím là một vạch xanh lá, action con trỏ (có điểm tác động) là một chấm xanh dương, các loại khác là một vạch đơn giản — nhờ đó bạn có thể nắm được nhịp tương tác chỉ trong nháy mắt.
- **Lồng Cucumber** — các lần chạy Cucumber được lồng dưới scenario của chúng trong cây action. Độ sâu khác nhau tùy adapter (Selenium lồng Feature → Scenario → Step, WebdriverIO Scenario → Step, Nightwatch Feature → Scenario); xem [Hỗ trợ đa framework](/docs/devtools/cross-framework).
- **Tua filmstrip dày đặc** — khi bật [`filmstrip`](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip), timeline sẽ chứa các frame dày đặc để tua mượt mà thay vì nhảy mỗi action một frame.
- **Stylesheet và font được lưu trữ**: trang được phát lại hiển thị với các stylesheet và font mà lần chạy đã dùng, được phục vụ từ archive thay vì từ trang web đang được kiểm thử, nên nó hiển thị giống hệt sau khi trang web thay đổi, với trang web mà viewer không thể truy cập, và từ một trang `https` phát lại một trang web `http`. Hình ảnh vẫn được tải từ trang web. Tùy chọn adapter `traceResources` quyết định những gì trace lưu trữ: `'styles'` (mặc định) lưu stylesheet và font, `'none'` không lưu gì.

## Trình phát được lưu trữ {#hosted-player}

[trace.webdriver.io](https://trace.webdriver.io) là cùng một player dưới dạng trang web, để mở trace mà không cần cài đặt gì. Chọn một hoặc nhiều tệp `.zip` bằng nút Open, hoặc thả các tệp zip hay một thư mục chứa chúng vào trang; nhiều tệp zip sẽ mở dưới dạng một lần chạy, được liệt kê theo test, giống như trong `show-trace`. Hộp thoại chọn tệp của trình duyệt chỉ cho chọn tệp hoặc thư mục, không bao giờ cả hai, vì vậy hãy thả thư mục thay vì chọn nó.

- **Không có gì được tải lên.** Archive được phân tích ngay trong tab trình duyệt và không được gửi đi đâu cả, điều này quan trọng vì trace ghi lại mọi thứ lần chạy đã hiển thị hoặc đã nhập.
- **Chỉ đọc.** Không có các điều khiển chạy, giống như trong `show-trace`.
- **Mở trace không đáng tin cậy vẫn an toàn.** Trace của người khác không chạy script nào: trang được phát lại của nó được hiển thị mà không có bất kỳ script nào, trong trình phát được lưu trữ cũng như trong `show-trace` và dashboard trực tiếp.
- **Style lấy từ archive.** Trang được phát lại lấy stylesheet và font từ trace và tải hình ảnh từ trang web đang được kiểm thử, giống như trong `show-trace`. Từ một trang `https`, trình duyệt chặn các hình ảnh `http` và mọi stylesheet mà trace không lưu, vì vậy trace của một trang web `http` được ghi với `traceResources: 'none'` có thể hiển thị không có style trong trình phát được lưu trữ nhưng hiển thị đầy đủ trong `show-trace`.

### Mở trace từ một URL {#opening-a-trace-from-a-url}

Thêm `?trace=<url>` để tải xuống một tệp zip và mở nó, nhờ đó một CI job hoặc một báo cáo lỗi có thể liên kết thẳng đến trace:

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip
```

- URL phải là `https`, hoặc là một đường dẫn trên chính origin của player.
- Host của nó phải gửi header `Access-Control-Allow-Origin` cho phép player (`*` hoặc `https://trace.webdriver.io`). Nếu không có header này, trình duyệt sẽ từ chối tải xuống và player sẽ thông báo điều đó.
- Request không mang theo cookie, thông tin xác thực hay referrer, nên một artifact riêng tư cần một URL tự đóng vai trò thông tin xác thực, chẳng hạn như một liên kết pre-signed. Player đặt tên cho bản tải xuống chỉ theo host và đường dẫn, không bao giờ theo query.
- Một URL có query riêng, chẳng hạn liên kết đã ký, có thể được dán nguyên trạng khi `trace` là tham số cuối cùng: mọi thứ sau `trace=` khi đó được xem là URL, kể cả các tham số `&`. Ở các vị trí khác, hãy percent-encode nó; một URL đã mã hóa kết thúc tại ký tự `&` thô đầu tiên, nên các tham số khác có thể theo sau.
- `trace=` rỗng sẽ bị từ chối, cũng như tệp zip lớn hơn 512 MB (mở một tệp cần bộ nhớ gấp vài lần kích thước của nó) và nội dung không bắt đầu như một tệp zip. Nếu host không gửi gì trong 30 giây, player sẽ bỏ cuộc.

Tệp zip đã tải xuống sau đó được phân tích trong tab giống như một tệp được chọn và không được gửi đi đâu cả.

## Liên kết {#links}

Phần địa chỉ sau `#` chỉ định một vị trí trong trace, trong trình phát được lưu trữ cũng như trong `show-trace`:

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip#action=call@12&tab=network
```

- `action=<callId>` mở trace tại action đó, theo `callId` của nó trong tệp zip (`call@12`, ổn định trong suốt vòng đời của tệp zip).
- `tab=<tab>` mở tab phía dưới tương ứng: `source`, `log`, `console`, `network`, `errors`, `a11y` hoặc `transcript`.

Player cập nhật lại địa chỉ khi bạn chọn action và tab, mà không thêm mục vào lịch sử, nên thanh địa chỉ luôn liên kết đến những gì bạn đang xem; hãy sao chép nó để chia sẻ chế độ xem đó. Một liên kết áp dụng cho trace mà trang đã mở cùng, và áp dụng lại mỗi khi bạn tự chỉnh sửa phần sau `#`. Mở một trace khác theo cách thủ công sẽ xóa liên kết và URL `?trace=`, vì địa chỉ không còn chỉ định những gì đang hiển thị trên màn hình. Action hoặc tab mà trace không có sẽ bị bỏ qua. Khi nhiều trace được mở dưới dạng một lần chạy, liên kết chỉ mang theo tab, vì nó không chỉ định mục nào của lần chạy.

Khi mở một trace, tab phía dưới mà bạn mở gần nhất được giữ nguyên thay vì chuyển sang **Log**; `tab=` của liên kết được ưu tiên hơn. Sau đó, việc chọn một action sẽ hiển thị chi tiết của nó trong **Log**.

## Các trace viewer khác {#other-trace-viewers}

Vì artifact sử dụng một định dạng lưu trữ trace-viewer chuẩn và có tính di động, cùng tệp `.zip` (hoặc thư mục) đó cũng mở được trong các **trace viewer độc lập** tương thích, và — nhờ dùng chung định dạng đó — bên trong **trace viewer nhúng của báo cáo Allure** (Allure ≥ 2.35). Chúng hiển thị:
- Timeline các action kèm thời gian
- Ảnh chụp màn hình theo từng action
- Snapshot phần tử
- Network waterfall
- Các sự kiện console

Để LLM / agent sử dụng, hãy đọc trực tiếp `transcript.md` — đây là bản Markdown cô đọng của các action kèm selector và giá trị.

Pipeline trace (ánh xạ action, serializer snapshot, NDJSON writer, zip / directory writer) được dùng chung giữa các adapter thông qua [`@wdio/devtools-trace`](https://github.com/webdriverio/devtools/tree/main/packages/trace), nên cấu trúc artifact là giống hệt nhau bất kể adapter nào tạo ra nó — xem [Hỗ trợ đa framework](/docs/devtools/cross-framework).
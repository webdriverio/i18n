---
id: dashboard
title: Bảng điều khiển
description: "Theo dõi trực tiếp các lần chạy test trong bảng điều khiển DevTools, chạy lại từng test hoặc suite, và cấu hình cửa sổ bảng điều khiển cùng backend."
---

Chế độ live mở giao diện DevTools trong một cửa sổ trình duyệt bên ngoài và truyền phát lần chạy test của bạn theo thời gian thực. Đây là phiên bản tương tác tương ứng với [Trace Mode](/docs/devtools/wdio/trace-mode), chế độ bỏ qua giao diện và thay vào đó ghi ra một artifact ngoại tuyến có thể mang đi. Chế độ live được bật mặc định (`mode: 'live'`), vì vậy chỉ cần chạy các test WebdriverIO là bảng điều khiển sẽ khởi động.

Khi bạn chạy test, giao diện DevTools tự động mở trong một cửa sổ trình duyệt bên ngoài và các test bắt đầu thực thi ngay lập tức với phần trực quan hóa theo thời gian thực. Sau khi lần chạy đầu tiên hoàn tất, hãy dùng các nút play để chạy lại từng test hoặc suite, và nút stop để dừng các test đang chạy bất cứ lúc nào.

## Những gì bảng điều khiển hiển thị {#what-the-dashboard-shows}

- **Xem trước trình duyệt trực tiếp** — theo dõi trình duyệt đang được test trong khi các lệnh thực thi.
- **Tiến độ test** — các suite và test được cập nhật khi chúng chạy.
- **Thực thi lệnh** — mỗi hành động được truyền vào ngay khi nó xảy ra. Một lệnh chờ xuất hiện ngay khi nó bắt đầu, dưới dạng một hàng với các lệnh mà điều kiện của nó phát ra được lồng bên dưới; xem [Waits](/docs/devtools/wdio/trace-mode#waits). Trong WebdriverIO, một lần tải trang hoặc click (`url`, `navigateTo`, `click`, `elementClick`) cũng xuất hiện ngay khi bắt đầu, nên một trang đầu tiên tải chậm sẽ không khiến danh sách trống. Một hàng vẫn đang chạy sẽ hiển thị "running" thay cho thời lượng cho đến khi kết thúc.
- **Các tab Workbench** — Actions và Metadata, cùng với Source, Log, Console, Network và Errors (mỗi tab có huy hiệu hiển thị số lượng), và Compare sau khi thực hiện [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun).

## Các tính năng của chế độ live {#live-mode-features}

- **[Interactive Test Rerunning & Visualization](/docs/devtools/wdio/interactive-test-rerunning)** — Xem trước trình duyệt theo thời gian thực kèm khả năng chạy lại test
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** — Chụp snapshot một test bị lỗi, chạy lại nó và so sánh hai lần chạy cạnh nhau
- **[Console Logs](/docs/devtools/wdio/console-logs)** — Ghi lại và kiểm tra đầu ra console của trình duyệt
- **[Network Logs](/docs/devtools/wdio/network-logs)** — Giám sát các lệnh gọi API và hoạt động mạng
- **[Metadata](/docs/devtools/wdio/metadata)** — Capabilities của session, môi trường và thời gian cho từng browser session
- **[TestLens](/docs/devtools/wdio/testlens)** — Điều hướng đến mã nguồn với tính năng điều hướng mã thông minh
- **[Multi-Framework Support](/docs/devtools/wdio/multi-framework-support)** — Hoạt động với Mocha, Jasmine và Cucumber
- **[Session Screencast](/docs/devtools/wdio/screencast)** — Tự động quay video các browser session

## Che mật khẩu {#password-masking}

Trang mà một lần chạy phát lại không bao giờ hiển thị những gì đã được nhập vào trường mật khẩu, ở cả chế độ live lẫn trace, trên cả bốn adapter. Collector thay thế giá trị của mọi `<input type="password">` bằng `••••`, một placeholder cố định che giấu độ dài của nó, trước khi giá trị rời khỏi trình duyệt: trong DOM anchor, các bản ghi trạng thái trường và mọi mutation của thuộc tính `value`, từng lần gõ phím một. Một trường được nút bật/tắt hiển thị mật khẩu chuyển thành text input vẫn được che. Một trường trống vẫn trống, và mọi trường khác (text, email, search, textarea, vùng có thể chỉnh sửa) được ghi lại đúng như đã nhập.

Cùng công tắc đó cũng ẩn mật khẩu đã nhập khỏi các hàng, network, console và trace mà không cần liệt kê nó: xem [Ẩn thông tin bí mật](#secret-redaction). Hàng đã nhập nó hiển thị `setValue("#password", "••••")`.

`maskSelectors` che thêm nhiều phần của trang được phát lại: văn bản, giá trị và các thuộc tính `aria-label`, `title`, `alt` và `placeholder` của mọi phần tử khớp với một CSS selector, cùng mọi thứ bên trong nó, dù có phải mật khẩu hay không (số tài khoản, địa chỉ). Tab A11y đặt tên cho phần tử như vậy là `••••`, tên của phần tử tổ tiên hiển thị `••••` tại vị trí của văn bản bị che, và cả tab A11y lẫn danh sách phần tử đều không định vị được chúng theo văn bản. `maskInputs: false` tắt tính năng che mật khẩu và tự động ẩn thông tin; các selector được cung cấp trong `maskSelectors` và các giá trị được liệt kê trong `secrets` vẫn được áp dụng.

| Tùy chọn | Giá trị | Mặc định | Mô tả |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | Che các trường mật khẩu trong trang được phát lại, và ẩn những gì đã nhập vào chúng cũng như giá trị của header và cookie chứa thông tin xác thực khỏi những gì adapter gửi đi và ghi ra. `false` ghi lại chúng đúng như đã nhập (giá trị live của mật khẩu vẫn không xuất hiện trong DOM anchor). |
| `maskSelectors` | `string[]` | `[]` | Các CSS selector mà những phần tử khớp cũng sẽ bị che văn bản và giá trị trong trang được phát lại. |

Adapter Python nhận các tùy chọn tương tự qua `enable(mask_inputs=..., mask_selectors=[...])`, `--devtools-no-mask-inputs` / `--devtools-mask-selector`, các khóa ini `devtools_mask_inputs` / `devtools_mask_selectors`, hoặc `DEVTOOLS_MASK_INPUTS=0` / `DEVTOOLS_MASK_SELECTORS=".a,.b"`.

**Không được bao gồm** bởi tính năng che trang: văn bản mà trang tự hiển thị, trừ khi một mục `maskSelectors` bao phủ nó (dưới một selector, các thuộc tính khác ngoài `value`, `aria-label`, `title`, `alt` và `placeholder`, chẳng hạn `data-*` hoặc `href`, được phát lại nguyên văn); một trường mà trang tạo ra dưới dạng `type="password"` và chuyển thành trường văn bản trước khi collector đọc nó; một chính sách bị thay đổi bởi `configure()` của Selenium sau khi driver đã được tạo, chính sách này sẽ áp dụng từ session tiếp theo; và ứng dụng native, vốn không có DOM. Những gì việc ẩn thông tin bỏ sót được liệt kê bên dưới.

## Ẩn thông tin bí mật {#secret-redaction}

**Mật khẩu và thông tin xác thực được ẩn theo mặc định.** Trước khi một test nhập vào `<input type="password">` (WebdriverIO `setValue` / `addValue`, Selenium `sendKeys`, Nightwatch `setValue` / `setPassword` / `sendKeys` / `updateValue`, Python `send_keys`), adapter đọc kiểu của trường và, nếu là trường mật khẩu, thêm giá trị đã nhập vào tập ẩn thông tin của lần chạy, nên hàng nhập nó đã mang sẵn `••••`, một placeholder cố định che giấu độ dài. Kể từ đó, giá trị này được thay thế trong mọi thứ adapter gửi đi hoặc ghi ra: mọi hàng, kết quả và lỗi (danh sách Actions, tiêu đề step khi được gửi lại, các phần Log và Errors), `transcript.md` và các sự kiện action của trace, các dòng console và stdout được ghi lại, URL, header và body của network, DOM anchor và mọi mutation, các bản ghi phần tử và accessibility, mã nguồn test, cây suite và metadata của lần chạy. Độc lập với việc nhập liệu, giá trị của `Authorization`, `Proxy-Authorization`, `Cookie` và `Set-Cookie` được thay thế trong `headers`, `requestHeaders` và `responseHeaders` của mọi hàng network và do đó trong HAR của trace, giữ nguyên tên header; giá trị của từng cookie trong `cookies` (`document.cookie`) của hàng điều hướng được thay thế, giữ nguyên tên, và `value` của mọi đối tượng cookie mà một lệnh trả về (`getCookies`) cũng vậy. Tất cả điều này tuân theo `maskInputs`: `maskInputs: false` tắt nó cùng với việc che trang.

Việc đọc kiểu trường tốn một lượt khứ hồi tới driver cho mỗi lệnh nhập có giá trị từ 4 ký tự trở lên và chưa được biết, thực hiện trước khi gửi phím. WebdriverIO bắt đầu nó trong `beforeCommand` của `elementSendKeys` mà `setValue` / `addValue` phát ra (đọc thuộc tính `type` của phần tử) mà không giữ hook đó, và chỉ chờ nó trước khi hàng được ghi lại; Selenium chờ `getProperty('type')` trên phần tử trước khi `sendKeys` tới driver; Nightwatch xếp một `perform` vào hàng đợi trước lệnh nhập, chạy một script qua transport WebDriver thô, phân giải selector giống như một thao tác find của WebDriver: kết quả khớp đầu tiên, theo đối số `using` của lời gọi hoặc `locateStrategy` của định nghĩa, nếu không thì theo chiến lược của client (`useXpath()` / `useCss()` như test gọi lần cuối, sau đó là thiết lập `use_xpath`), chỉ CSS hoặc XPath; Python đọc `getElementProperty` trước khi `sendKeysToElement` chạy. Mỗi lần đọc bị giới hạn ở 2 giây. Các frame mà adapter JavaScript gửi trong khi một lần đọc đang diễn ra sẽ bị giữ lại cho đến khi mọi lần đọc đang diễn ra hoàn tất, để không frame nào có thể mang mật khẩu trước khi nó được biết. Một lần đọc giữ frame tối đa 2 giây; các lần đọc chồng lấn giữ chúng cho đến khi lần cuối cùng hoàn tất. Vượt quá 1000 frame bị giữ, các frame tiếp theo sẽ bị loại bỏ thay vì giữ lại. Cơ chế giữ nằm trong tầng capture mà cả ba adapter JavaScript dùng chung, và nó có ý nghĩa ở nơi lần đọc chạy song song với thao tác nhập (WebdriverIO). Selenium chờ lần đọc trước khi `sendKeys` tới driver. Python không có cơ chế giữ: lần đọc của nó chạy đồng bộ trước `sendKeysToElement` thông qua `execute` chưa được patch, và capturer của nó không giữ frame nào. Một lần đọc thất bại hoặc hết thời gian, hoặc một trường mà adapter không thể định vị để đọc (trên Nightwatch, một trường được định vị bằng chiến lược khác CSS hoặc XPath, hoặc không có selector), được coi là trường mật khẩu: giá trị đã nhập sẽ bị ẩn, vì ẩn một giá trị không phải mật khẩu là lỗi an toàn hơn, và lần chạy ghi một cảnh báo không nêu giá trị nào. `setPassword` của Nightwatch được coi là mật khẩu mà không cần đọc. Trong Python, một session có lần đọc bị hết thời gian sẽ không đọc thêm nữa, vì lần đọc bị bỏ dở vẫn còn trên session, và những gì nó nhập sau đó cũng bị ẩn theo cách tương tự. Một trường trả về không có kiểu nào (một phần tử không phải form control) không phải là trường mật khẩu, ngoại trừ trên session mobile-web Appium của WebdriverIO, nơi việc đọc trực tiếp không thể phân biệt câu trả lời đó với một lần đọc thất bại nên sẽ ẩn. Các session ứng dụng native bỏ qua bước này trên mọi adapter; trên session mobile-web Appium, WebdriverIO đọc trực tiếp từ driver thay vì qua `browser`, giống như các probe khác trong hook của nó.

**`secrets` bao phủ mọi giá trị khác**: một API token, tên người dùng, session id, văn bản được nhập vào một trường không phải trường mật khẩu.

```ts
secrets: ['SuperSecretPassword!', { env: 'LOGIN_PASSWORD' }]
```

Một chuỗi chính là bản thân giá trị. `{ env: 'NAME' }` đọc giá trị từ biến môi trường đó khi adapter khởi động, nên một config được commit chỉ nêu tên biến thay vì chứa giá trị. Một giá trị được liệt kê sẽ bị ẩn ngay từ đầu lần chạy, không chỉ sau khi nó được nhập. `DevTools.configure()` của Selenium đọc lại `secrets` và giữ các mật khẩu đã biết, trừ khi nó đặt `maskInputs: false`.

Cả hai loại đều được so khớp theo cùng một cách: một giá trị nằm trong một chuỗi dài hơn sẽ bị thay thế, và các dạng JSON-escaped, URL-encoded, form-encoded và XML-escaped của nó cũng vậy (`SuperSecretPassword!` trong body POST đăng nhập là `SuperSecretPassword%21`, và `token&1234` trong page source của ứng dụng native là `token&amp;1234`), một payload W3C Send Keys được viết mỗi ký tự một phần tử (bị ẩn như văn bản mà nó tạo thành, nên mảng nhận bốn phần tử của placeholder), và một giá trị được nhập với các phím đặc biệt như Shift được nhấn giữa các phần của nó (`sendKeys('Super', Key.SHIFT, 'Secret')`), có hàng bị thay thế toàn bộ. Một tiền tố của giá trị không bao giờ bị thay thế: các lần gõ phím của mật khẩu đã nhập nằm trong trường của chính nó, nơi giá trị đã được page collector che từng lần gõ phím, nên một thuộc tính như `type="password"`, một `id`, tên người dùng hoặc URL bắt đầu giống như vậy vẫn được giữ nguyên. Một giá trị ngắn hơn 4 ký tự sau khi trim không bao giờ bị ẩn, vì việc thay thế nó sẽ viết lại văn bản không liên quan khắp trace; một giá trị được liệt kê như vậy sẽ bị bỏ qua, một biến chưa được đặt cũng vậy, và một cảnh báo cho biết số mục bị bỏ qua, không bao giờ nêu giá trị hay tên biến. Việc ẩn thông tin chạy trong adapter trên bản sao được gửi đi hoặc ghi ra, nên test và driver vẫn thấy giá trị thật; bảng điều khiển live, một file zip trace hoặc `ndjson-directory` và archive của adapter Python (được backend xây dựng từ những gì adapter gửi) đều được bao phủ. Một archive theo từng spec hoặc từng test được ghi trước khi một test sau đó nhập mật khẩu sẽ được viết lại không chứa nó khi các trace của lần chạy được hoàn tất, vì mọi phần đều mang toàn bộ mã nguồn spec. Một frame không có gì cần ẩn sẽ không bị sao chép: quá trình duyệt chỉ cấp phát các container trên đường dẫn tới giá trị mà nó thay đổi.

| Tùy chọn | Giá trị | Mặc định | Mô tả |
|---|---|---|---|
| `secrets` | `Array<string \| { env: string }>` | `[]` | Các giá trị được thay bằng `••••` trong mọi thứ bảng điều khiển và trace nhận được, bổ sung cho những gì `maskInputs` ẩn. |

Adapter Python nhận `enable(secrets=["...", {"env": "LOGIN_PASSWORD"}])`, `--devtools-secret VALUE` và `--devtools-secret-env NAME` (cả hai đều có thể lặp lại), khóa ini `devtools_secret_envs` (tên biến, mỗi dòng một tên) hoặc `DEVTOOLS_SECRET_ENVS=LOGIN_PASSWORD,API_TOKEN`. Một giá trị `--devtools-secret` bị loại khỏi các lệnh Run-all và rerun mà bảng điều khiển lưu giữ, nên một lần rerun được khởi chạy từ bảng điều khiển sẽ không ẩn nó: hãy dùng `--devtools-secret-env`, thứ mà lần rerun kế thừa qua môi trường, khi các lần rerun là quan trọng. Các adapter JavaScript gửi lệnh Run-all và rerun của chúng trong metadata của lần chạy, vốn được ẩn thông tin như mọi frame, nên một secret trên dòng lệnh của chúng sẽ tới Run-all và Rerun dưới dạng `••••`: hãy truyền nó qua biến môi trường thay thế.

**Không được bao gồm:**

- **Pixel.** Screenshot, screencast, filmstrip và video hiển thị những gì trình duyệt đã vẽ.
- **Những gì một lần chạy live đã gửi trước khi mật khẩu được nhập.** Bảng điều khiển đã lưu giữ các frame đó: mã nguồn spec (được gửi khi lệnh đầu tiên của test chạy, nên một mật khẩu được viết dưới dạng literal sẽ hiển thị trong tab Source live), cây suite chứa mã test hoặc tiêu đề step nêu tên nó cho đến khi được gửi lại, và văn bản của chính trang đăng nhập. Một trace được ghi ở cuối và không chứa những thứ này.
- **Đầu vào bàn phím thô không có phần tử đích**: WebdriverIO `browser.keys()`, Selenium `actions().sendKeys()`, Nightwatch `keys()` và Python `ActionChains`, vốn không chỉ định trường nào để đọc. Hãy liệt kê giá trị trong `secrets`.
- **Các giá trị được nhập vào trường không phải trường mật khẩu**, một trường mật khẩu mà trang chuyển thành trường văn bản trước khi test nhập, và, trên Nightwatch, một trường có selector khớp với phần tử khác trước. Hãy liệt kê giá trị trong `secrets`; không giá trị nào bị thay thế như một tiền tố gõ phím, nên các giá trị từng phần được nhập vào một trường mà trang không che vẫn nằm trong các value mutation của nó.
- **Một mật khẩu được viết thành nhiều phần trong mã nguồn test**, chẳng hạn `sendKeys('Super', Key.SHIFT, 'Secret')`: hàng nhập bị ẩn, nhưng mã nguồn giữ từng literal, và không literal nào là giá trị đó. Hãy liệt kê giá trị trong `secrets` và nhập nó từ biến đó, hoặc đọc nó từ môi trường.
- **Một mật khẩu được nhập trên ứng dụng native**, vốn không có kiểu trường để đọc.
- **Một attachment Allure được tạo trước khi một test sau đó nhập mật khẩu.** Trace, screenshot và video của một test được đính kèm khi test đó kết thúc; archive trên đĩa được viết lại ở cuối lần chạy, còn bản sao trong kết quả Allure thì không. Hãy liệt kê giá trị trong `secrets` để nó được ẩn ngay từ đầu.
- **Dữ liệu nhị phân và base64**: một hình ảnh, một font, một body base64 từ 256 ký tự trở lên, và bất kỳ chuỗi nào dưới khóa `screenshot` hoặc dưới khóa `data` cạnh một `mimeType` (một stylesheet được lưu trữ), dù ngắn đến đâu, đều được giữ nguyên trừ khi một trong số đó chính xác là secret, vì một secret ngắn có thể tình cờ xuất hiện trong base64 và việc viết lại nó sẽ làm hỏng file.
- **Các dạng mã hóa khác** của giá trị ngoài những dạng nêu trên, chẳng hạn base64 bên trong một header khác bốn header thông tin xác thực, hoặc HTML entity.
- **Các khóa đối tượng** trong dữ liệu được ghi lại (khóa của một body JSON) và tên file, vốn được giữ nguyên để dữ liệu giữ nguyên cấu trúc.
- **Terminal.** Những gì bản thân test runner in ra thuộc về runner, không phải adapter.

## Cấu hình cửa sổ bảng điều khiển {#configuring-the-dashboard-window}

Các tùy chọn `port`, `hostname` và `devtoolsCapabilities` điều khiển server giao diện DevTools và cửa sổ mà nó mở ra. Xem [Configuration Reference](/docs/devtools/reference) để biết chi tiết. Trong WebdriverIO, launcher khởi động server trước và mở cửa sổ cùng lúc với test đầu tiên, nên các test không phải chờ trình duyệt của cửa sổ khởi động; những gì chúng gửi trước khi cửa sổ kết nối sẽ được hiển thị ngay khi cửa sổ kết nối.

## Chạy backend độc lập {#running-the-backend-on-its-own}

Các adapter khởi động server bảng điều khiển trong cùng tiến trình, nên thông thường bạn không bao giờ phải động đến nó. Nó cũng được phát hành dưới dạng binary độc lập, đây là lựa chọn bạn cần khi bảng điều khiển cần tồn tại lâu hơn một lần chạy - hoặc khi các test không phải JavaScript, như với adapter Python (xem trang [Selenium](/docs/devtools/selenium)).

```bash
npx @wdio/devtools-backend
```

```
Usage: devtools-backend [options]

Options:
  --port <number>     Preferred port; a free one is chosen if it is taken
  --hostname <host>   Host to bind (default: localhost)
  -h, --help          Show this message
```

Cả hai dạng `--port 8080` và `--port=8080` đều được chấp nhận. `--port` là một *ưu tiên*, không phải một cam kết: nếu port đó đã bị chiếm, server sẽ bind một port trống thay vì thất bại. Nó in ra port thực sự đã bind, đây là dòng cần đọc thay vì port bạn đã yêu cầu:

```
devtools-backend listening at http://localhost:3000
```

Adapter Python gắn vào một server đang lắng nghe sẵn khi `DEVTOOLS_PORT` được đặt, thay vì khởi động server thứ hai. Các adapter JavaScript khởi động backend của chúng trong cùng tiến trình; hãy dùng tùy chọn `port` của chúng để chọn port.

Binary thứ hai, `show-trace`, mở một archive trace trong trình phát ngoại tuyến; trình phát này cũng chạy dưới dạng trang web tại [trace.webdriver.io](https://trace.webdriver.io). Xem [Trace Player](/docs/devtools/trace-player).
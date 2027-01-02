---
id: file-download
title: Tải xuống tệp
description: "Cấu hình thư mục tải xuống cho Chrome, Firefox và Edge, chờ quá trình tải xuống hoàn tất và xác minh các tệp đã tải xuống trên nhiều trình duyệt."
---

Khi tự động hóa việc tải xuống tệp trong kiểm thử web, điều quan trọng là phải xử lý chúng một cách nhất quán trên các trình duyệt khác nhau để đảm bảo việc thực thi kiểm thử đáng tin cậy.

Tại đây, chúng tôi cung cấp các phương pháp tốt nhất cho việc tải xuống tệp và minh họa cách cấu hình thư mục tải xuống cho **Google Chrome**, **Mozilla Firefox** và **Microsoft Edge**.

## Đường dẫn tải xuống {#download-paths}

Việc **mã hóa cứng** (hardcoding) đường dẫn tải xuống trong các kịch bản kiểm thử có thể dẫn đến các vấn đề về bảo trì và tính di động. Hãy sử dụng **đường dẫn tương đối** cho các thư mục tải xuống để đảm bảo tính di động và khả năng tương thích trên các môi trường khác nhau.

```javascript
// 👎
// Đường dẫn tải xuống được mã hóa cứng
const downloadPath = '/path/to/downloads';

// 👍
// Đường dẫn tải xuống tương đối
const downloadPath = path.join(__dirname, 'downloads');
```

## Chiến lược chờ {#wait-strategies}

Việc không triển khai các chiến lược chờ phù hợp có thể dẫn đến tình trạng tranh chấp (race condition) hoặc các bài kiểm thử không đáng tin cậy, đặc biệt là đối với việc hoàn tất tải xuống. Hãy triển khai các chiến lược chờ **tường minh** để chờ quá trình tải xuống tệp hoàn tất, đảm bảo sự đồng bộ giữa các bước kiểm thử.

```javascript
// 👎
// Không có chờ tường minh cho việc hoàn tất tải xuống
await browser.pause(5000);

// 👍
// Chờ việc tải xuống tệp hoàn tất
await waitUntil(async ()=> await fs.existsSync(downloadPath), 5000);
```

## Cấu hình thư mục tải xuống {#configuring-download-directories}

Để ghi đè hành vi tải xuống tệp cho **Google Chrome**, **Mozilla Firefox** và **Microsoft Edge**, hãy cung cấp thư mục tải xuống trong capabilities của WebDriverIO:

<Tabs
defaultValue="chrome"
values={[
{label: 'Chrome', value: 'chrome'},
{label: 'Firefox', value: 'firefox'},
{label: 'Microsoft Edge', value: 'edge'},
]
}>

<TabItem value='chrome'>

```javascript reference title="wdio.conf.js"

https://github.com/webdriverio/example-recipes/blob/84dda93011234d0b2a34ee0cfb3cdfa2a06136a5/testDownloadBehavior/wdio.conf.js#L8-L16

```

</TabItem>

<TabItem value='firefox'>

```javascript reference title="wdio.conf.js"

https://github.com/webdriverio/example-recipes/blob/84dda93011234d0b2a34ee0cfb3cdfa2a06136a5/testDownloadBehavior/wdio.conf.js#L20-L32

```

</TabItem>

<TabItem value='edge'>

```javascript reference title="wdio.conf.js"

https://github.com/webdriverio/example-recipes/blob/84dda93011234d0b2a34ee0cfb3cdfa2a06136a5/testDownloadBehavior/wdio.conf.js#L36-L44

```

</TabItem>

</Tabs>

Để xem ví dụ triển khai, hãy tham khảo [WebdriverIO Test Download Behavior Recipe](https://github.com/webdriverio/example-recipes/tree/main/testDownloadBehavior).

## Cấu hình tải xuống cho trình duyệt Chromium {#configuring-chromium-browser-downloads}

Để thay đổi đường dẫn tải xuống cho các trình duyệt __dựa trên Chromium__ (chẳng hạn như Chrome, Edge, Brave, v.v.), hãy sử dụng phương thức `getPuppeteer` của WebDriverIO để truy cập Chrome DevTools.

```javascript
const page = await browser.getPuppeteer();
// Khởi tạo một phiên CDP:
const cdpSession = await page.target().createCDPSession();
// Thiết lập đường dẫn tải xuống:
await cdpSession.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadPath });
```

## Xử lý tải xuống nhiều tệp {#handling-multiple-file-downloads}

Khi xử lý các tình huống liên quan đến việc tải xuống nhiều tệp, điều quan trọng là phải triển khai các chiến lược để quản lý và xác thực từng lượt tải xuống một cách hiệu quả. Hãy cân nhắc các cách tiếp cận sau:

__Xử lý tải xuống tuần tự:__ Tải xuống từng tệp một và xác minh từng lượt tải xuống trước khi bắt đầu lượt tiếp theo để đảm bảo việc thực thi có trật tự và xác thực chính xác.

__Xử lý tải xuống song song:__ Sử dụng các kỹ thuật lập trình bất đồng bộ để bắt đầu tải xuống nhiều tệp cùng lúc, tối ưu hóa thời gian thực thi kiểm thử. Triển khai các cơ chế xác thực mạnh mẽ để xác minh tất cả các lượt tải xuống khi hoàn tất.

## Các lưu ý về khả năng tương thích đa trình duyệt {#cross-browser-compatibility-considerations}

Mặc dù WebDriverIO cung cấp một giao diện thống nhất cho việc tự động hóa trình duyệt, điều quan trọng là phải tính đến sự khác biệt về hành vi và khả năng của các trình duyệt. Hãy cân nhắc kiểm thử chức năng tải xuống tệp của bạn trên các trình duyệt khác nhau để đảm bảo khả năng tương thích và tính nhất quán.

__Cấu hình riêng cho từng trình duyệt:__ Điều chỉnh các thiết lập đường dẫn tải xuống và chiến lược chờ để phù hợp với sự khác biệt về hành vi và tùy chọn của trình duyệt giữa Chrome, Firefox, Edge và các trình duyệt được hỗ trợ khác.

__Khả năng tương thích phiên bản trình duyệt:__ Thường xuyên cập nhật phiên bản WebDriverIO và trình duyệt để tận dụng các tính năng và cải tiến mới nhất, đồng thời đảm bảo khả năng tương thích với bộ kiểm thử hiện có của bạn.
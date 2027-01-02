---
id: record
title: Ghi lại Test
description: "Ghi lại các luồng người dùng bằng Chrome DevTools Recorder và xuất chúng thành các test WebdriverIO."
---

Chrome DevTools có một bảng _Recorder_ cho phép người dùng ghi lại và phát lại các bước tự động trong Chrome. Các bước này có thể được [xuất thành các test WebdriverIO bằng một tiện ích mở rộng](https://chrome.google.com/webstore/detail/webdriverio-chrome-record/pllimkccefnbmghgcikpjkmmcadeddfn?hl=en), giúp việc viết test trở nên rất dễ dàng.

## Chrome DevTools Recorder là gì {#what-is-chrome-devtools-recorder}

[Chrome DevTools Recorder](https://developer.chrome.com/docs/devtools/recorder/) là một công cụ cho phép bạn ghi lại và phát lại các hành động test trực tiếp trong trình duyệt, đồng thời xuất chúng dưới dạng JSON (hoặc xuất chúng thành test e2e), cũng như đo lường hiệu suất test.

Công cụ này rất đơn giản, và vì nó được tích hợp sẵn vào trình duyệt, chúng ta có được sự tiện lợi khi không phải chuyển đổi ngữ cảnh hay làm việc với bất kỳ công cụ bên thứ ba nào.

## Cách ghi lại một Test với Chrome DevTools Recorder {#how-to-record-a-test-with-chrome-devtools-recorder}

Nếu bạn có phiên bản Chrome mới nhất, Recorder sẽ được cài đặt sẵn và có sẵn cho bạn. Chỉ cần mở bất kỳ trang web nào, nhấp chuột phải và chọn _"Inspect"_. Trong DevTools, bạn có thể mở Recorder bằng cách nhấn `CMD/Control` + `Shift` + `p` và nhập _"Show Recorder"_.

![Chrome DevTools Recorder](/img/recorder/recorder.png)

Để bắt đầu ghi lại hành trình người dùng, nhấp vào _"Start new recording"_, đặt tên cho test của bạn rồi sử dụng trình duyệt để ghi lại test:

![Chrome DevTools Recorder](/img/recorder/demo.gif)

Bước tiếp theo, nhấp vào _"Replay"_ để kiểm tra xem bản ghi có thành công và thực hiện đúng những gì bạn muốn hay không. Nếu mọi thứ đều ổn, nhấp vào biểu tượng [export](https://developer.chrome.com/docs/devtools/recorder/reference/#recorder-extension) và chọn _"Export as a WebdriverIO Test Script"_:

Tùy chọn _"Export as a WebdriverIO Test Script"_ chỉ khả dụng nếu bạn cài đặt tiện ích mở rộng [WebdriverIO Chrome Recorder](https://chrome.google.com/webstore/detail/webdriverio-chrome-record/pllimkccefnbmghgcikpjkmmcadeddfn).


![Chrome DevTools Recorder](/img/recorder/export.gif)

Vậy là xong!

## Xuất bản ghi {#export-recording}

Nếu bạn đã xuất luồng dưới dạng test script WebdriverIO, nó sẽ tải xuống script mà bạn có thể sao chép và dán vào bộ test của mình. Ví dụ, bản ghi ở trên trông như sau:

```ts
describe("My WebdriverIO Test", function () {
  it("tests My WebdriverIO Test", function () {
    await browser.setWindowSize(1026, 688)
    await browser.url("https://webdriver.io/")
    await browser.$("#__docusaurus > div.main-wrapper > header > div").click()
    await browser.$("#__docusaurus > nav > div.navbar__inner > div:nth-child(1) > a:nth-child(3)").click()rec
    await browser.$("#__docusaurus > div.main-wrapper.docs-wrapper.docs-doc-page > div > aside > div > nav > ul > li:nth-child(4) > div > a").click()
    await browser.$("#__docusaurus > div.main-wrapper.docs-wrapper.docs-doc-page > div > aside > div > nav > ul > li:nth-child(4) > ul > li:nth-child(2) > a").click()
    await browser.$("#__docusaurus > nav > div.navbar__inner > div.navbar__items.navbar__items--right > div.searchBox_qEbK > button > span.DocSearch-Button-Container > span").click()
    await browser.$("#docsearch-input").setValue("click")
    await browser.$("#docsearch-item-0 > a > div > div.DocSearch-Hit-content-wrapper > span").click()
  });
});
```

Hãy đảm bảo bạn xem lại một số locator và thay thế chúng bằng các [loại selector](/docs/selectors) ổn định hơn nếu cần thiết. Bạn cũng có thể xuất luồng dưới dạng tệp JSON và sử dụng package [`@wdio/chrome-recorder`](https://github.com/webdriverio/chrome-recorder) để chuyển đổi nó thành một test script thực sự.

## Các bước tiếp theo {#next-steps}

Bạn có thể sử dụng luồng này để dễ dàng tạo test cho các ứng dụng của mình. Chrome DevTools Recorder có nhiều tính năng bổ sung khác, ví dụ:

- [Mô phỏng mạng chậm](https://developer.chrome.com/docs/devtools/recorder/#simulate-slow-network) hoặc
- [Đo lường hiệu suất test của bạn](https://developer.chrome.com/docs/devtools/recorder/#measure)

Hãy nhớ xem qua [tài liệu](https://developer.chrome.com/docs/devtools/recorder) của họ.
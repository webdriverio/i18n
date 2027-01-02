---
id: bamboo
title: Bamboo
description: "Chạy các bài kiểm thử WebdriverIO trong Atlassian Bamboo và công bố kết quả JUnit để bạn có thể theo dõi các bài kiểm thử đạt, thất bại và đã được sửa theo từng bản build."
---

WebdriverIO cung cấp khả năng tích hợp chặt chẽ với các hệ thống CI như [Bamboo](https://www.atlassian.com/software/bamboo). Với reporter [JUnit](https://webdriver.io/docs/junit-reporter.html) hoặc [Allure](https://webdriver.io/docs/allure-reporter.html), bạn có thể dễ dàng gỡ lỗi các bài kiểm thử cũng như theo dõi kết quả kiểm thử của mình. Việc tích hợp khá đơn giản.

1. Cài đặt JUnit test reporter: `$ npm install @wdio/junit-reporter --save-dev`)
1. Cập nhật cấu hình của bạn để lưu kết quả JUnit ở nơi Bamboo có thể tìm thấy chúng, (và chỉ định reporter `junit`):

```js
// wdio.conf.js
module.exports = {
    // ...
    reporters: [
        'dot',
        ['junit', {
            outputDir: './testresults/'
        }]
    ],
    // ...
}
```
Lưu ý: *Luôn là một thói quen tốt khi lưu kết quả kiểm thử trong một thư mục riêng thay vì trong thư mục gốc.*

```js
// wdio.conf.js - For tests running in parallel
module.exports = {
    // ...
    reporters: [
        'dot',
        ['junit', {
            outputDir: './testresults/',
            outputFileFormat: function (options) {
                return `results-${options.cid}.xml`;
            }
        }]
    ],
    // ...
}
```

Các báo cáo sẽ tương tự nhau cho tất cả các framework và bạn có thể sử dụng bất kỳ framework nào: Mocha, Jasmine hoặc Cucumber.

Đến thời điểm này, chúng tôi tin rằng bạn đã viết xong các bài kiểm thử, kết quả được tạo ra trong thư mục ```./testresults/```, và Bamboo của bạn đã hoạt động.

## Tích hợp các bài kiểm thử của bạn vào Bamboo {#integrate-your-tests-in-bamboo}

1. Mở dự án Bamboo của bạn
    > Tạo một plan mới, liên kết repository của bạn (đảm bảo rằng nó luôn trỏ đến phiên bản mới nhất của repository) và tạo các stage của bạn

    ![Plan Details](/img/bamboo/plancreation.png "Plan Details")

    Tôi sẽ sử dụng stage và job mặc định. Trong trường hợp của bạn, bạn có thể tạo các stage và job riêng

    ![Default Stage](/img/bamboo/defaultstage.png "Default Stage")
2. Mở job kiểm thử của bạn và tạo các task để chạy bài kiểm thử trong Bamboo
    >**Task 1:** Checkout mã nguồn

    >**Task 2:** Chạy các bài kiểm thử ```npm i && npm run test```. Bạn có thể sử dụng task *Script* và *Shell Interpreter* để chạy các lệnh trên (Thao tác này sẽ tạo kết quả kiểm thử và lưu chúng trong thư mục ```./testresults/```)

    ![Test Run](/img/bamboo/testrun.png "Test Run")

    >**Task: 3** Thêm task *jUnit Parser* để phân tích kết quả kiểm thử đã lưu. Vui lòng chỉ định thư mục kết quả kiểm thử tại đây (bạn cũng có thể sử dụng các mẫu kiểu Ant)

    ![jUnit Parser](/img/bamboo/junitparser.png "jUnit Parser")

    Lưu ý: *Hãy đảm bảo rằng bạn đặt task phân tích kết quả trong phần *Final*, để nó luôn được thực thi ngay cả khi task kiểm thử của bạn thất bại*

    >**Task: 4** (tùy chọn) Để đảm bảo rằng kết quả kiểm thử của bạn không bị lẫn với các tệp cũ, bạn có thể tạo một task để xóa thư mục ```./testresults/``` sau khi Bamboo phân tích thành công. Bạn có thể thêm một shell script như ```rm -f ./testresults/*.xml``` để xóa các kết quả hoặc ```rm -r testresults``` để xóa toàn bộ thư mục

Khi đã hoàn thành *công nghệ tên lửa* ở trên, hãy kích hoạt plan và chạy nó. Kết quả cuối cùng của bạn sẽ như sau:

## Kiểm thử thành công {#successful-test}

![Successful Test](/img/bamboo/successfulltest.png "Successful Test")

## Kiểm thử thất bại {#failed-test}

![Failed Test](/img/bamboo/failedtest.png "Failed Test")

## Thất bại và đã sửa {#failed-and-fixed}

![Failed and Fixed](/img/bamboo/failedandfixed.png "Failed and Fixed")

Tuyệt vời!! Vậy là xong. Bạn đã tích hợp thành công các bài kiểm thử WebdriverIO của mình vào Bamboo.
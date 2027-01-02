---
id: boilerplates
title: Các dự án Boilerplate
description: "Khám phá các dự án boilerplate do cộng đồng phát triển cho WebdriverIO với Mocha, Jasmine, Cucumber, Electron và các thiết lập cho thiết bị di động để khởi tạo bộ kiểm thử của riêng bạn."
---

Theo thời gian, cộng đồng của chúng tôi đã phát triển một số dự án mà bạn có thể dùng làm nguồn cảm hứng để thiết lập bộ kiểm thử của riêng mình.

# Các dự án Boilerplate v9

## [webdriverio/cucumber-boilerplate](https://github.com/webdriverio/cucumber-boilerplate) {#webdriveriocucumber-boilerplate}

Boilerplate của chính chúng tôi dành cho các bộ kiểm thử Cucumber. Chúng tôi đã tạo sẵn hơn 150 step definition cho bạn, vì vậy bạn có thể bắt đầu viết các tệp feature trong dự án của mình ngay lập tức.

- Framework:
    - Cucumber
    - WebdriverIO
- Tính năng:
    - Hơn 150 step được định nghĩa sẵn, bao quát gần như mọi thứ bạn cần
    - Tích hợp chức năng multi-remote của WebdriverIO
    - Ứng dụng demo riêng

## [webdriverio/jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate) {#webdriveriojasmine-boilerplate}
Dự án boilerplate để chạy các bài kiểm thử WebdriverIO với Jasmine, sử dụng các tính năng của Babel và mẫu page objects.

- Framework
    - WebdriverIO
    - Jasmine
- Tính năng
    - Page Object Pattern
    - Tích hợp Sauce Labs

## [webdriverio/electron-boilerplate](https://github.com/webdriverio/electron-boilerplate) {#webdriverioelectron-boilerplate}
Dự án boilerplate để chạy các bài kiểm thử WebdriverIO trên một ứng dụng Electron tối giản.

- Framework
    - WebdriverIO
    - Mocha
- Tính năng
    - Mock Electron API

## [syamphaneendra/webdriverio9-boilerplate](https://github.com/syamphaneendra/webdriverio9-boilerplate) {#syamphaneendrawebdriverio9-boilerplate}

Dự án boilerplate này chứa các bài kiểm thử di động WebdriverIO 9 với Cucumber, TypeScript và Appium cho các nền tảng Android và iOS, tuân theo mẫu Page Object Model. Dự án có tính năng ghi log toàn diện, báo cáo, cử chỉ trên thiết bị di động, điều hướng từ ứng dụng sang web và tích hợp CI/CD.

- Framework:
    - WebdriverIO v9
    - Cucumber v9
    - Appium v2.5
    - TypeScript v5

- Tính năng:
    - Hỗ trợ đa nền tảng
      - Android (UiAutomator2)
      - iOS (XCUITest)
    - Cử chỉ trên thiết bị di động
      - Cuộn (Scroll)
      - Vuốt (Swipe)
      - Nhấn giữ (Long press)
      - Ẩn bàn phím
    - Điều hướng từ ứng dụng sang web
      - Chuyển đổi context
      - Hỗ trợ WebView
      - Tự động hóa trình duyệt (Chrome/Safari)
    - Trạng thái ứng dụng mới
      - Tự động đặt lại ứng dụng giữa các kịch bản
      - Hành vi đặt lại có thể cấu hình (noReset, fullReset)
    - Cấu hình thiết bị
      - Quản lý thiết bị tập trung
      - Dễ dàng chuyển đổi nền tảng
    - Ví dụ về cấu trúc thư mục cho JavaScript / TypeScript. Dưới đây là cho phiên bản JS, phiên bản TS cũng có cấu trúc tương tự.

## [amiya-pattnaik/wdio-testgen-from-gherkin-js](https://github.com/amiya-pattnaik/wdio-testgen-from-gherkin-js) {#amiya-pattnaikwdio-testgen-from-gherkin-js}
## [amiya-pattnaik/wdio-testgen-from-gherkin-ts](https://github.com/amiya-pattnaik/wdio-testgen-from-gherkin-ts) {#amiya-pattnaikwdio-testgen-from-gherkin-ts}
Tự động tạo các lớp Page Object của WebdriverIO và các spec kiểm thử Mocha từ các tệp .feature Gherkin — giảm công sức thủ công, cải thiện tính nhất quán và tăng tốc tự động hóa QA. Dự án này không chỉ tạo ra mã tương thích với webdriver.io mà còn nâng cao mọi chức năng của webdriver.io. Chúng tôi đã tạo hai phiên bản, một cho người dùng JavaScript và một cho người dùng TypeScript. Nhưng cả hai dự án đều hoạt động theo cùng một cách.

***Cách hoạt động***
- Quy trình gồm hai bước tự động hóa:
- Bước 1: Từ Gherkin sang stepMap (Tạo các tệp stepMap.json)
  - Tạo các tệp stepMap.json:
    - Phân tích các tệp .feature được viết theo cú pháp Gherkin.
    - Trích xuất các kịch bản và các step.
    - Tạo ra một tệp .stepMap.json có cấu trúc chứa:
      - action cần thực hiện (ví dụ: click, setText, assertVisible)
      - selectorName để ánh xạ logic
      - selector cho phần tử DOM
      - note cho các giá trị hoặc assertion
- Bước 2: Từ stepMap sang mã (Tạo mã WebdriverIO).
  Sử dụng stepMap.json để tạo:
  - Tạo một lớp cơ sở page.js với các phương thức dùng chung và thiết lập browser.url().
  - Tạo các lớp Page Object Model (POM) tương thích với WebdriverIO cho từng feature bên trong test/pageobjects/.
  - Tạo các spec kiểm thử dựa trên Mocha.
- Ví dụ về cấu trúc thư mục cho JavaScript / TypeScript. Dưới đây là cho phiên bản JS, phiên bản TS cũng có cấu trúc tương tự.
```
project-root/
├── features/                   # Các tệp .feature Gherkin (đầu vào của người dùng / tệp nguồn)
├── stepMaps/                   # Các tệp .stepMap.json được tạo tự động
├── test/
│   ├── pageobjects/            # Các lớp Page Object Model của bài kiểm thử WebdriverIO được tạo tự động
│   └── specs/                  # Các spec kiểm thử Mocha được tạo tự động
├── src/
│   ├── cli.js                  # Logic CLI chính
│   ├── generateStepsMap.js     # Bộ tạo Feature-sang-stepMap
│   ├── generateTestsFromMap.js # Bộ tạo stepMap-sang-page/spec
│   ├── utils.js                # Các phương thức hỗ trợ
│   └── config.js               # Đường dẫn, selector dự phòng, alias
│   └── __tests__/              # Unit test (Vitest)
├── testgen.js                  # Điểm vào CLI
│── wdio.config.js              # Cấu hình WebdriverIO
├── package.json                # Script và các dependency
├── selector-aliases.json       # Tùy chọn do người dùng định nghĩa để ghi đè selector chính
```
---
# Các dự án Boilerplate v8

## [amiya-pattnaik/webdriverIO-with-cucumberBDD](https://github.com/amiya-pattnaik/webdriverIO-with-cucumberBDD) {#amiya-pattnaikwebdriverio-with-cucumberbdd}

- Framework: WDIO-V8 với Cucumber (V8x).
- Tính năng:
    - Page Objects Model sử dụng cách tiếp cận dựa trên class theo phong cách ES6 /ES7 và hỗ trợ TypeScript
    - Ví dụ về tùy chọn đa selector để truy vấn phần tử với nhiều selector cùng lúc
    - Ví dụ về thực thi trên nhiều trình duyệt và trình duyệt headless sử dụng - Chrome và Firefox
    - Tích hợp kiểm thử trên đám mây với BrowserStack, Sauce Labs, TestMu AI (trước đây là LambdaTest)
    - Ví dụ về đọc/ghi dữ liệu từ MS-Excel để dễ dàng quản lý dữ liệu kiểm thử từ các nguồn dữ liệu bên ngoài, kèm ví dụ
    - Hỗ trợ cơ sở dữ liệu cho mọi RDBMS (Oracle, MySql, TeraData, Vertica, v.v.), thực thi mọi truy vấn / lấy tập kết quả, v.v. kèm ví dụ cho kiểm thử E2E
    - Nhiều loại báo cáo (Spec, Xunit/Junit, Allure, JSON) và lưu trữ báo cáo Allure và Xunit/Junit trên WebServer.
    - Ví dụ với ứng dụng demo https://search.yahoo.com/  và http://the-internet.herokuapp.com.
    - Tệp `.config` dành riêng cho BrowserStack, Sauce Labs, TestMu AI (trước đây là LambdaTest) và Appium (để chạy lại trên thiết bị di động). Để thiết lập Appium chỉ với một cú nhấp trên máy cục bộ cho iOS và Android, hãy tham khảo [appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX).

## [amiya-pattnaik/webdriverIO-with-mochaBDD](https://github.com/amiya-pattnaik/webdriverIO-with-mochaBDD) {#amiya-pattnaikwebdriverio-with-mochabdd}

- Framework: WDIO-V8 với Mocha (V10x).
- Tính năng:
    -  Page Objects Model sử dụng cách tiếp cận dựa trên class theo phong cách ES6 /ES7 và hỗ trợ TypeScript
    -  Ví dụ với ứng dụng demo https://search.yahoo.com  và http://the-internet.herokuapp.com
    -  Ví dụ về thực thi trên nhiều trình duyệt và trình duyệt headless sử dụng - Chrome và Firefox
    -  Tích hợp kiểm thử trên đám mây với BrowserStack, Sauce Labs, TestMu AI (trước đây là LambdaTest)
    -  Nhiều loại báo cáo (Spec, Xunit/Junit, Allure, JSON) và lưu trữ báo cáo Allure và Xunit/Junit trên WebServer.
    -  Ví dụ về đọc/ghi dữ liệu từ MS-Excel để dễ dàng quản lý dữ liệu kiểm thử từ các nguồn dữ liệu bên ngoài, kèm ví dụ
    -  Ví dụ về kết nối DB tới mọi RDBMS (Oracle, MySql, TeraData, Vertica, v.v.), thực thi mọi truy vấn / lấy tập kết quả, v.v. kèm ví dụ cho kiểm thử E2E
    -  Tệp `.config` dành riêng cho BrowserStack, Sauce Labs, TestMu AI (trước đây là LambdaTest) và Appium (để chạy lại trên thiết bị di động). Để thiết lập Appium chỉ với một cú nhấp trên máy cục bộ cho iOS và Android, hãy tham khảo [appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX).

## [amiya-pattnaik/webdriverIO-with-jasmineBDD](https://github.com/amiya-pattnaik/webdriverIO-with-jasmineBDD) {#amiya-pattnaikwebdriverio-with-jasminebdd}

- Framework: WDIO-V8 với Jasmine (V4x).
- Tính năng:
    -  Page Objects Model sử dụng cách tiếp cận dựa trên class theo phong cách ES6 /ES7 và hỗ trợ TypeScript
    -  Ví dụ với ứng dụng demo https://search.yahoo.com  và http://the-internet.herokuapp.com
    -  Ví dụ về thực thi trên nhiều trình duyệt và trình duyệt headless sử dụng - Chrome và Firefox
    -  Tích hợp kiểm thử trên đám mây với BrowserStack, Sauce Labs, TestMu AI (trước đây là LambdaTest)
    -  Nhiều loại báo cáo (Spec, Xunit/Junit, Allure, JSON) và lưu trữ báo cáo Allure và Xunit/Junit trên WebServer.
    -  Ví dụ về đọc/ghi dữ liệu từ MS-Excel để dễ dàng quản lý dữ liệu kiểm thử từ các nguồn dữ liệu bên ngoài, kèm ví dụ
    -  Ví dụ về kết nối DB tới mọi RDBMS (Oracle, MySql, TeraData, Vertica, v.v.), thực thi mọi truy vấn / lấy tập kết quả, v.v. kèm ví dụ cho kiểm thử E2E
    -  Tệp `.config` dành riêng cho BrowserStack, Sauce Labs, TestMu AI (trước đây là LambdaTest) và Appium (để chạy lại trên thiết bị di động). Để thiết lập Appium chỉ với một cú nhấp trên máy cục bộ cho iOS và Android, hãy tham khảo [appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX).

## [syamphaneendra/webdriverio-web-mobile-boilerplate](https://github.com/syamphaneendra/webdriverio-web-mobile-boilerplate) {#syamphaneendrawebdriverio-web-mobile-boilerplate}

Dự án boilerplate này chứa các bài kiểm thử WebdriverIO 8 với cucumber và typescript, tuân theo mẫu page objects.

- Framework:
    - WebdriverIO v8
    - Cucumber v8

- Tính năng:
    - Typescript v5
    - Page Object Pattern
    - Prettier
    - Hỗ trợ nhiều trình duyệt
      - Chrome
      - Firefox
      - Edge
      - Safari
      - Standalone
    - Thực thi song song trên nhiều trình duyệt
    - Appium
    - Tích hợp kiểm thử trên đám mây với BrowserStack & Sauce Labs
    - Dịch vụ Docker
    - Dịch vụ chia sẻ dữ liệu
    - Tệp cấu hình riêng cho từng dịch vụ
    - Quản lý dữ liệu kiểm thử & đọc theo loại người dùng
    - Báo cáo
      - Dot
      - Spec
      - Báo cáo html nhiều cucumber kèm ảnh chụp màn hình khi thất bại
    - Gitlab pipelines cho kho lưu trữ Gitlab
    - Github actions cho kho lưu trữ Github
    - Docker compose để thiết lập docker hub
    - Kiểm thử khả năng truy cập sử dụng AXE
    - Kiểm thử trực quan sử dụng Applitools
    - Cơ chế ghi log


## [klassijs/klassi-js (cucumber-template)](https://github.com/klassijs/klassi-example-test-suite.git) {#klassijsklassi-js-cucumber-template}

- Framework
    - WebdriverIO (v8)
    - Cucumber (v8)

- Tính năng
    - Chứa kịch bản kiểm thử mẫu trong cucumber
    - Tích hợp báo cáo html cucumber với video nhúng khi thất bại
    - Tích hợp các dịch vụ TestMu AI (trước đây là LambdaTest) và CircleCI
    - Tích hợp kiểm thử trực quan, khả năng truy cập và API
    - Tích hợp chức năng Email
    - Tích hợp s3 bucket để lưu trữ và truy xuất báo cáo kiểm thử

## [serenity-js/serenity-js-mocha-webdriverio-template/](https://github.com/serenity-js/serenity-js-mocha-webdriverio-template/) {#serenity-jsserenity-js-mocha-webdriverio-template}

Dự án mẫu [Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) giúp bạn bắt đầu kiểm thử chấp nhận các ứng dụng web của mình bằng cách sử dụng phiên bản mới nhất của WebdriverIO, Mocha và Serenity/JS.

- Framework
    - WebdriverIO (v8)
    - Mocha (v10)
    - Serenity/JS (v3)
    - Báo cáo Serenity BDD

- Tính năng
    - [Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
    - Tự động chụp ảnh màn hình khi kiểm thử thất bại, nhúng trong báo cáo
    - Thiết lập tích hợp liên tục (CI) sử dụng [GitHub Actions](https://github.com/serenity-js/serenity-js-mocha-webdriverio-template/blob/main/.github/workflows/main.yml)
    - [Báo cáo Serenity BDD demo](https://serenity-js.github.io/serenity-js-mocha-webdriverio-template/) được xuất bản lên GitHub Pages
    - TypeScript
    - ESLint

## [serenity-js/serenity-js-cucumber-webdriverio-template/](https://github.com/serenity-js/serenity-js-cucumber-webdriverio-template/) {#serenity-jsserenity-js-cucumber-webdriverio-template}

Dự án mẫu [Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) giúp bạn bắt đầu kiểm thử chấp nhận các ứng dụng web của mình bằng cách sử dụng phiên bản mới nhất của WebdriverIO, Cucumber và Serenity/JS.

- Framework
    - WebdriverIO (v8)
    - Cucumber (v9)
    - Serenity/JS (v3)
    - Báo cáo Serenity BDD

- Tính năng
    - [Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
    - Tự động chụp ảnh màn hình khi kiểm thử thất bại, nhúng trong báo cáo
    - Thiết lập tích hợp liên tục (CI) sử dụng [GitHub Actions](https://github.com/serenity-js/serenity-js-cucumber-webdriverio-template/blob/main/.github/workflows/main.yml)
    - [Báo cáo Serenity BDD demo](https://serenity-js.github.io/serenity-js-mocha-webdriverio-template/) được xuất bản lên GitHub Pages
    - TypeScript
    - ESLint

## [Muralijc/wdio-headspin-boilerplate](https://github.com/Muralijc/Wdio-Headspin-boilerplate/) {#muralijcwdio-headspin-boilerplate}
Dự án boilerplate để chạy các bài kiểm thử WebdriverIO trên Headspin Cloud (https://www.headspin.io/) sử dụng các feature Cucumber và mẫu page objects.
- Framework
    - WebdriverIO (v8)
    - Cucumber (v8)

- Tính năng
    - Tích hợp đám mây với [Headspin](https://www.headspin.io/)
    - Hỗ trợ Page Object Model
    - Chứa các kịch bản mẫu được viết theo phong cách BDD khai báo (Declarative)
    - Tích hợp báo cáo html cucumber

# Các dự án Boilerplate v7
---

## [webdriverio/appium-boilerplate](https://github.com/webdriverio/appium-boilerplate/) {#webdriverioappium-boilerplate}

Dự án boilerplate để chạy các bài kiểm thử Appium với WebdriverIO cho:

- Ứng dụng Native iOS/Android
- Ứng dụng Hybrid iOS/Android
- Trình duyệt Android Chrome và iOS Safari

Boilerplate này bao gồm:

- Framework: Mocha
- Tính năng:
    - Cấu hình cho:
        - Ứng dụng iOS và Android
        - Trình duyệt iOS và Android
    - Các helper cho:
        - WebView
        - Cử chỉ (Gestures)
        - Cảnh báo native
        - Pickers
     - Ví dụ kiểm thử cho:
        - WebView
        - Đăng nhập
        - Biểu mẫu
        - Vuốt (Swipe)
        - Trình duyệt

## [serhatbolsu/webdriverio-mocha-uiautomation-boiler](https://github.com/serhatbolsu/webdriverio-mocha-uiautomation-boiler) {#serhatbolsuwebdriverio-mocha-uiautomation-boiler}
Kiểm thử WEB theo ATDD với Mocha, WebdriverIO v6 cùng PageObject

- Framework
  - WebdriverIO (v7)
  - Mocha
- Tính năng
  - Mô hình [Page Object](pageobjects)
  - Tích hợp Sauce Labs với [Sauce Service](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sauce-service/README.md)
  - Báo cáo Allure
  - Tự động chụp ảnh màn hình cho các bài kiểm thử thất bại
  - Ví dụ CircleCI
  - ESLint

## [WarleyGabriel/demo-webdriverio-mocha](https://github.com/WarleyGabriel/demo-webdriverio-mocha) {#warleygabrieldemo-webdriverio-mocha}

Dự án boilerplate để chạy các bài kiểm thử E2E với Mocha.

- Framework:
    - WebdriverIO (v7)
    - Mocha
- Tính năng:
    -   TypeScript
    -   [Expect-webdriverio](https://github.com/webdriverio/expect-webdriverio)
    -   [Kiểm thử hồi quy trực quan](https://github.com/wswebcreation/wdio-image-comparison-service)
    -   Page Object Pattern
    -   [Commit lint](https://github.com/conventional-changelog/commitlint) và [Commitizen](https://github.com/commitizen/cz-cli#making-your-repo-commitizen-friendly)
    -   ESlint
    -   Prettier
    -   Husky
    -   Ví dụ Github Actions
    -   Báo cáo Allure (ảnh chụp màn hình khi thất bại)

## [17thSep/WebdriverIO_Master](https://github.com/17thSep/WebdriverIO_Master) {#17thsepwebdriverio_master}

Dự án boilerplate để chạy các bài kiểm thử **WebdriverIO v7** cho những nội dung sau:

[Script WDIO 7 với TypeScript trong Cucumber Framework](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Cucumber)
[Script WDIO 7 với TypeScript trong Mocha Framework](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Mocha)
[Chạy script WDIO 7 trong Docker](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Docker)
[Network logs](https://github.com/17thSep/MonitorNetworkLogs/)

Dự án boilerplate để:

- Thu thập Network Logs
- Thu thập tất cả các lệnh gọi GET/POST hoặc một REST API cụ thể
- Kiểm tra (assert) các tham số Request
- Kiểm tra (assert) các tham số Response
- Lưu trữ toàn bộ response vào một tệp riêng

## [Arjun-Ar91/Wdio7-appium-cucumber](https://github.com/Arjun-Ar91/Wdio7-appium-cucumber.git) {#arjun-ar91wdio7-appium-cucumber}

Dự án boilerplate để chạy các bài kiểm thử appium cho ứng dụng native và trình duyệt di động sử dụng cucumber v7 và wdio v7 với mẫu page object.

- Framework
    - WebdriverIO v7
    - Cucumber v7
    - Appium

- Tính năng
    - Ứng dụng native Android và iOS
    - Trình duyệt Android Chrome
    - Trình duyệt iOS Safari
    - Page Object Model
    - Chứa các kịch bản kiểm thử mẫu trong cucumber
    - Tích hợp nhiều báo cáo html cucumber

## [praveendvd/webdriverIODockerBoilerplate/](https://github.com/praveendvd/webdriverIODockerBoilerplate) {#praveendvdwebdriveriodockerboilerplate}

Đây là một dự án mẫu giúp bạn thấy cách chạy kiểm thử webdriverio cho các ứng dụng Web sử dụng phiên bản mới nhất của WebdriverIO và framework Cucumber. Dự án này nhằm đóng vai trò như một image cơ sở mà bạn có thể sử dụng để hiểu cách chạy các bài kiểm thử WebdriverIO trong docker

Dự án này bao gồm:

- DockerFile
- Dự án cucumber

Đọc thêm tại: [Medium Blog](https://praveendavidmathew.medium.com/running-webdriverio-in-wsl2-windows-91d3a0dc7746)

## [praveendvd/WebdriverIO_electronAppAutomation_boilerplate/](https://github.com/praveendvd/WebdriverIO_electronAppAutomation_boilerplate) {#praveendvdwebdriverio_electronappautomation_boilerplate}

Đây là một dự án mẫu giúp bạn thấy cách chạy các bài kiểm thử electronJS sử dụng WebdriverIO. Dự án này nhằm đóng vai trò như một image cơ sở mà bạn có thể sử dụng để hiểu cách chạy các bài kiểm thử electronJS với WebdriverIO.

Dự án này bao gồm:

- Ứng dụng electronjs mẫu
- Các script kiểm thử cucumber mẫu

Đọc thêm tại: [Medium Blog](https://praveendavidmathew.medium.com/first-step-into-automation-of-electronjs-applications-ef89b7423ddd)

## [praveendvd/webdriverIO_winappdriver_boilerplate/](https://github.com/praveendvd/webdriverIO_winappdriver_boilerplate) {#praveendvdwebdriverio_winappdriver_boilerplate}

Đây là một dự án mẫu giúp bạn thấy cách tự động hóa ứng dụng windows sử dụng winappdriver và WebdriverIO. Dự án này nhằm đóng vai trò như một image cơ sở mà bạn có thể sử dụng để hiểu cách chạy các bài kiểm thử windappdriver và WebdriverIO.

Đọc thêm tại: [Medium Blog](https://praveendavidmathew.medium.com/winappdriver-first-step-into-windows-app-test-automation-using-webdriverio-and-winappdriver-46320d89570b)

## [praveendvd/appium-chromedriver-multiremote-wdio-boilerplate/](https://github.com/praveendvd/appium-chromedriver-multiremote-wdio-boilerplate) {#praveendvdappium-chromedriver-multiremote-wdio-boilerplate}


Đây là một dự án mẫu giúp bạn thấy cách chạy khả năng multi-remote của webdriverio với phiên bản mới nhất của WebdriverIO và framework Jasmine. Dự án này nhằm đóng vai trò như một image cơ sở mà bạn có thể sử dụng để hiểu cách chạy các bài kiểm thử WebdriverIO trong docker

Dự án này sử dụng:
     - chromedriver
     - jasmine
     - appium

## [webdriverio-roku-appium-boilerplate](https://github.com/AntonKostenko/webdriverIO-roku-appium) {#webdriverio-roku-appium-boilerplate}

Dự án mẫu để chạy các bài kiểm thử appium trên các thiết bị Roku thật sử dụng mocha với mẫu page object.

- Framework
    - WebdriverIO Async v7
    - Appium 3.0
    - Mocha v7
    - Báo cáo Allure

- Tính năng
    - Page Object Model
    - Typescript
    - Chụp ảnh màn hình khi thất bại
    - Ví dụ kiểm thử sử dụng một kênh Roku mẫu

## [krishnapollu/wdio-cucumber-poc](https://github.com/krishnapollu/wdio-cucumber-poc) {#krishnapolluwdio-cucumber-poc}

Dự án PoC cho các bài kiểm thử Cucumber E2E multi-remote cũng như các bài kiểm thử Mocha hướng dữ liệu (Data driven)

- Framework:
    - Cucumber (v8)
    - WebdriverIO (v8)
    - Mocha (v8)

- Tính năng:
    - Kiểm thử E2E dựa trên Cucumber
    - Kiểm thử hướng dữ liệu dựa trên Mocha
    - Kiểm thử chỉ dành cho Web - trên máy cục bộ cũng như các nền tảng đám mây
    - Kiểm thử chỉ dành cho di động - trình giả lập (hoặc thiết bị) cục bộ cũng như trên đám mây từ xa
    - Kiểm thử Web + Di động - multi-remote - trên máy cục bộ cũng như các nền tảng đám mây
    - Tích hợp nhiều loại báo cáo bao gồm Allure
    - Dữ liệu kiểm thử (JSON / XLSX) được xử lý toàn cục để ghi dữ liệu (được tạo trong quá trình chạy) vào tệp sau khi thực thi kiểm thử
    - Github workflow để chạy kiểm thử và tải lên báo cáo allure

## [Rondleysg/wdio-multiremote-appium-chromedriver-boilerplate](https://github.com/Rondleysg/wdio-multiremote-appium-chromedriver-boilerplate) {#rondleysgwdio-multiremote-appium-chromedriver-boilerplate}

Đây là một dự án boilerplate giúp minh họa cách chạy webdriverio multi-remote sử dụng appium và dịch vụ chromedriver với phiên bản mới nhất của WebdriverIO.

- Framework
  - WebdriverIO (v9)
  - Appium (v2)
  - Mocha

- Tính năng
  - Mô hình [Page Object](pageobjects)
  - Typescript
  - Kiểm thử Web + Di động - multi-remote
  - Ứng dụng native Android và iOS
  - Appium
  - Chromedriver
  - ESLint
  - Ví dụ kiểm thử cho chức năng Đăng nhập trên http://the-internet.herokuapp.com và [ứng dụng demo native của WebdriverIO](https://github.com/webdriverio/native-demo-app)
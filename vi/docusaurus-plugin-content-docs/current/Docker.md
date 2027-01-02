---
id: docker
title: Docker
description: "Chạy bộ kiểm thử WebdriverIO của bạn bên trong một Docker container có trình duyệt được cài đặt sẵn để đạt kết quả nhất quán trên mọi máy."
---

Docker là một công nghệ container hóa mạnh mẽ cho phép đóng gói bộ kiểm thử của bạn vào một container hoạt động giống nhau trên mọi hệ thống. Điều này có thể tránh được tình trạng kiểm thử không ổn định (flakiness) do khác biệt về phiên bản trình duyệt hoặc nền tảng. Để chạy các bài kiểm thử trong một container, hãy tạo một `Dockerfile` trong thư mục dự án của bạn, ví dụ:

```Dockerfile
FROM selenium/standalone-chrome:134.0-20250323 # Thay đổi trình duyệt và phiên bản theo nhu cầu của bạn
WORKDIR /app
ADD . /app

RUN npm install

CMD npx wdio
```

Hãy đảm bảo rằng bạn không đưa `node_modules` vào Docker image mà để chúng được cài đặt khi build image. Để làm điều đó, hãy thêm một tệp `.dockerignore` với nội dung sau:

```
node_modules
```

:::info
Ở đây chúng tôi sử dụng một Docker image có cài đặt sẵn Selenium và Google Chrome. Có nhiều image khác nhau với các cấu hình trình duyệt và phiên bản trình duyệt khác nhau. Hãy xem các image do dự án Selenium duy trì [trên Docker Hub](https://hub.docker.com/u/selenium).
:::

Vì chúng ta chỉ có thể chạy Google Chrome ở chế độ headless trong Docker container, chúng ta phải chỉnh sửa `wdio.conf.js` để đảm bảo điều đó:

```js title="wdio.conf.js"
export const config = {
    // ...
    capabilities: [{
        maxInstances: 1,
        browserName: 'chrome',
        'goog:chromeOptions': {
            args: [
                '--no-sandbox',
                '--disable-infobars',
                '--headless',
                '--disable-gpu',
                '--window-size=1440,735'
            ],
        }
    }],
    // ...
}
```

Như đã đề cập trong [Giao thức Tự động hóa](/docs/automationProtocols), bạn có thể chạy WebdriverIO bằng giao thức WebDriver hoặc giao thức WebDriver BiDi. Hãy đảm bảo rằng phiên bản Chrome được cài đặt trên image của bạn khớp với phiên bản [Chromedriver](https://www.npmjs.com/package/chromedriver) mà bạn đã định nghĩa trong `package.json`.

Để build Docker container, bạn có thể chạy:

```sh
docker build -t mytest -f Dockerfile .
```

Sau đó để chạy các bài kiểm thử, hãy thực thi:

```sh
docker run -it mytest
```

Để biết thêm thông tin về cách cấu hình Docker image, hãy xem [tài liệu Docker](https://docs.docker.com/).

## Các image mà WebdriverIO tự tải trình duyệt {#images-where-webdriverio-downloads-the-browser}

Khi image không có trình duyệt, WebdriverIO sẽ tự tải xuống Chrome, Chromium, Firefox và Chromedriver. Chrome, Chromium và Chromedriver được cung cấp dưới dạng tệp zip, và WebdriverIO giải nén chúng bằng lệnh `unzip` trên Linux và macOS (`tar.exe` hoặc PowerShell trên Windows). Các image rút gọn (slim), chẳng hạn như `node:24-slim`, và các image Alpine tối giản không có `unzip`, vì vậy hãy cài đặt nó trong `Dockerfile` của bạn:

```Dockerfile
FROM node:24-slim
RUN apt-get update && apt-get install -y --no-install-recommends unzip && rm -rf /var/lib/apt/lists/*
```

Trên Alpine, hãy sử dụng `RUN apk add --no-cache unzip`. Nếu không có nó, việc tải xuống sẽ thất bại với lỗi `Extraction failed: no zip archiver is available`.
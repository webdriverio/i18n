---
id: githubactions
title: Github Actions
description: "Chạy các bài kiểm thử WebdriverIO của bạn trên GitHub Actions bằng cách thêm một tệp workflow vào kho lưu trữ của bạn."
---

Nếu kho lưu trữ của bạn được lưu trữ trên Github, bạn có thể sử dụng [Github Actions](https://docs.github.com/en/actions) để chạy các bài kiểm thử trên hạ tầng của Github.

1. mỗi khi bạn đẩy (push) các thay đổi
2. mỗi khi tạo pull request
3. vào thời gian đã lên lịch
4. bằng cách kích hoạt thủ công

Trong thư mục gốc của kho lưu trữ, hãy tạo thư mục `.github/workflows`. Thêm một tệp Yaml, ví dụ `.github/workflows/ci.yaml`. Trong tệp đó, bạn sẽ cấu hình cách chạy các bài kiểm thử.

Xem [jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml) để tham khảo cách triển khai, và [các lần chạy kiểm thử mẫu](https://github.com/webdriverio/jasmine-boilerplate/actions?query=workflow%3ACI).

```yaml reference
https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml
```

Tìm hiểu thêm thông tin về cách tạo tệp workflow trong [Tài liệu Github](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/manually-running-a-workflow?tool=cli).

## Firefox trên Windows runner {#firefox-on-windows-runners}

Theo mặc định, Geckodriver tạo mỗi profile Firefox tạm thời trong `%TEMP%`, trên ổ đĩa hệ thống `C:`. Trên một Windows runner do GitHub lưu trữ, nhiều phiên Firefox khởi động cùng lúc sẽ làm đầy hàng đợi đĩa của `C:`. Khi đó, các phiên Firefox đang chạy sẽ ngừng phản hồi trong khoảng 5 đến 20 giây và các bài kiểm thử bị hết thời gian chờ (time out).

Khi WebdriverIO khởi động Geckodriver trên Windows trong GitHub Actions (`RUNNER_TEMP` được thiết lập), nó sẽ tạo các profile Firefox trong `RUNNER_TEMP`, nằm trên ổ `D:` ở các runner do GitHub lưu trữ. Geckodriver vẫn xóa từng profile khi phiên kết thúc. Giá trị `profileRoot` do bạn thiết lập luôn được ưu tiên. Để giữ các profile trong `%TEMP%`:

```ts title="wdio.conf.ts"
import os from 'node:os'

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'firefox',
        'wdio:geckodriverOptions': { profileRoot: os.tmpdir() }
    }]
}
```

Kết quả đo trên `windows-latest` (Windows Server 2025, 2 nhân, 4 bộ xử lý logic), với tối đa 4 phiên Chrome và Firefox chạy cùng lúc, mỗi loại 10 job:

| Vị trí profile | Số lần Firefox bị treo từ 5 giây trở lên | Khởi động phiên (`POST /session`), trung vị / tối đa |
|---|---|---|
| `%TEMP%` trên `C:` | 14, trong 7 trên 10 job | 7.3 s / 36.0 s |
| `RUNNER_TEMP` trên `D:` | 0 | 2.3 s / 13.0 s |

Các hệ thống CI khác không thiết lập `RUNNER_TEMP`, vì vậy các profile vẫn nằm trong `%TEMP%`. Nếu bạn gặp tình trạng treo tương tự ở đó, hãy đặt `profileRoot` thành một thư mục trên ổ đĩa không phải ổ đĩa hệ thống:

| Hệ thống CI | Mặc định trong WebdriverIO | Thư mục tạm của CI |
|---|---|---|
| GitHub Actions, do GitHub lưu trữ | profile trong `RUNNER_TEMP` (`D:`) | `RUNNER_TEMP` |
| GitHub Actions, tự lưu trữ (self-hosted) | profile trong `RUNNER_TEMP` (hãy kiểm tra để đảm bảo nó không nằm trên ổ đĩa hệ thống) | `RUNNER_TEMP` |
| Azure Pipelines | `%TEMP%` (chưa được đo) | `AGENT_TEMPDIRECTORY` |
| Jenkins | `%TEMP%` | `WORKSPACE_TMP` |
| Các hệ thống CI khác | `%TEMP%` | — |
---
id: compare-options
title: Tùy chọn so sánh
description: "Tinh chỉnh cách so sánh ảnh chụp màn hình với các tùy chọn độ nhạy hình ảnh, pixelmatch, che vùng trên thiết bị di động và báo cáo cho visual service."
---

Tùy chọn so sánh là các tùy chọn ảnh hưởng đến cách thực hiện việc so sánh.

:::info LƯU Ý
Tất cả các tùy chọn so sánh đều có thể được sử dụng khi khởi tạo service hoặc cho từng lệnh `checkElement`, `checkScreen` và `checkFullPageScreen` riêng lẻ. Nếu một tùy chọn của phương thức có cùng khóa với một tùy chọn đã được thiết lập khi khởi tạo service, thì tùy chọn so sánh của phương thức sẽ ghi đè giá trị tùy chọn so sánh của service.
:::

## Độ nhạy hình ảnh {#visual-sensitivity}

---

:::info Lịch sử phiên bản của các tùy chọn `ignore*`
Các preset `ignore*` đã thay đổi hành vi một lần, dưới dạng breaking change, khi công cụ so sánh chuyển từ ResembleJS sang Pixelmatch:

| Phiên bản | Công cụ | Ghi chú |
| --- | --- | --- |
| v9 trở xuống | ResembleJS | Ngữ nghĩa `ignore*` ban đầu (dựa trên RGB/độ sáng, thứ tự preset riêng của resemble). |
| v10 trở lên | Pixelmatch | Các preset `ignore*` ánh xạ sang cài đặt threshold/AA của pixelmatch. Giá trị mặc định và hành vi hiện tại được mô tả theo từng tùy chọn bên dưới; các tính năng/bản sửa lỗi mới bổ sung trên nền này được nêu rõ bằng ghi chú "Kể từ" ở tùy chọn liên quan. |
| v11 trở lên | Pixelmatch 8 | Màu sắc được so sánh trong không gian màu OKLab với khoảng cách HyAB (trước đây: YIQ). Thang threshold và các preset `ignore*` không thay đổi, nhưng tỷ lệ phần trăm không khớp có thể khác một chút so với v10. |

:::

**Thứ tự "cái sau thắng":** khi có nhiều hơn một cờ `ignore*` được bật cùng lúc, chỉ một preset thực sự được áp dụng, theo thứ tự sau (cái sau thắng): `ignoreAlpha` → `ignoreAntialiasing` → `ignoreColors` → `ignoreLess` → `ignoreNothing`. Một cảnh báo sẽ được ghi log, nêu tên preset đã thắng.

### `ignoreColors` {#ignorecolors}

<Option type="boolean" default="false" required="no">

-   **Ghi chú:** _Cũng có thể được sử dụng cho `checkElement`, `checkScreen()` và `checkFullPageScreen()`. Nó sẽ ghi đè cài đặt của plugin_
-   **Kể từ:** `v10.1.0`: chỉ so sánh độ sáng, sử dụng trọng số luma của resemble (`0.3/0.59/0.11`).

Chỉ so sánh độ sáng, bỏ qua khác biệt về sắc độ/màu sắc. Preset: threshold nghiêm ngặt (~16/255), không bỏ qua anti-aliasing.

**Sử dụng khi** bản thân màu sắc được dự kiến sẽ thay đổi (ví dụ: UI có thể đổi theme, hình ảnh đổi màu theo từng môi trường) nhưng bạn vẫn muốn phát hiện các thay đổi về bố cục hoặc độ sáng.

</Option>
### `ignoreAlpha` {#ignorealpha}

<Option type="boolean" default="false" required="no">

-   **Ghi chú:** _Cũng có thể được sử dụng cho `checkElement`, `checkScreen()` và `checkFullPageScreen()`. Nó sẽ ghi đè cài đặt của plugin_
-   **Kể từ:** `v10.1.0`: áp dụng quy tắc threshold/AA riêng, độc lập với các cờ `ignore*` khác.

So sánh hình ảnh và bỏ qua khác biệt ở kênh alpha. Preset: threshold nghiêm ngặt (~16/255), không bỏ qua anti-aliasing.

**Sử dụng khi** việc hiển thị độ trong suốt/độ mờ không ổn định (ví dụ: lớp phủ, phần tử bán trong suốt) nhưng màu pixel thực tế bên dưới vẫn quan trọng.

</Option>
### `ignoreAntialiasing` {#ignoreantialiasing}

<Option type="boolean" default="true" required="no">

-   **Ghi chú:** _Cũng có thể được sử dụng cho `checkElement`, `checkScreen()` và `checkFullPageScreen()`. Nó sẽ ghi đè cài đặt của plugin_
-   **Kể từ:** `v10`: giá trị mặc định đổi thành `true` (là `false` ở v9 trở xuống).

Bỏ qua các pixel anti-aliasing trong quá trình so sánh (threshold nới lỏng ~32/255). Đây là preset duy nhất bỏ qua anti-aliasing và được bật theo mặc định để nhiễu do hiển thị sub-pixel không làm so sánh thất bại ngay từ đầu. Đặt thành `false` để so sánh nghiêm ngặt, khi các pixel anti-aliasing cần được tính là không khớp.

**Sử dụng để** giải quyết nguyên nhân phổ biến nhất gây ra sự thiếu ổn định trong kiểm thử hình ảnh: các cạnh của văn bản và hình dạng được hiển thị với anti-aliasing hơi khác nhau giữa các máy/trình duyệt dù thực tế không có gì thay đổi.

</Option>
### `ignoreLess` {#ignoreless}

<Option type="boolean" default="false" required="no">

-   **Ghi chú:** _Cũng có thể được sử dụng cho `checkElement`, `checkScreen()` và `checkFullPageScreen()`. Nó sẽ ghi đè cài đặt của plugin_
-   **Kể từ:** `v10.1.0`: áp dụng quy tắc threshold/AA riêng, độc lập với các cờ `ignore*` khác.

So sánh hình ảnh với dung sai RGB nới lỏng (~16/255 mỗi kênh trong không gian YIQ). Preset: threshold nghiêm ngặt, không bỏ qua anti-aliasing.

**Sử dụng khi** bạn muốn có một chút khoảng dung sai cho nhiễu hiển thị nhỏ (artifact nén kiểu JPEG, làm tròn màu nhẹ) mà không bỏ qua anti-aliasing.

</Option>
### `ignoreNothing` {#ignorenothing}

<Option type="boolean" default="false" required="no">

-   **Ghi chú:** _Cũng có thể được sử dụng cho `checkElement`, `checkScreen()` và `checkFullPageScreen()`. Nó sẽ ghi đè cài đặt của plugin_
-   **Kể từ:** `v10.1.0`: áp dụng quy tắc threshold/AA riêng, độc lập với các cờ `ignore*` khác.

Sử dụng dung sai bằng không: mọi khác biệt pixel đều được tính là không khớp, bao gồm cả anti-aliasing.

**Sử dụng khi** bạn cần bằng chứng hoàn hảo đến từng pixel rằng không có gì thay đổi, ví dụ: xác minh một bản sửa lỗi không gây ra bất kỳ hồi quy nào, dù nhỏ đến đâu.

</Option>
### `scaleImagesToSameSize` {#scaleimagestosamesize}

<Option type="boolean" default="false" required="no">

-   **Ghi chú:** _Cũng có thể được sử dụng cho `checkElement`, `checkScreen()` và `checkFullPageScreen()`. Nó sẽ ghi đè cài đặt của plugin_

Thu phóng 2 hình ảnh về cùng kích thước trước khi thực hiện so sánh. Rất khuyến khích bật `ignoreAntialiasing` và `ignoreAlpha`

</Option>
## Điều khiển pixelmatch trực tiếp {#direct-pixelmatch-control}

---

:::info Được thêm vào từ v10.1.0
`compareOptions.pixelmatch` không có tương đương trong v9 (ResembleJS). Đây là một cách hoàn toàn mới để điều khiển trực tiếp công cụ so sánh, thay vì sử dụng preset `ignore*`.
:::

### `compareOptions.pixelmatch` {#compareoptionspixelmatch}

<Option type="object" default="undefined" required="no">

-   **Ghi chú:** _Cũng có thể được sử dụng cho `checkElement`, `checkScreen()` và `checkFullPageScreen()`. Nó sẽ ghi đè cài đặt của plugin cho phương thức cụ thể được sử dụng đó_
-   **Được thêm vào từ:** `v10.1.0`

Truyền cài đặt trực tiếp cho [pixelmatch](https://github.com/mapbox/pixelmatch) thay vì sử dụng preset `ignore*`. **Sử dụng khi năm preset `ignore*` quá thô:** bạn cần một giá trị threshold cụ thể mà các preset không cung cấp, hoặc một ảnh diff thực sự dễ đọc trong báo cáo/đầu ra CI thay vì phần tô sáng màu magenta mặc định.

:::warning Loại trừ lẫn nhau trong cùng một đối tượng tùy chọn
Việc đặt bất kỳ khóa `ignore*` nào cùng với `pixelmatch` trong **cùng** một đối tượng tùy chọn sẽ ném ra `CompareOptionsConflictError`, ngay cả khi giá trị `ignore*` là `false` (xem ví dụ không hợp lệ bên dưới). Hãy chọn một chế độ cho mỗi đối tượng: preset `ignore*` hoặc `pixelmatch`, không bao giờ dùng cả hai.

Điều này chỉ áp dụng trong phạm vi một đối tượng. Cấu hình service và tùy chọn của một lệnh gọi phương thức là các đối tượng riêng biệt, vì vậy một lệnh gọi `check*` **được phép** sử dụng chế độ khác với cấu hình service, ví dụ service sử dụng preset `ignore*` nhưng một lệnh gọi lại truyền `pixelmatch` (hoặc ngược lại). Trường hợp này không có lỗi, chỉ có một cảnh báo được ghi log về việc chuyển đổi chế độ so sánh.
:::

| Trường | Kiểu | Mặc định | Mục đích |
| --- | --- | --- | --- |
| `threshold` | `number` | `0.1` | Độ nhạy từ 0 (mọi khác biệt pixel đều thất bại) đến 1 (hầu như không có gì thất bại). Sử dụng để thiết lập một giá trị độ nhạy chính xác thay vì chọn preset `ignore*` gần nhất. |
| `includeAA` | `boolean` | `false` | `true` tính các pixel cạnh anti-aliasing là không khớp; `false` bỏ qua chúng. Tắt tùy chọn này nếu khác biệt khi hiển thị cạnh phông chữ/hình dạng gây ra lỗi không ổn định. |
| `diffColor` | `[number, number, number]` | `[255, 0, 255]` (magenta) | Màu RGB cho các pixel không khớp trong ảnh diff. Thay đổi nếu màu magenta hòa lẫn vào UI của bạn (ví dụ: theme hồng/tím) và khó nhận ra các điểm không khớp. |
| `aaColor` | `[number, number, number]` | `[255, 0, 255]` (magenta) | Màu RGB cho các pixel anti-aliasing, được tách biệt trực quan với các điểm không khớp thực sự để bạn có thể phân biệt "nhiễu hiển thị" với "lỗi thực sự" chỉ trong nháy mắt. |
| `diffColorAlt` | `[number, number, number]` | `[255, 0, 255]` (magenta) | Màu RGB cho các pixel được thêm vào hoặc bị xóa (không chỉ đổi màu), hữu ích để phân biệt dịch chuyển bố cục với thay đổi màu sắc. |
| `alpha` | `number` | `0.1` | Độ mờ của lớp phủ diff trên ảnh chụp màn hình thực tế. Tăng lên để diff nổi bật hơn trong báo cáo; giảm xuống để vẫn nhìn rõ UI bên dưới. Không liên quan đến preset `ignoreAlpha`. |
| `diffMask` | `boolean` | `false` | Đặt `true` để chỉ xuất diff thô (nền trong suốt) thay vì diff được vẽ đè lên ảnh chụp màn hình, hữu ích khi xây dựng trình xem/báo cáo diff tùy chỉnh của riêng bạn. |
| `checkerboard` | `boolean` | `true` | Kiểm soát cách hiển thị các pixel bán trong suốt trong diff. Tắt nếu họa tiết bàn cờ dễ bị nhầm với nội dung thực trong ảnh chụp màn hình của bạn. |

**Cấu hình service:**

```js
// wdio.conf.js
export const config = {
    // ...
    services: [
        ['visual', {
            compareOptions: {
                pixelmatch: {
                    threshold: 0.063,
                    includeAA: true,
                },
            },
        }],
    ],
}
```

**Ghi đè ở phương thức khi service sử dụng preset `ignore*`:**

```js
await browser.checkScreen('homepage', {
    pixelmatch: { threshold: 0.05 },
})
```

**Ghi đè ở phương thức khi service sử dụng `pixelmatch`:**

```js
await browser.checkScreen('homepage', {
    ignoreLess: true,
})
```

**Không hợp lệ: ném ra `CompareOptionsConflictError`**

```js
compareOptions: {
    ignoreLess: false,
    pixelmatch: { threshold: 0.063 },
}
```

Xem [tài liệu pixelmatch](https://github.com/mapbox/pixelmatch) để biết đầy đủ ngữ nghĩa của các tùy chọn.

</Option>
## Che vùng trên thiết bị di động {#mobile-block-outs}

---

### `blockOutStatusBar` {#blockoutstatusbar}

<Option type="boolean" default="true" required="no">

-   **Ghi chú:** _Cũng có thể được sử dụng cho `checkElement`, `checkScreen()` và `checkFullPageScreen()`. Nó sẽ ghi đè cài đặt của plugin. Tùy chọn này **chỉ dành cho Mobile**_

Tự động che thanh trạng thái và thanh địa chỉ trong quá trình so sánh. Điều này ngăn lỗi do thời gian, wifi hoặc trạng thái pin.

</Option>
### `blockOutToolBar` {#blockouttoolbar}

<Option type="boolean" default="true" required="no">

-   **Ghi chú:** _Cũng có thể được sử dụng cho `checkElement`, `checkScreen()` và `checkFullPageScreen()`. Nó sẽ ghi đè cài đặt của plugin. Tùy chọn này **chỉ dành cho Mobile**_

Tự động che thanh công cụ.

</Option>
### `blockOutSideBar` {#blockoutsidebar}

<Option type="boolean" default="true" required="no">

-   **Ghi chú:** _Chỉ có thể được sử dụng cho `checkScreen()`. Nó sẽ ghi đè cài đặt của plugin. Tùy chọn này **chỉ dành cho iPad**_

Tự động che thanh bên trên iPad ở chế độ ngang trong quá trình so sánh. Điều này ngăn lỗi do thành phần native tab/private/bookmark.

</Option>
## Kết quả & báo cáo {#results--reporting}

---

### `rawMisMatchPercentage` {#rawmismatchpercentage}

<Option type="boolean" default="false" required="no">

-   **Ghi chú:** _Cũng có thể được sử dụng cho `checkElement`, `checkScreen()` và `checkFullPageScreen()`. Nó sẽ ghi đè cài đặt của plugin_

Nếu là true, tỷ lệ phần trăm trả về sẽ có dạng `0.12345678`, mặc định là `0.12`

</Option>
### `returnAllCompareData` {#returnallcomparedata}

<Option type="boolean" default="false" required="no">

-   **Ghi chú:** _Cũng có thể được sử dụng cho `checkElement`, `checkScreen()` và `checkFullPageScreen()`. Nó sẽ ghi đè cài đặt của plugin_

Tùy chọn này sẽ trả về toàn bộ dữ liệu so sánh, không chỉ tỷ lệ phần trăm không khớp

</Option>
### `saveAboveTolerance` {#saveabovetolerance}

<Option type="number" default="0" required="no">

-   **Ghi chú:** _Cũng có thể được sử dụng cho `checkElement`, `checkScreen()` và `checkFullPageScreen()`. Nó sẽ ghi đè cài đặt của plugin_

Giá trị cho phép của `misMatchPercentage` để ngăn việc lưu các hình ảnh có khác biệt

</Option>
### `diffPixelBoundingBoxProximity` {#diffpixelboundingboxproximity}

<Option type="number" default="5" required="no">

-   **Ghi chú:** _Cũng có thể được sử dụng cho `checkElement`, `checkScreen()` và `checkFullPageScreen()`. Chỉ có tác dụng khi [`createJsonReportFiles`](/docs/visual-testing/service-options#createjsonreportfiles) được bật._

Khoảng cách pixel được dùng để nhóm các pixel khác biệt lại với nhau trong báo cáo JSON. Giá trị cao hơn sẽ nhóm nhiều pixel hơn vào ít bounding box hơn; giá trị thấp hơn tạo ra các box chính xác hơn nhưng với số lượng nhiều hơn.

</Option>
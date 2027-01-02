---
id: methods
title: Phương thức
---

Các phương thức sau được thêm vào đối tượng toàn cục WebdriverIO [`browser`](/docs/api/browser).

## Phương thức Lưu {#save-methods}

:::info MẸO
Chỉ sử dụng các Phương thức Lưu khi bạn **không** muốn so sánh màn hình, mà chỉ muốn có ảnh chụp của một phần tử/màn hình.
:::

### `saveElement` {#saveelement}

Lưu hình ảnh của một phần tử.

#### Cách sử dụng {#usage}

```ts
await browser.saveElement(
    // element
    await $('#element-selector'),
    // tag
    'your-reference',
    // saveElementOptions
    {
        // ...
    }
);
```

#### Hỗ trợ {#support}

- Trình duyệt Desktop
- Trình duyệt Di động
- Ứng dụng Hybrid Di động
- Ứng dụng Native Di động

#### Tham số {#parameters}

-   **`element`:**
    -   **Bắt buộc:** Có
    -   **Kiểu:** WebdriverIO Element
-   **`tag`:**
    -   **Bắt buộc:** Có
    -   **Kiểu:** string
-   **`saveElementOptions`:**
    -   **Bắt buộc:** Không
    -   **Kiểu:** đối tượng chứa các tùy chọn, xem [Save Options](./method-options#save-options)

#### Đầu ra: {#output}

Xem trang [Test Output](./test-output#savescreenelementfullpagescreen).

### `saveScreen` {#savescreen}

Lưu hình ảnh của viewport.

#### Cách sử dụng {#usage-1}

```ts
await browser.saveScreen(
    // tag
    'your-reference',
    // saveScreenOptions
    {
        // ...
    }
);
```

#### Hỗ trợ {#support-1}

- Trình duyệt Desktop
- Trình duyệt Di động
- Ứng dụng Hybrid Di động
- Ứng dụng Native Di động

#### Tham số {#parameters-1}
-   **`tag`:**
    -   **Bắt buộc:** Có
    -   **Kiểu:** string
-   **`saveScreenOptions`:**
    -   **Bắt buộc:** Không
    -   **Kiểu:** đối tượng chứa các tùy chọn, xem [Save Options](./method-options#save-options)

#### Đầu ra: {#output-1}

Xem trang [Test Output](./test-output#savescreenelementfullpagescreen).

### `saveFullPageScreen` {#savefullpagescreen}

#### Cách sử dụng {#usage-2}

Lưu hình ảnh của toàn bộ màn hình.

```ts
await browser.saveFullPageScreen(
    // tag
    'your-reference',
    // saveFullPageScreenOptions
    {
        // ...
    }
);
```

#### Hỗ trợ {#support-2}

- Trình duyệt Desktop
- Trình duyệt Di động

#### Tham số {#parameters-2}
-   **`tag`:**
    -   **Bắt buộc:** Có
    -   **Kiểu:** string
-   **`saveFullPageScreenOptions`:**
    -   **Bắt buộc:** Không
    -   **Kiểu:** đối tượng chứa các tùy chọn, xem [Save Options](./method-options#save-options)

#### Đầu ra: {#output-2}

Xem trang [Test Output](./test-output#savescreenelementfullpagescreen).

### `saveTabbablePage` {#savetabbablepage}

Lưu hình ảnh của toàn bộ màn hình với các đường và điểm tabbable.

#### Cách sử dụng {#usage-3}

```ts
await browser.saveTabbablePage(
    // tag
    'your-reference',
    // saveTabbableOptions
    {
        // ...
    }
);
```

#### Hỗ trợ {#support-3}

- Trình duyệt Desktop

#### Tham số {#parameters-3}
-   **`tag`:**
    -   **Bắt buộc:** Có
    -   **Kiểu:** string
-   **`saveTabbableOptions`:**
    -   **Bắt buộc:** Không
    -   **Kiểu:** đối tượng chứa các tùy chọn, xem [Save Options](./method-options#save-options)

#### Đầu ra: {#output-3}

Xem trang [Test Output](./test-output#savescreenelementfullpagescreen).

## Phương thức Kiểm tra {#check-methods}

:::info MẸO
Khi các phương thức `check` được sử dụng lần đầu tiên, bạn sẽ thấy cảnh báo dưới đây trong logs. Điều này có nghĩa là bạn không cần kết hợp phương thức `save` và `check` nếu bạn muốn tạo baseline của mình.

```shell
#####################################################################################
 Baseline image not found, save the actual image manually to the baseline.
 The image can be found here:
 /Users/wswebcreation/project/.tmp/actual/desktop_chrome/examplePage-chrome-latest-1366x768.png
 If you want the module to auto save a non existing image to the baseline you
 can provide 'autoSaveBaseline: true' to the options.
#####################################################################################
```

:::

### `checkElement` {#checkelement}

So sánh hình ảnh của một phần tử với hình ảnh baseline.

#### Cách sử dụng {#usage-4}

```ts
await browser.checkElement(
    // element
    '#element-selector',
    // tag
    'your-reference',
    // checkElementOptions
    {
        // ...
    }
);
```

#### Hỗ trợ {#support-4}

- Trình duyệt Desktop
- Trình duyệt Di động
- Ứng dụng Hybrid Di động
- Ứng dụng Native Di động

#### Tham số {#parameters-4}
-   **`element`:**
    -   **Bắt buộc:** Có
    -   **Kiểu:** WebdriverIO Element
-   **`tag`:**
    -   **Bắt buộc:** Có
    -   **Kiểu:** string
-   **`checkElementOptions`:**
    -   **Bắt buộc:** Không
    -   **Kiểu:** đối tượng chứa các tùy chọn, xem [Compare/Check Options](./method-options#compare-check-options)

#### Đầu ra: {#output-4}

Xem trang [Test Output](./test-output#checkscreenelementfullpagescreen).

### `checkScreen` {#checkscreen}

So sánh hình ảnh của viewport với hình ảnh baseline.

#### Cách sử dụng {#usage-5}

```ts
await browser.checkScreen(
    // tag
    'your-reference',
    // checkScreenOptions
    {
        // ...
    }
);
```

#### Hỗ trợ {#support-5}

- Trình duyệt Desktop
- Trình duyệt Di động
- Ứng dụng Hybrid Di động
- Ứng dụng Native Di động

#### Tham số {#parameters-5}
-   **`tag`:**
    -   **Bắt buộc:** Có
    -   **Kiểu:** string
-   **`checkScreenOptions`:**
    -   **Bắt buộc:** Không
    -   **Kiểu:** đối tượng chứa các tùy chọn, xem [Compare/Check Options](./method-options#compare-check-options)

#### Đầu ra: {#output-5}

Xem trang [Test Output](./test-output#checkscreenelementfullpagescreen).

### `checkFullPageScreen` {#checkfullpagescreen}

So sánh hình ảnh của toàn bộ màn hình với hình ảnh baseline.

#### Cách sử dụng {#usage-6}

```ts
await browser.checkFullPageScreen(
    // tag
    'your-reference',
    // checkFullPageOptions
    {
        // ...
    }
);
```

#### Hỗ trợ {#support-6}

- Trình duyệt Desktop
- Trình duyệt Di động

#### Tham số {#parameters-6}
-   **`tag`:**
    -   **Bắt buộc:** Có
    -   **Kiểu:** string
-   **`checkFullPageOptions`:**
    -   **Bắt buộc:** Không
    -   **Kiểu:** đối tượng chứa các tùy chọn, xem [Compare/Check Options](./method-options#compare-check-options)

#### Đầu ra: {#output-6}

Xem trang [Test Output](./test-output#checkscreenelementfullpagescreen).

### `checkTabbablePage` {#checktabbablepage}

So sánh hình ảnh của toàn bộ màn hình với các đường và điểm tabbable với hình ảnh baseline.

#### Cách sử dụng {#usage-7}

```ts
await browser.checkTabbablePage(
    // tag
    'your-reference',
    // checkTabbableOptions
    {
        // ...
    }
);
```

#### Hỗ trợ {#support-7}

- Trình duyệt Desktop

#### Tham số {#parameters-7}
-   **`tag`:**
    -   **Bắt buộc:** Có
    -   **Kiểu:** string
-   **`checkTabbableOptions`:**
    -   **Bắt buộc:** Không
    -   **Kiểu:** đối tượng chứa các tùy chọn, xem [Compare/Check Options](./method-options#compare-check-options)

#### Đầu ra: {#output-7}

Xem trang [Test Output](./test-output#checkscreenelementfullpagescreen).
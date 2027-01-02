---
id: snapshots
title: Snapshot và ref
description: Đọc trang bằng wdio session snapshot, sau đó thao tác trên các ref mà nó in ra.
---

Hãy chụp snapshot trước khi bạn click. Snapshot là danh sách các phần tử mà bạn có thể thao tác. Mỗi dòng tương tác kết thúc bằng một ref, chẳng hạn như `[ref=e3]`.

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session snapshot --interactive
```

Một dòng trông giống như `button "Add to cart" [ref=e3]`. Lệnh tiếp theo sử dụng ref đó:

```sh
npx wdio session click e3
```

Ref đến từ snapshot mới nhất. Sau khi điều hướng, hãy chụp snapshot lại. Một ref cũ sẽ thất bại với `REF_STALE`. Một ref không xác định sẽ thất bại với `REF_NOT_FOUND`.

:::caution Thử nghiệm

Bố cục văn bản của snapshot, và cấu trúc mà `--json` in ra cho nó, đang ở giai đoạn thử nghiệm: một bản phát hành minor có thể thay đổi chúng, ví dụ để dùng chung một snapshot engine với [DevTools trace](/docs/devtools/wdio/trace-mode). Cú pháp ref (`e3`, `@e3`), các hành động nhận ref và mã mà chúng ghi lại vẫn ổn định. Hãy lấy ref từ snapshot và đừng phân tích cú pháp phần còn lại của các dòng.

:::

## Nên chạy gì {#what-to-run}

| Lệnh | Dùng để |
| --- | --- |
| `snapshot --interactive` | Các phần tử bạn có thể thao tác, mỗi phần tử kèm một ref |
| `find "Add to cart"` | Mỗi kết quả khớp cùng với node bao quanh nó, ví dụ toàn bộ một mục danh sách, để giá trị nằm cạnh kết quả khớp cũng được đưa ra. `-A`, `-B` và `-C` in ngữ cảnh dòng thuần túy giống như grep |
| `diff`, `snapshot --diff` | Những gì đã thay đổi kể từ snapshot trước. Với `snapshot --diff`, `--offset` lớn hơn 1 và `--viewport` trên web là lỗi sử dụng, và một diff dài hơn `--max-chars` sẽ bị cắt tại một dòng và nêu tên tệp snapshot |
| `screenshot` | Bố cục. Bỏ qua nó khi snapshot đã trả lời được câu hỏi |
| `source` | HTML của trang hoặc XML native |

`snapshot` không có `--interactive` sẽ bao gồm nhiều phần hơn của cây. Hãy ưu tiên `--interactive` khi bạn sắp click hoặc gõ.

## Một hành động đã thay đổi gì {#what-an-action-changed}

Trong một web session, `open` in ra snapshot tương tác của trang mà nó đã mở, và mọi hành động có thể thay đổi trang (`click`, `fill`, `type`, `press`, `select`, `check`, `navigate`, `frame`, …) đều báo cáo những gì đã thay đổi:

```text
Clicked e6 (button "Start subscription")
Changes:
+ - status "Subscription started. Confirmation code: 4F2A9C"
```

Khi hành động mở một tab, báo cáo sẽ nói điều đó (`Opened a new tab [1]: https://…`); session vẫn ở tab hiện tại cho đến khi bạn chạy `tabs switch`. Khi trang là một trang kiểm tra bot (Cloudflare, DataDome, Akamai, …) thay vì trang web thực, báo cáo cũng sẽ nói điều đó, một lần cho mỗi trang. Session không cố gắng vượt qua nó; trong trình duyệt headless, nó gợi ý mở lại với `--headed`.

Trên cùng một trang, bạn nhận được các dòng mới hoặc đã thay đổi kèm ref của chúng, bao gồm cả văn bản không tương tác, như status ở trên. Sau một lần điều hướng, bạn nhận được các phần tử tương tác của trang mới, hoặc với trang lớn thì là bản tóm tắt một dòng chỉ đến `find`. Vì vậy bạn hiếm khi cần chạy `snapshot` riêng sau một hành động. Đặt `WDIO_SESSION_CHANGES=0` để tắt báo cáo, và truyền `open --no-snapshot` để bỏ qua snapshot sau `open`.

## Frame {#frames}

Trong một WebDriver BiDi session, snapshot hiển thị nội dung các iframe của trang, kể cả các iframe cross-origin, bên dưới iframe chứa chúng:

```text
- iframe "Payment" [ref=e4]
  - textbox "Card number" [ref=e5]
  - button "Pay" [ref=e6]
```

Các hành động trên những ref này sẽ đi vào frame, thực hiện thao tác, rồi quay lại trang, và mã được in ra cũng làm như vậy. Tối đa năm iframe được hiển thị, mỗi iframe bị cắt ở 300 phần tử; `frame e4` và `snapshot` hiển thị toàn bộ một frame đã bị cắt ngắn. Các iframe nhỏ hơn 100 pixel vuông, như tracking pixel, sẽ bị bỏ qua.

## Shadow DOM và các phần tử có thể click nhưng không có role {#shadow-dom-and-clickable-elements-without-a-role}

Với WebDriver BiDi, snapshot cũng bao gồm các closed shadow root, và các phần tử chỉ có click listener (một icon được gắn bằng `addEventListener`) cũng nhận được ref. Một phần tử như vậy không có accessible name, nên snapshot sẽ mô tả nó thay thế:

```text
- generic [ref=e8] (icon 3 of 3 in "Invoice #1002 · Contoso Ltd · $860.00")
```

Trên Android, iOS, macOS và Windows, snapshot đến từ page source của Appium. Hai control dùng chung một accessibility id vẫn là các ref riêng biệt khi phần còn lại của selector của chúng khác nhau. `snapshot --scope e3` giới hạn cây trong ref đó.

## Các control lặp lại {#repeated-controls}

Khi nhiều control có cùng role và name, chẳng hạn như nút "Add to cart" ở mỗi hàng trong bảng sản phẩm, dòng ref sẽ kết thúc bằng `∈ "<text>"`, là văn bản của hàng, thẻ hoặc mục danh sách chứa control đó và không chứa control nào khác cùng tên:

```text
- button "Add to cart" [ref=e9] ∈ "Desk lamp · Brass · In stock · $49.00"
```

Văn bản bị cắt ở 80 ký tự. Một control mà mục chứa nó là landmark của trang (một liên kết "Sign in" ở cả header và footer) sẽ không có phần này. Label của một form control đang hiển thị không được liệt kê: control đã mang name đó.

## Tap native {#native-taps}

Web session dùng `click`. Session mobile và desktop native dùng `tap` trên cùng ref:

```sh
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

## Khắc phục sự cố {#troubleshooting}

| Thông báo | Cách xử lý |
| --- | --- |
| `REF_STALE` | Phần tử từ snapshot cuối cùng không còn nữa. Chạy `snapshot` và dùng ref mới. |
| `REF_NOT_FOUND` | Id đó chưa từng có trong session này. Ref trong lệnh của bạn không khớp với snapshot mới nhất. |
| `NO_MATCH` | `find` không thấy văn bản đó. Hãy chụp snapshot và đọc các name thực sự có ở đó. |
| `NOT_EDITABLE` | Mục tiêu của `fill` không phải là trường có thể chỉnh sửa và không chứa duy nhất một trường có thể chỉnh sửa bên trong (hoặc thông qua `aria-controls`/`aria-owns`/label). Chạy `snapshot --scope <target>` và fill vào ref của trường đó. |

## Các bước tiếp theo {#next-steps}

- [Chạy mã](/docs/session/exec) — các assertion và bước cần nhiều hơn một lệnh
- [Lệnh](/docs/session-commands) — các flag của `snapshot`, `find`, `diff`, `screenshot` và `source`
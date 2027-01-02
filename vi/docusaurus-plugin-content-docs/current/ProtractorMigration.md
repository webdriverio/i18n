---
id: protractor-migration
title: Từ Protractor
description: "Di chuyển bộ kiểm thử Protractor sang WebdriverIO từng bước, bao gồm các phụ thuộc, tệp cấu hình và tệp kiểm thử, với sự hỗ trợ của codemod."
---

Hướng dẫn này dành cho những người đang sử dụng Protractor và muốn di chuyển framework của họ sang WebdriverIO. Hướng dẫn được khởi xướng sau khi nhóm Angular [đã thông báo](https://github.com/angular/protractor/issues/5502) rằng Protractor sẽ không còn được hỗ trợ nữa. WebdriverIO đã chịu ảnh hưởng từ nhiều quyết định thiết kế của Protractor, đó là lý do tại sao nó có lẽ là framework gần gũi nhất để chuyển đổi sang. Nhóm WebdriverIO trân trọng công sức của từng người đóng góp cho Protractor và hy vọng rằng hướng dẫn này giúp việc chuyển đổi sang WebdriverIO trở nên dễ dàng và đơn giản.

Mặc dù chúng tôi rất muốn có một quy trình hoàn toàn tự động cho việc này, thực tế lại khác. Mỗi người có một thiết lập khác nhau và sử dụng Protractor theo những cách khác nhau. Mỗi bước nên được xem như một sự hướng dẫn hơn là chỉ dẫn từng bước cụ thể. Nếu bạn gặp vấn đề với việc di chuyển, đừng ngần ngại [liên hệ với chúng tôi](https://github.com/webdriverio/codemod/discussions/new).

## Thiết lập {#setup}

API của Protractor và WebdriverIO thực sự rất giống nhau, đến mức phần lớn các lệnh có thể được viết lại một cách tự động thông qua một [codemod](https://github.com/webdriverio/codemod).

Để cài đặt codemod, hãy chạy:

```sh
npm install jscodeshift @wdio/codemod
```

## Chiến lược {#strategy}

Có nhiều chiến lược di chuyển. Tùy thuộc vào quy mô nhóm của bạn, số lượng tệp kiểm thử và mức độ cấp bách của việc di chuyển, bạn có thể thử chuyển đổi tất cả các bài kiểm thử cùng một lúc hoặc từng tệp một. Vì Protractor sẽ tiếp tục được bảo trì cho đến phiên bản Angular 15 (cuối năm 2022), bạn vẫn có đủ thời gian. Bạn có thể chạy đồng thời các bài kiểm thử Protractor và WebdriverIO, đồng thời bắt đầu viết các bài kiểm thử mới bằng WebdriverIO. Tùy theo quỹ thời gian của bạn, bạn có thể bắt đầu di chuyển các trường hợp kiểm thử quan trọng trước và dần dần xử lý đến các bài kiểm thử mà bạn thậm chí có thể xóa đi.

## Trước tiên là tệp cấu hình {#first-the-config-file}

Sau khi đã cài đặt codemod, chúng ta có thể bắt đầu chuyển đổi tệp đầu tiên. Trước hết, hãy xem qua [các tùy chọn cấu hình của WebdriverIO](configuration). Các tệp cấu hình có thể trở nên rất phức tạp và có thể hợp lý khi chỉ chuyển các phần thiết yếu, rồi xem phần còn lại có thể được thêm vào như thế nào khi các bài kiểm thử tương ứng cần những tùy chọn nhất định được di chuyển.

Đối với lần di chuyển đầu tiên, chúng ta chỉ chuyển đổi tệp cấu hình và chạy:

```sh
npx jscodeshift -t ./node_modules/@wdio/codemod/protractor ./conf.ts
```

:::info

 Tệp cấu hình của bạn có thể có tên khác, tuy nhiên nguyên tắc vẫn giống nhau: hãy bắt đầu di chuyển tệp cấu hình trước.

:::

## Cài đặt các phụ thuộc của WebdriverIO {#install-webdriverio-dependencies}

Bước tiếp theo là cấu hình một thiết lập WebdriverIO tối thiểu mà chúng ta sẽ dần xây dựng khi di chuyển từ framework này sang framework khác. Trước tiên, chúng ta cài đặt WebdriverIO CLI bằng lệnh:

```sh
npm install --save-dev @wdio/cli
```

Tiếp theo, chúng ta chạy trình hướng dẫn cấu hình:

```sh
npx wdio config
```

Trình hướng dẫn sẽ đưa bạn qua một vài câu hỏi. Đối với kịch bản di chuyển này, bạn:
- chọn các lựa chọn mặc định
- chúng tôi khuyên không nên tự động tạo các tệp ví dụ
- chọn một thư mục khác cho các tệp WebdriverIO
- và chọn Mocha thay vì Jasmine.

:::info Tại sao lại là Mocha?
Mặc dù trước đây bạn có thể đã sử dụng Protractor với Jasmine, Mocha lại cung cấp các cơ chế thử lại (retry) tốt hơn. Lựa chọn là của bạn!
:::

Sau bảng câu hỏi ngắn, trình hướng dẫn sẽ cài đặt tất cả các gói cần thiết và lưu chúng vào `package.json` của bạn.

## Di chuyển tệp cấu hình {#migrate-configuration-file}

Sau khi đã có `conf.ts` được chuyển đổi và một tệp `wdio.conf.ts` mới, giờ là lúc di chuyển cấu hình từ tệp này sang tệp kia. Hãy đảm bảo chỉ chuyển những đoạn mã thiết yếu để tất cả các bài kiểm thử có thể chạy được. Trong trường hợp của chúng tôi, chúng tôi chuyển hàm hook và thời gian chờ (timeout) của framework.

Giờ đây chúng ta sẽ chỉ tiếp tục làm việc với tệp `wdio.conf.ts` và do đó sẽ không cần thay đổi gì thêm đối với cấu hình Protractor ban đầu nữa. Chúng ta có thể hoàn tác những thay đổi đó để cả hai framework có thể chạy song song và chúng ta có thể di chuyển từng tệp một.

## Di chuyển tệp kiểm thử {#migrate-test-file}

Giờ chúng ta đã sẵn sàng để chuyển tệp kiểm thử đầu tiên. Để bắt đầu đơn giản, hãy chọn một tệp không có nhiều phụ thuộc vào các gói bên thứ ba hoặc các tệp khác như PageObjects. Trong ví dụ của chúng tôi, tệp đầu tiên cần di chuyển là `first-test.spec.ts`. Trước tiên, hãy tạo thư mục mà cấu hình WebdriverIO mới mong đợi chứa các tệp của nó, sau đó di chuyển tệp vào đó:

```sh
mv mkdir -p ./test/specs/
mv test-suites/first-test.spec.ts ./test/specs
```

Bây giờ hãy chuyển đổi tệp này:

```sh
npx jscodeshift -t ./node_modules/@wdio/codemod/protractor ./test/specs/first-test.spec.ts
```

Vậy là xong! Tệp này đơn giản đến mức chúng ta không cần thêm bất kỳ thay đổi nào nữa và có thể thử chạy WebdriverIO ngay bằng lệnh:

```sh
npx wdio run wdio.conf.ts
```

Chúc mừng 🥳 bạn vừa di chuyển xong tệp đầu tiên!

## Các bước tiếp theo {#next-steps}

Từ thời điểm này, bạn tiếp tục chuyển đổi từng bài kiểm thử và từng page object. Có khả năng codemod sẽ thất bại với một số tệp nhất định kèm theo lỗi như:

```
ERR /path/to/project/test/testdata/failing_submit.js Transformation error (Error transforming /test/testdata/failing_submit.js:2)
Error transforming /test/testdata/failing_submit.js:2

> login_form.submit()
  ^

The command "submit" is not supported in WebdriverIO. We advise to use the click command to click on the submit button instead. For more information on this configuration, see https://webdriver.io/docs/api/element/click.
  at /path/to/project/test/testdata/failing_submit.js:132:0
```

Đối với một số lệnh Protractor, đơn giản là không có lệnh thay thế nào trong WebdriverIO. Trong trường hợp này, codemod sẽ đưa ra cho bạn một số lời khuyên về cách tái cấu trúc (refactor) nó. Nếu bạn gặp phải những thông báo lỗi như vậy quá thường xuyên, hãy thoải mái [tạo một issue](https://github.com/webdriverio/codemod/issues/new) và yêu cầu bổ sung một phép chuyển đổi nhất định. Mặc dù codemod đã chuyển đổi được phần lớn API của Protractor, vẫn còn nhiều chỗ cần cải thiện.

## Kết luận {#conclusion}

Chúng tôi hy vọng hướng dẫn này phần nào giúp bạn trong quá trình di chuyển sang WebdriverIO. Cộng đồng tiếp tục cải thiện codemod trong khi thử nghiệm nó với nhiều nhóm khác nhau ở nhiều tổ chức khác nhau. Đừng ngần ngại [tạo một issue](https://github.com/webdriverio/codemod/issues/new) nếu bạn có phản hồi hoặc [bắt đầu một cuộc thảo luận](https://github.com/webdriverio/codemod/discussions/new) nếu bạn gặp khó khăn trong quá trình di chuyển.
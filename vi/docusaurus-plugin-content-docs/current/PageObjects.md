---
id: pageobjects
title: Mẫu Page Object
description: "Cấu trúc các bài kiểm thử của bạn bằng mẫu page object bằng cách chuyển các selector và hành động đặc thù của trang vào các lớp trang có thể tái sử dụng, và truyền chúng vào các bài kiểm thử Vitest dưới dạng fixture."
---

Phiên bản 5 của WebdriverIO được thiết kế với việc hỗ trợ Mẫu Page Object (Page Object Pattern). Bằng cách giới thiệu nguyên tắc "các phần tử là công dân hạng nhất", giờ đây có thể xây dựng các bộ kiểm thử lớn sử dụng mẫu này.

Không cần thêm gói bổ sung nào để tạo page object. Hóa ra các lớp (class) hiện đại, gọn gàng đã cung cấp tất cả các tính năng cần thiết mà chúng ta cần:

- kế thừa giữa các page object
- tải lười (lazy loading) các phần tử
- đóng gói các phương thức và hành động

Mục tiêu của việc sử dụng page object là trừu tượng hóa mọi thông tin về trang ra khỏi các bài kiểm thử thực tế. Lý tưởng nhất, bạn nên lưu trữ tất cả các selector hoặc các chỉ dẫn cụ thể dành riêng cho một trang nhất định trong một page object, để bạn vẫn có thể chạy bài kiểm thử của mình sau khi đã thiết kế lại hoàn toàn trang.

## Tạo Một Page Object {#making-a-page-object}

Trước tiên, chúng ta cần một page object chính mà chúng ta gọi là `Page.js`. Nó sẽ chứa các selector hoặc phương thức chung mà tất cả các page object sẽ kế thừa.

```js
// Page.js
export default class Page {
    constructor() {
        this.title = 'My Page'
    }

    async open (path) {
        await browser.url(path)
    }
}
```

Chúng ta sẽ luôn `export` một instance của page object, và không bao giờ tạo instance đó trong bài kiểm thử. Vì chúng ta đang viết các bài kiểm thử end-to-end, chúng ta luôn coi trang là một cấu trúc không trạng thái (stateless)&mdash;giống như mỗi yêu cầu HTTP là một cấu trúc không trạng thái.

Tất nhiên, trình duyệt có thể mang thông tin phiên (session) và do đó có thể hiển thị các trang khác nhau dựa trên các phiên khác nhau, nhưng điều này không nên được phản ánh trong một page object. Những loại thay đổi trạng thái này nên nằm trong các bài kiểm thử thực tế của bạn.

Hãy bắt đầu kiểm thử trang đầu tiên. Với mục đích minh họa, chúng ta sử dụng trang web [The Internet](http://the-internet.herokuapp.com) của [Elemental Selenium](http://elementalselenium.com) làm vật thử nghiệm. Hãy thử xây dựng một ví dụ page object cho [trang đăng nhập](http://the-internet.herokuapp.com/login).

## `Get` Các Selector Của Bạn {#get--ing-your-selectors}

Bước đầu tiên là viết tất cả các selector quan trọng cần thiết trong đối tượng `login.page` của chúng ta dưới dạng các hàm getter:

```js
// login.page.js
import Page from './page'

class LoginPage extends Page {

    get username () { return $('#username') }
    get password () { return $('#password') }
    get submitBtn () { return $('form button[type="submit"]') }
    get flash () { return $('#flash') }
    get headerLinks () { return $$('#header a') }

    async open () {
        await super.open('login')
    }

    async submit () {
        await this.submitBtn.click()
    }

}

export default new LoginPage()
```

Việc định nghĩa selector trong các hàm getter có thể trông hơi lạ, nhưng nó thực sự hữu ích. Các hàm này được đánh giá _khi bạn truy cập thuộc tính_, chứ không phải khi bạn tạo đối tượng. Nhờ đó, bạn luôn yêu cầu phần tử trước khi thực hiện một hành động trên nó.

## Nối Chuỗi Các Lệnh {#chaining-commands}

WebdriverIO ghi nhớ nội bộ kết quả cuối cùng của một lệnh. Nếu bạn nối chuỗi một lệnh phần tử với một lệnh hành động, nó sẽ tìm phần tử từ lệnh trước đó và sử dụng kết quả để thực thi hành động. Nhờ đó, bạn có thể loại bỏ selector (tham số đầu tiên) và lệnh trông đơn giản như sau:

```js
await LoginPage.username.setValue('Max Mustermann')
```

Về cơ bản tương đương với:

```js
let elem = await $('#username')
await elem.setValue('Max Mustermann')
```

hoặc

```js
await $('#username').setValue('Max Mustermann')
```

## Sử Dụng Page Object Trong Bài Kiểm Thử Của Bạn {#using-page-objects-in-your-tests}

Sau khi bạn đã định nghĩa các phần tử và phương thức cần thiết cho trang, bạn có thể bắt đầu viết bài kiểm thử cho nó. Tất cả những gì bạn cần làm để sử dụng page object là `import` (hoặc `require`) nó. Chỉ vậy thôi!

Vì bạn đã export một instance của page object được tạo sẵn, việc import nó cho phép bạn bắt đầu sử dụng ngay lập tức.

Nếu bạn sử dụng một framework assertion, các bài kiểm thử của bạn có thể còn biểu cảm hơn nữa:

```js
// login.spec.js
import LoginPage from '../pageobjects/login.page'

describe('login form', () => {
    it('should deny access with wrong creds', async () => {
        await LoginPage.open()
        await LoginPage.username.setValue('foo')
        await LoginPage.password.setValue('bar')
        await LoginPage.submit()

        await expect(LoginPage.flash).toHaveText('Your username is invalid!')
    })

    it('should allow access with correct creds', async () => {
        await LoginPage.open()
        await LoginPage.username.setValue('tomsmith')
        await LoginPage.password.setValue('SuperSecretPassword!')
        await LoginPage.submit()

        await expect(LoginPage.flash).toHaveText('You logged into a secure area!')
    })
})
```

Về mặt cấu trúc, việc tách các tệp spec và page object vào các thư mục khác nhau là hợp lý. Ngoài ra, bạn có thể đặt cho mỗi page object phần đuôi: `.page.js`. Điều này giúp làm rõ hơn rằng bạn đang import một page object.

## Page Object Dưới Dạng Fixture {#page-objects-as-fixtures}

Với [framework Vitest](vitest-framework), bạn có thể truyền page object vào các bài kiểm thử của mình dưới dạng [Vitest fixture](https://vitest.dev/guide/test-context.html#test-extend) thay vì import một instance dùng chung. Khi đó, mỗi bài kiểm thử nhận được một page object mới, khai báo trong chữ ký của nó những trang nào cần dùng, và có thể dựa vào phần thiết lập và dọn dẹp (mở trang, đăng nhập, đăng xuất) mà fixture chạy bao quanh nó. Mocha, Jasmine và Cucumber không có fixture, vì vậy hãy tiếp tục sử dụng các instance được export ở đó.

Export lớp bên cạnh instance, để fixture có thể tự tạo đối tượng của riêng nó:

```ts title="test/pageobjects/page.ts"
export default class Page {
    async open (path: string) {
        await browser.url(path)
    }
}
```

```ts title="test/pageobjects/login.page.ts"
import Page from './page.js'

export class LoginPage extends Page {
    get username () { return $('#username') }
    get password () { return $('#password') }
    get submitBtn () { return $('form button[type="submit"]') }
    get flash () { return $('#flash') }

    async open () {
        await super.open('/login')
    }

    async login (username: string, password: string) {
        await this.username.setValue(username)
        await this.password.setValue(password)
        await this.submitBtn.click()
    }
}

export default new LoginPage()
```

```ts title="test/pageobjects/secure.page.ts"
import Page from './page.js'

export class SecurePage extends Page {
    get flash () { return $('#flash') }
    get logoutBtn () { return $('a[href="/logout"]') }

    async logout () {
        await this.logoutBtn.click()
    }
}

export default new SecurePage()
```

Định nghĩa các fixture một lần với `test.extend`. Mã trước `use()` là phần thiết lập, mã sau nó là phần dọn dẹp, và một fixture có thể phụ thuộc vào fixture khác bằng cách destructure nó:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

import { LoginPage } from './pageobjects/login.page.js'
import { SecurePage } from './pageobjects/secure.page.js'

type PageFixtures = {
    loginPage: LoginPage
    securePage: SecurePage
}

export const test = base.extend<PageFixtures>({
    // Vitest yêu cầu tham số đầu tiên phải được destructure, ngay cả khi không sử dụng fixture nào
    // eslint-disable-next-line no-empty-pattern
    loginPage: async ({}, use) => {
        const loginPage = new LoginPage()
        await loginPage.open()
        await use(loginPage)
    },
    securePage: async ({ loginPage }, use) => {
        await loginPage.login('tomsmith', 'SuperSecretPassword!')
        const securePage = new SecurePage()
        await use(securePage)
        await securePage.logout()
    }
})
```

Import `test` đó trong các spec của bạn và yêu cầu các page object theo tên. Một fixture chỉ chạy cho những bài kiểm thử sử dụng nó, vì vậy `securePage` (và bước đăng nhập mà nó cần) sẽ bị bỏ qua trong bài kiểm thử đầu tiên:

```ts title="test/specs/login.spec.ts"
import { describe } from 'vitest'

import { test } from '../fixtures.js'

describe('login form', () => {
    test('should deny access with wrong creds', async ({ loginPage }) => {
        await loginPage.login('foo', 'bar')
        await expect(loginPage.flash).toHaveText('Your username is invalid!', { containing: true })
    })

    test('should allow access with correct creds', async ({ securePage }) => {
        await expect(securePage.flash).toHaveText('You logged into a secure area!', { containing: true })
    })
})
```

`expect` là thư viện assertion toàn cục của WebdriverIO. Đừng import nó từ `vitest` (xem [Globals và TypeScript](vitest-framework#globals-and-typescript)).

Fixture cũng hoạt động với `test.concurrent`. Phần thiết lập và dọn dẹp của fixture chạy bên trong bài kiểm thử, vì vậy các lệnh của chúng nhắm vào cửa sổ riêng của bài kiểm thử đó. Hãy sử dụng `parallelMode: 'userContexts'` cho các fixture có đăng nhập, vì với `'contexts'`, tất cả các bài kiểm thử chạy đồng thời sẽ dùng chung cookie, và việc đăng xuất của một bài kiểm thử sẽ kết thúc phiên của các bài kiểm thử khác:

```ts title="test/specs/secure.spec.ts"
import { describe } from 'vitest'

import { test } from '../fixtures.js'

describe('secure area', () => {
    test.concurrent('shows the welcome message', async ({ securePage }) => {
        await expect(securePage.flash).toHaveText('You logged into a secure area!', { containing: true })
    })

    test.concurrent('shows the logout button', async ({ securePage }) => {
        await expect(securePage.logoutBtn).toBeDisplayed()
    })
})
```

## Đi Xa Hơn {#going-further}

Đây là nguyên tắc cơ bản về cách viết page object với WebdriverIO. Nhưng bạn có thể xây dựng các cấu trúc page object phức tạp hơn nhiều! Ví dụ, bạn có thể có các page object riêng cho các modal, hoặc chia một page object lớn thành các lớp khác nhau (mỗi lớp đại diện cho một phần khác nhau của toàn bộ trang web) kế thừa từ page object chính. Mẫu này thực sự mang lại nhiều cơ hội để tách biệt thông tin trang khỏi các bài kiểm thử của bạn, điều này rất quan trọng để giữ cho bộ kiểm thử của bạn có cấu trúc và rõ ràng khi dự án và số lượng bài kiểm thử tăng lên.

Bạn có thể tìm thấy ví dụ này (và nhiều ví dụ page object khác) trong [thư mục `example`](https://github.com/webdriverio/webdriverio/tree/main/examples/pageobject) trên GitHub.
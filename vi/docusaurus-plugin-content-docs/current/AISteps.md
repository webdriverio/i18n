---
id: ai-steps
title: Các bước AI trong kiểm thử
description: Viết các bước kiểm thử dưới dạng ý định với browser.act() và đọc dữ liệu có kiểu với browser.extract() bằng @wdio/ai-service, sau đó phát lại chúng từ bộ nhớ đệm đã commit mà không cần mô hình và xem xét mọi lần tự sửa.
---

`@wdio/ai-service` cho phép một bài kiểm thử mô tả một bước thay vì viết script cho nó: `browser.act('Add a blue shirt to the cart')` yêu cầu mô hình của bạn thực hiện bước đó, ghi lại các lệnh WebdriverIO mà nó đã chạy và phát lại chúng từ một tệp bộ nhớ đệm trong mọi lần chạy sau. Mô hình chỉ được gọi lại khi trang đã thay đổi và một bước đã ghi không còn sửa được nếu không có nó. Hãy dùng dịch vụ này cho những luồng có markup thường xuyên thay đổi, hoặc để chạy được bài kiểm thử trước khi bạn biết các selector. Hãy dùng các lệnh WebdriverIO thông thường cho mọi thứ bạn đã biết cách viết script.

## Thiết lập dịch vụ {#set-up-the-service}

Cài đặt dịch vụ và gói LangChain của nhà cung cấp mô hình của bạn:

```sh
npm install --save-dev @wdio/ai-service @langchain/anthropic zod
```

Thêm dịch vụ vào cấu hình và đặt API key của nhà cung cấp (ở đây là `ANTHROPIC_API_KEY`) trong biến môi trường:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./test/specs/**/*.e2e.ts'],
    capabilities: [{
        browserName: 'chrome',
        webSocketUrl: true
    }],
    framework: 'mocha',
    services: [['ai', {
        model: 'anthropic:claude-sonnet-5-5'
    }]]
}
```

`webSocketUrl: true` mở một phiên WebDriver BiDi. Dịch vụ cũng hoạt động qua WebDriver Classic, nhưng BiDi cho phép nó kiểm tra những gì mỗi bước đã làm và đọc các phản hồi API của trang. Xem trang [AI Service](/docs/ai-service) để biết mọi tùy chọn và nhà cung cấp, bao gồm cả các mô hình cục bộ thông qua Ollama.

## Viết một bài kiểm thử {#write-a-test}

```ts title="test/specs/cart.e2e.ts"
import { browser, expect } from '@wdio/globals'
import { z } from 'zod'

describe('cart', () => {
    it('adds a shirt', async () => {
        await browser.url('https://shop.example/')
        await browser.act('Add a blue shirt in size M to the shopping cart')

        const cart = await browser.extract(
            'the line items in the cart',
            z.array(z.object({ name: z.string(), size: z.string(), qty: z.number() }))
        )
        expect(cart).toContainEqual({ name: 'Blue Shirt', size: 'M', qty: 1 })
    })
})
```

- `act` thực hiện bước và không bao giờ kiểm tra khẳng định (assert). Hãy kiểm tra kết quả bằng `expect`.
- `extract` chỉ đọc trang và xác thực câu trả lời theo schema. Nó không bao giờ được lưu vào bộ nhớ đệm.
- Các thông tin bí mật được đưa vào placeholder. Mô hình chỉ thấy `{{password}}`, không bao giờ thấy giá trị thật:

```ts
await browser.act('Log in as {{email}} with password {{password}}', {
    values: { email: process.env.SHOP_USER!, password: process.env.SHOP_PASS! }
})
```

- Gọi `act` trên một phần tử để giữ mô hình hoạt động bên trong phần tử đó, hoặc trên một frame hay tab đang được giữ:

```ts
await $('form#billing').act('Fill in a valid German address')
```

## Ghi một lần, phát lại không cần mô hình {#record-once-replay-without-a-model}

Lần chạy đầu tiên ghi lại các bước của mọi lệnh gọi `act` vào `__act__/<spec file>.json` nằm cạnh tệp spec:

```sh
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

Hãy commit thư mục `__act__`. Các lần chạy sau sẽ phát lại những lệnh đã ghi, vì vậy một lần chạy thành công không gọi mô hình và không tốn token nào.

| `cache` | Dùng cho |
| --- | --- |
| `auto` (mặc định) | `write` khi chạy cục bộ, `heal` khi `process.env.CI` được đặt |
| `write` | ghi và cập nhật các tệp bộ nhớ đệm |
| `heal` | CI: sửa các bước bị lỗi, ghi các mục đã sửa vào `<outputDir>/act-cache/` và giữ nguyên các tệp bộ nhớ đệm |
| `locked` | các lần chạy CI không được gọi mô hình: chỉ phát lại, thất bại khi một bước không thể sửa nếu không có mô hình |
| `off` | luôn hỏi mô hình |

Chạy `npx wdio run wdio.conf.ts -s` để ghi lại mọi lệnh gọi `act` một lần nữa.

## Xem xét các lần tự sửa {#review-heals}

Khi một bước đã ghi bị lỗi, trước tiên dịch vụ thử các selector khác mà nó đã ghi cho phần tử, sau đó là role và accessible name của phần tử. Chỉ khi cách đó thất bại thì mô hình mới tiếp tục từ bước bị lỗi. Mỗi bước được phát lại hoặc tự sửa phải làm đúng những gì nó đã làm khi được ghi: gửi cùng các request, điều hướng đến cùng một trang và thay đổi cùng các phần của trang. Một lần tự sửa nhắm vào một nút tương tự nhưng sai sẽ bị từ chối.

Lần chạy kết thúc với một bản tóm tắt:

```
@wdio/ai-service: 42 act calls · 39 from cache · 2 healed without the model · 1 healed by the model · 0 recorded by the model · 3.1k tokens
Healed:
  cart.e2e.ts › cart adds a shirt "Add a blue shirt in size M to the shopping cart": step 2 [data-testid="add"] → role/button[name="Add to cart"] (without the model)
    evidence: ./logs/ai/heals/cart.e2e.ts-cart-adds-a-shirt-1c71c48d
```

Thư mục bằng chứng chứa một ảnh chụp màn hình của trang khi bước bị lỗi, một ảnh sau mỗi bước tự sửa, và một video về quá trình tự sửa ở các trình duyệt có ghi screencast WebDriver BiDi (hiện tại là Firefox). Hãy xem xét lần tự sửa, sau đó commit tệp bộ nhớ đệm đã cập nhật.

## Chuyển các bước thành mã thông thường {#turn-steps-into-plain-code}

Khi một luồng đã ổn định, hãy thay thế các lệnh gọi `act` của nó bằng các lệnh đã ghi:

```sh
npx wdio-ai eject test/specs/cart.e2e.ts
```

```ts
// act: Add a blue shirt in size M to the shopping cart
await $('role/link[name="Blue Shirt"]').click()
await $('role/combobox[name="Size"]').selectByVisibleText('M')
await $('role/button[name="Add to cart"]').click()
```

## Khắc phục sự cố {#troubleshooting}

| Lỗi | Cách khắc phục |
| --- | --- |
| `act("…") failed: no model is configured. Set the `model` option of the service or the WDIO_AI_MODEL environment variable.` | Đặt `model` trong các tùy chọn của dịch vụ hoặc export `WDIO_AI_MODEL=anthropic:claude-sonnet-5-5`. |
| `[@wdio/ai-service] The "anthropic" provider needs "@langchain/anthropic". Install it with `npm install --save-dev @langchain/anthropic`.` | Cài đặt gói của nhà cung cấp. |
| `[@wdio/ai-service] No API key for "anthropic". Set ANTHROPIC_API_KEY or pass `apiKey` in the model config.` | Export key trong shell hoặc CI secret dùng để chạy các bài kiểm thử. |
| `act("…") failed: no cached steps for "…" and the cache is locked` | Ghi lệnh gọi ở môi trường cục bộ với `cache: 'write'` và commit tệp `__act__`. |
| `act("…") failed: cached step 1 (…) ran, but the step no longer causes POST /api/cart → 2xx. The app may have changed behavior, not just markup.` | Phần tử vẫn còn nhưng làm việc khác: đây là lỗi hồi quy, không phải thay đổi markup. Hãy kiểm tra ứng dụng. |
| `act("…") failed: …` theo sau là `Evidence: <folder>` | Mô hình không thể hoàn thành chỉ dẫn. Thư mục chứa mọi snapshot mà nó đã chụp, các sự kiện console và mạng, cùng các bước đã chạy. |

## Các bước tiếp theo {#next-steps}

- [AI Service](/docs/ai-service): mọi tùy chọn, định dạng bộ nhớ đệm, tác động của các bước và workspace
- [Selectors](/docs/selectors#role-selector): selector `role/` mà các bước đã ghi sử dụng
- [WebdriverIO for Coding Agents](/docs/ai-agents): viết bài kiểm thử cùng với một coding agent
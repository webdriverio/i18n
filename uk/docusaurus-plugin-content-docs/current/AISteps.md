---
id: ai-steps
title: AI-кроки в тестах
description: Описуйте кроки тесту як намір за допомогою browser.act() і зчитуйте типізовані дані через browser.extract() з @wdio/ai-service, а потім відтворюйте їх із закоміченого кешу без моделі та перевіряйте кожне відновлення.
---

`@wdio/ai-service` дозволяє тесту описати крок замість того, щоб його програмувати: `browser.act('Add a blue shirt to the cart')` просить вашу модель виконати його, записує виконані команди WebdriverIO і відтворює їх із файлу кешу під час кожного наступного запуску. Модель викликається знову лише тоді, коли сторінка змінилася і записаний крок більше не вдається відновити без неї. Використовуйте це для сценаріїв, розмітка яких часто змінюється, або щоб запустити тест ще до того, як ви знаєте селектори. Для всього, що ви вже вмієте запрограмувати, використовуйте звичайні команди WebdriverIO.

## Налаштування сервісу {#set-up-the-service}

Встановіть сервіс і пакет LangChain вашого постачальника моделі:

```sh
npm install --save-dev @wdio/ai-service @langchain/anthropic zod
```

Додайте сервіс до конфігурації та задайте API-ключ постачальника (тут `ANTHROPIC_API_KEY`) у змінних середовища:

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

`webSocketUrl: true` відкриває сесію WebDriver BiDi. Сервіс працює і через WebDriver Classic, але BiDi дозволяє йому перевіряти, що зробив кожен крок, і зчитувати відповіді API сторінки. Усі опції та постачальників, зокрема локальні моделі через Ollama, описано на сторінці [AI Service](/docs/ai-service).

## Написання тесту {#write-a-test}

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

- `act` виконує крок і ніколи нічого не перевіряє. Перевіряйте результат за допомогою `expect`.
- `extract` лише зчитує сторінку та валідує відповідь за схемою. Він ніколи не кешується.
- Секрети передаються через плейсхолдери. Модель бачить `{{password}}`, але ніколи не бачить значення:

```ts
await browser.act('Log in as {{email}} with password {{password}}', {
    values: { email: process.env.SHOP_USER!, password: process.env.SHOP_PASS! }
})
```

- Викликайте `act` на елементі, щоб модель залишалася в його межах, або на утримуваному фреймі чи вкладці:

```ts
await $('form#billing').act('Fill in a valid German address')
```

## Запишіть один раз, відтворюйте без моделі {#record-once-replay-without-a-model}

Перший запуск записує кроки кожного виклику `act` у файл `__act__/<spec file>.json` поруч зі специфікацією:

```sh
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

Закомітьте директорію `__act__`. Подальші запуски відтворюють записані команди, тож успішний запуск не робить жодних викликів моделі й не витрачає токенів.

| `cache` | Для чого використовувати |
| --- | --- |
| `auto` (за замовчуванням) | `write` локально, `heal`, коли задано `process.env.CI` |
| `write` | запис і оновлення файлів кешу |
| `heal` | CI: відновлення кроків, що падають, запис відновлених записів у `<outputDir>/act-cache/` без змін у файлах кешу |
| `locked` | запуски в CI, які не повинні викликати модель: лише відтворення, падіння, якщо крок неможливо відновити без моделі |
| `off` | завжди звертатися до моделі |

Запустіть `npx wdio run wdio.conf.ts -s`, щоб заново записати кожен виклик `act`.

## Перевірка відновлень {#review-heals}

Коли записаний крок падає, сервіс спочатку пробує інші селектори, записані для елемента, а потім його роль і доступне ім'я. Лише якщо це не допомагає, модель продовжує з кроку, що впав. Кожен відтворений або відновлений крок має робити те саме, що й під час запису: надсилати ті самі запити, переходити на ту саму сторінку та змінювати ті самі частини сторінки. Відновлення на схожу, але неправильну кнопку відхиляється.

Запуск завершується підсумком:

```
@wdio/ai-service: 42 act calls · 39 from cache · 2 healed without the model · 1 healed by the model · 0 recorded by the model · 3.1k tokens
Healed:
  cart.e2e.ts › cart adds a shirt "Add a blue shirt in size M to the shopping cart": step 2 [data-testid="add"] → role/button[name="Add to cart"] (without the model)
    evidence: ./logs/ai/heals/cart.e2e.ts-cart-adds-a-shirt-1c71c48d
```

Папка з доказами містить знімок екрана сторінки в момент падіння кроку, по одному знімку після кожного кроку відновлення, а також відео відновлення в браузерах, які записують скрінкаст WebDriver BiDi (наразі Firefox). Перевірте відновлення, а потім закомітьте оновлений файл кешу.

## Перетворення кроків на звичайний код {#turn-steps-into-plain-code}

Коли сценарій стабілізувався, замініть його виклики `act` записаними командами:

```sh
npx wdio-ai eject test/specs/cart.e2e.ts
```

```ts
// act: Add a blue shirt in size M to the shopping cart
await $('role/link[name="Blue Shirt"]').click()
await $('role/combobox[name="Size"]').selectByVisibleText('M')
await $('role/button[name="Add to cart"]').click()
```

## Усунення несправностей {#troubleshooting}

| Помилка | Рішення |
| --- | --- |
| `act("…") failed: no model is configured. Set the `model` option of the service or the WDIO_AI_MODEL environment variable.` | Задайте `model` в опціях сервісу або експортуйте `WDIO_AI_MODEL=anthropic:claude-sonnet-5-5`. |
| `[@wdio/ai-service] The "anthropic" provider needs "@langchain/anthropic". Install it with `npm install --save-dev @langchain/anthropic`.` | Встановіть пакет постачальника. |
| `[@wdio/ai-service] No API key for "anthropic". Set ANTHROPIC_API_KEY or pass `apiKey` in the model config.` | Експортуйте ключ у shell або в секрет CI, який запускає тести. |
| `act("…") failed: no cached steps for "…" and the cache is locked` | Запишіть виклик локально з `cache: 'write'` і закомітьте файл `__act__`. |
| `act("…") failed: cached step 1 (…) ran, but the step no longer causes POST /api/cart → 2xx. The app may have changed behavior, not just markup.` | Елемент усе ще на місці, але робить щось інше: це регресія, а не зміна розмітки. Перевірте застосунок. |
| `act("…") failed: …`, після чого йде `Evidence: <folder>` | Модель не змогла виконати інструкцію. Папка містить усі зроблені нею знімки, події консолі та мережі, а також виконані кроки. |

## Наступні кроки {#next-steps}

- [AI Service](/docs/ai-service): усі опції, формат кешу, ефекти кроків і робочий простір
- [Селектори](/docs/selectors#role-selector): селектор `role/`, який використовують записані кроки
- [WebdriverIO для кодових агентів](/docs/ai-agents): пишіть тести разом із кодовим агентом
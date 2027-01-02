---
id: session
title: wdio session
description: Керуйте браузером, мобільним або десктопним застосунком із командного рядка за допомогою коротких команд wdio session, а потім експортуйте кроки як тест.
---

`wdio session` підтримує одну сесію WebdriverIO активною впродовж багатьох коротких команд оболонки. Використовуйте її, щоб досліджувати UI, перевіряти зміни та перетворювати кроки, які спрацювали, на тест. Вона є частиною `@wdio/cli` (WebdriverIO v10).

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session snapshot --interactive
npx wdio session click e3
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio session close
```

Сесія має назву `default`. Передавайте `-s <name>` лише тоді, коли вам потрібні дві сесії одночасно. На сторінці [цілей](/docs/session/targets) один тестовий застосунок Expo запускається у видимому вікні Chrome та у вікні Electron, обидва з розміром для десктопа. Команди Android та iOS для того самого застосунку наведено на тій самій сторінці.

## Встановлення

`wdio session` є частиною WebdriverIO CLI. `npx wdio` встановлює пакет без області видимості [`wdio`](https://www.npmjs.com/package/wdio) і запускає цей CLI. Вам не потрібно встановлювати `@wdio/session` самостійно.

```sh
npx wdio session --help
npx wdio session click --help
```

`--help` виводить робочий процес, дії за групами, глобальні прапорці та коди виходу. `<action> --help` виводить аргументи, прапорці, платформи, приклади та пов'язані дії для цієї дії. Той самий текст є на сторінці [команд](/docs/session-commands). Навичка агента містить лише основний цикл і відсилає агентів до `--help` щодо решти, тож вона не застаріває, коли змінюється CLI.

Створіть каркас проєкту за допомогою:

```sh
npm init wdio@latest
```

Погодьтеся на «Set up coding agent support», щоб записати `.agents/skills/wdio-session/SKILL.md`, розділ `AGENTS.md` та запис `.wdio/session/` у gitignore. Встановити навичку пізніше можна за допомогою:

```sh
npx wdio session skill --install .
```

`npx wdio session doctor` перевіряє Node.js, браузер, Appium, SDK та облікові дані хмарних сервісів. `doctor <target>` перевіряє лише те, що потрібно для цієї цілі. Процес завершується з кодом 1, коли перевірка не проходить.

## Відкрийте сторінку та взаємодійте з нею

Відкрийте headless Chrome (додайте `--headed`, щоб показати вікно). `open` виводить інтерактивні елементи сторінки:

```sh
npx wdio session open chrome http://localhost:3000
```

Елемент виглядає як `button "Add to cart" [ref=e3]`. Використовуйте цей ref. Кожна дія повідомляє, що вона змінила на сторінці, із ref для нових елементів, тож окремий `snapshot` потрібен рідко:

```sh
npx wdio session click e3
npx wdio session exec -e "await expect($('aria/Cart (1)')).toBeDisplayed()"
```

`open firefox`, `open edge` та `open safari` приймають ту саму URL-адресу. Chrome, Firefox та Edge завантажуються під час першого використання, якщо вони не встановлені. Safari потребує macOS.

### Android

Android та iOS працюють через Appium 3. `doctor android` повідомляє про відсутній сервер або драйвер і наводить команду для встановлення.

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`. Нативні десктопні застосунки: `open macos --bundle-id com.example.shop` та `open windows --app Root`.

### Electron

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

`open tauri ./my-app` та `open dioxus ./my-app` потребують, щоб їхній драйвер був у `PATH`. У Linux без `DISPLAY` або `WAYLAND_DISPLAY` встановіть Xvfb або weston.

## Спостереження та ref

| Команда | Для чого використовувати |
| --- | --- |
| `snapshot --interactive` | Елементи, з якими можна взаємодіяти, кожен із ref |
| `snapshot --compact` | Те саме дерево без безіменних порожніх обгорток |
| `snapshot --urls` | Адреси посилань для кожного посилання |
| `find "Add to cart"` | Рядок зі свіжого знімка |
| `diff`, `snapshot --diff` | Що змінилося з попереднього знімка |
| `screenshot` | Макет. Пропустіть його, якщо знімок відповідає на питання |
| `pdf` | PDF поточної сторінки (`pdf report.pdf`). Сесії BiDi друкують як у видимому, так і в headless режимі |
| `source` | HTML сторінки або нативний XML |

Ref беруться з останнього знімка. Після навігації зробіть знімок знову. Застарілий ref завершується помилкою `REF_STALE`. Невідомий ref завершується помилкою `REF_NOT_FOUND`.

## `exec`

`exec` виконує код WebdriverIO. Завжди використовуйте `await` для команд. `$` повертає один елемент і викидає помилку, якщо його немає. Синхронного режиму та `browser.element` немає.

```sh
npx wdio session exec -e "await browser.getTitle()"
npx wdio session <<'JS'
await $('aria/Cart (1)').waitForDisplayed()
JS
```

Розміщуйте перевірки в `exec` за допомогою `expect-webdriverio`. Використовуйте `visual check <tag>` (потребує `@wdio/visual-service`), коли питання в тому, як виглядає екран.

## Експорт

`export` записує специфікацію із записаних кроків. Ref замінюються стабільними селекторами.

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
npx wdio session close
```

`open firefox`, `open edge` та `open safari` приймають ту саму URL-адресу. Інші цілі, знімки, `exec`, експорт і призупинений запуск тестів описано на окремих сторінках цього розділу.

## Цей розділ

| Сторінка | Для чого використовувати |
| --- | --- |
| [Цілі](/docs/session/targets) | Браузери, Android, iOS, десктоп, Electron, Tauri, Dioxus та хмарні пристрої, включно з демо-застосунком у Chrome, Android та Electron |
| [Знімки та ref](/docs/session/snapshots) | Що є на екрані, і ref, на які ви натискаєте |
| [Виконання коду](/docs/session/exec) | `exec`, перевірки та візуальні перевірки |
| [Експорт тесту](/docs/session/export) | Специфікації, page objects та `.wdio/helpers` |
| [Налагодження тесту](/docs/session/debug) | `wdio run --debug=agent` та `wdio repl --session` |
| [Команди](/docs/session-commands) | Усі дії та прапорці |

## Усунення несправностей

| Повідомлення | Що робити |
| --- | --- |
| `SESSION_EXISTS` | Сесія з такою назвою вже запущена. Використайте `-s` з іншою назвою або `open --replace`. |
| `REF_STALE` / `REF_NOT_FOUND` | Знову виконайте `snapshot` і використайте ref із цього виводу. |
| `NOT_EDITABLE` | Ціль `fill` не є редагованим полем і не містить всередині єдиного редагованого поля (або за `aria-controls`/`aria-owns`/label). Виконайте `snapshot --scope <target>` і заповніть ref поля. |
| `MISSING_DEPENDENCY` | Встановіть пакет, названий у помилці, або виконайте `wdio session doctor <target>`. |
| `MISSING_APPIUM_DRIVER` | Виконайте рядок `npx appium driver install …` з помилки. |
| `MISSING_CREDENTIALS` | Експортуйте названі змінні. Doctor ніколи не виводить їхні значення. |
| `Session closed from wdio session` | Сесію налагодження було закрито. Використовуйте resume замість close, якщо тест має продовжитися. |

Коди виходу: 0 — успіх, 1 — дія не вдалася, 2 — неправильне використання, 3 — відсутня залежність або облікові дані, 4 — немає сесії з такою назвою.

## Наступні кроки

- [Цілі](/docs/session/targets) — відкрийте браузер, застосунок Android або iOS, або вікно Electron
- [WebdriverIO для агентів програмування](/docs/ai-agents) — навичка, документація та правила проєкту
- [Команди wdio session](/docs/session-commands) — усі дії та прапорці
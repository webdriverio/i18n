---
id: session
title: wdio session
description: Керуйте браузером, мобільним або десктопним застосунком із командного рядка за допомогою коротких команд wdio session, а потім експортуйте кроки як тест.
---

`wdio session` підтримує одну сесію WebdriverIO активною протягом багатьох коротких команд оболонки. Використовуйте його, щоб досліджувати UI, перевіряти зміни та перетворювати кроки, які спрацювали, на тест. Він є частиною `@wdio/cli` (WebdriverIO v10).

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session snapshot --interactive
npx wdio session click e3
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio session close
```

Сесія має назву `default`. Передавайте `-s <name>` лише тоді, коли вам потрібні дві сесії одночасно. Сторінка [цілей](/docs/session/targets) керує одним тестовим застосунком Expo у видимому вікні Chrome та у вікні Electron, обидва в десктопному розмірі. Команди Android та iOS для того самого застосунку наведено на цій сторінці.

## Встановлення {#install}

`wdio session` є частиною WebdriverIO CLI. `npx wdio` встановлює пакет [`wdio`](https://www.npmjs.com/package/wdio) без області видимості та запускає цей CLI. Вам не потрібно встановлювати `@wdio/session` самостійно.

```sh
npx wdio session --help
npx wdio session click --help
```

`--help` виводить робочий процес, дії за групами, глобальні прапорці та коди виходу. `<action> --help` виводить аргументи, прапорці, платформи, приклади та пов'язані дії для цієї дії. Той самий текст наведено на сторінці [команд](/docs/session-commands). Навичка агента містить лише основний цикл і відсилає агентів до `--help` щодо решти, тому вона не застаріває, коли CLI змінюється.

Створіть каркас проєкту за допомогою:

```sh
npm init wdio@latest
```

Погодьтеся на «Set up coding agent support», щоб записати `.agents/skills/wdio-session/SKILL.md`, розділ у `AGENTS.md` та запис `.wdio/session/` у gitignore. Встановіть навичку пізніше за допомогою:

```sh
npx wdio session skill --install .
```

`npx wdio session doctor` перевіряє Node.js, браузер, Appium, SDK та облікові дані хмарних сервісів. `doctor <target>` перевіряє лише те, що потрібно цій цілі. Процес завершується з кодом 1, якщо перевірка не пройшла.

## Відкрийте сторінку та взаємодійте з нею {#open-a-page-and-act-on-it}

Відкрийте Chrome у режимі headless (додайте `--headed`, щоб показати вікно). `open` виводить інтерактивні елементи сторінки:

```sh
npx wdio session open chrome http://localhost:3000
```

Елемент виглядає як `button "Add to cart" [ref=e3]`. Використовуйте цей ref. Кожна дія повідомляє, що вона змінила на сторінці, з refs для нових елементів, тому окремий `snapshot` потрібен рідко:

```sh
npx wdio session click e3
npx wdio session exec -e "await expect($('aria/Cart (1)')).toBeDisplayed()"
```

`open firefox`, `open edge` та `open safari` приймають той самий URL. Chrome, Firefox та Edge завантажуються під час першого використання, якщо вони не встановлені. Локальний Safari потребує macOS. Хмарний або віддалений Safari працює з будь-якого хоста.

### Android {#android}

Android та iOS працюють через Appium 3. `doctor android` повідомляє про відсутній сервер або драйвер разом із командою встановлення.

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`. Нативні десктопні застосунки: `open macos --bundle-id com.example.shop` та `open windows --app Root`.

### Electron {#electron}

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

`open tauri ./my-app` та `open dioxus ./my-app` потребують наявності свого драйвера в `PATH`. У Linux без `DISPLAY` або `WAYLAND_DISPLAY` встановіть Xvfb або weston.

## Спостереження та refs {#observation-and-refs}

| Команда | Для чого використовувати |
| --- | --- |
| `snapshot --interactive` | Елементи, з якими можна взаємодіяти, кожен із ref |
| `snapshot --compact` | Те саме дерево без безіменних порожніх обгорток |
| `snapshot --urls` | Адреси посилань для кожного посилання |
| `find "Add to cart"` | Рядок зі свіжого знімка |
| `diff`, `snapshot --diff` | Що змінилося з часу попереднього знімка |
| `screenshot` | Макет. Пропустіть його, якщо знімок відповідає на питання |
| `pdf` | PDF поточної сторінки (`pdf report.pdf`). Сесії BiDi друкують у режимах headed та headless |
| `source` | HTML сторінки або нативний XML |

Refs беруться з останнього знімка. Після навігації зробіть знімок знову. Застарілий ref завершується помилкою `REF_STALE`. Невідомий ref завершується помилкою `REF_NOT_FOUND`.

## `exec` {#exec}

`exec` виконує код WebdriverIO. Завжди використовуйте `await` для команд. `$` повертає один елемент і викидає помилку, якщо його немає. Синхронного режиму та `browser.element` немає.

```sh
npx wdio session exec -e "await browser.getTitle()"
npx wdio session <<'JS'
await $('aria/Cart (1)').waitForDisplayed()
JS
```

Розміщуйте перевірки в `exec` за допомогою `expect-webdriverio`. Використовуйте `visual check <tag>` (потребує `@wdio/visual-service`), коли питання полягає в тому, як виглядає екран.

## Експорт {#export}

`export` записує специфікацію із записаних кроків. Refs замінюються на стабільні селектори.

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
npx wdio session close
```

`open firefox`, `open edge` та `open safari` приймають той самий URL. Інші цілі, знімки, `exec`, експорт та призупинений запуск тесту описано на окремих сторінках цього розділу.

## Цей розділ {#this-section}

| Сторінка | Для чого використовувати |
| --- | --- |
| [Цілі](/docs/session/targets) | Браузери, Android, iOS, десктоп, Electron, Tauri, Dioxus та хмарні пристрої, включно з демонстраційним застосунком у Chrome, Android та Electron |
| [Знімки та refs](/docs/session/snapshots) | Що відображається на екрані та refs, на які ви клацаєте |
| [Виконання коду](/docs/session/exec) | `exec`, перевірки та візуальні перевірки |
| [Експорт тесту](/docs/session/export) | Специфікації, page objects та `.wdio/helpers` |
| [Налагодження тесту](/docs/session/debug) | `wdio run --debug=agent` та `wdio repl --session` |
| [Команди](/docs/session-commands) | Усі дії та прапорці |

## Усунення несправностей {#troubleshooting}

| Повідомлення | Що робити |
| --- | --- |
| `SESSION_EXISTS` | Сесія з такою назвою вже запущена. Використайте `-s` з іншою назвою або `open --replace`. |
| `REF_STALE` / `REF_NOT_FOUND` | Знову виконайте `snapshot` і використайте ref з цього виводу. |
| `NOT_EDITABLE` | Ціль `fill` не є редагованим полем і не містить усередині єдиного редагованого поля (або за `aria-controls`/`aria-owns`/label). Виконайте `snapshot --scope <target>` і заповніть ref поля. |
| `MISSING_DEPENDENCY` | Встановіть пакет, названий у помилці, або виконайте `wdio session doctor <target>`. |
| `MISSING_APPIUM_DRIVER` | Виконайте рядок `npx appium driver install …` з помилки. |
| `MISSING_CREDENTIALS` | Експортуйте названі змінні. Doctor ніколи не виводить їхні значення. |
| `Session closed from wdio session` | Сесію налагодження було закрито. Використовуйте resume замість close, якщо тест має продовжитися. |

Коди виходу: 0 — успіх, 1 — дія не вдалася, 2 — неправильне використання, 3 — відсутня залежність або облікові дані, 4 — немає сесії з такою назвою.

## Наступні кроки {#next-steps}

- [Цілі](/docs/session/targets) — відкрийте браузер, застосунок Android або iOS чи вікно Electron
- [WebdriverIO для агентів програмування](/docs/ai-agents) — навичка, документація та правила проєкту
- [Команди wdio session](/docs/session-commands) — усі дії та прапорці
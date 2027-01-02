---
id: debug
title: Налагодження тесту за допомогою сесії
description: Призупиніть невдалий запуск WebdriverIO та дослідіть його за допомогою wdio session, а потім відновіть або закрийте його.
---

`wdio run --debug=agent` призупиняє воркер на `await browser.debug()` та після невдалого тесту, а також збільшує тайм-аут фреймворку до 24 годин. Призупинення охоплює як тести Mocha, так і кроки Cucumber. Запуск виводить назву сесії (`debug-0-0` для першого воркера):

```sh
npx wdio run wdio.conf.ts --debug=agent
npx wdio session -s debug-0-0 snapshot
npx wdio session -s debug-0-0 exec -e "await browser.getTitle()"
npx wdio session -s debug-0-0 resume
```

`close` для цієї сесії завершує призупинений тест невдачею з повідомленням `Session closed from wdio session`. Використовуйте resume, коли тест має продовжитися. Використовуйте close, коли хочете, щоб запуск завершився невдачею в місці призупинення.

`browser.debug()` без `--debug=agent` і надалі відкриває [REPL](/docs/repl) всередині тесту. `--debug=agent` — це спосіб, який дозволяє іншому процесу, зокрема агенту для написання коду, керувати призупиненим воркером за допомогою `wdio session`.

## Підключення REPL {#attach-a-repl}

`wdio repl --session <name>` підключається до вже відкритої сесії та залишає її запущеною після виходу:

```sh
npx wdio session open chrome https://webdriver.io
npx wdio repl --session default
```

Кожен рядок REPL виконується як `wdio session exec`. `.exit` виводить `Detached from "default" (still running)`.

## Doctor {#doctor}

`npx wdio session doctor` перевіряє Node.js, браузер, Appium, SDK та облікові дані хмарних сервісів перед відкриттям сесії. `doctor <target>` перевіряє лише те, що потрібно для цієї цілі. Процес завершується з кодом 1, якщо перевірка не пройшла. Сесія, яка ще запускається, залишається без змін. Сесія, процес якої вже не існує, видаляється.

## Усунення несправностей {#troubleshooting}

| Повідомлення | Що робити |
| --- | --- |
| `Session closed from wdio session` | Ви закрили сесію налагодження. Використовуйте `resume`, коли тест має продовжитися. |
| Немає сесії `debug-0-0` | Запуск ще не призупинився або використав інший ідентифікатор воркера. `wdio session list` виводить назви. |
| Призупинення не відбувається | Команда має бути `wdio run --debug=agent`. Успішний тест не призупиняється, якщо він не викликає `browser.debug()`. |

## Наступні кроки {#next-steps}

- [Налагодження](/docs/debugging) — `browser.debug()`, точки зупину та нестабільні тести
- [REPL](/docs/repl) — інтерактивна оболонка
- [wdio session](/docs/session) — відкриття сесії, не прив'язаної до запуску тестів
---
id: devtools
title: DevTools
description: "Визуализируйте, контролируйте и исследуйте запуски тестов в браузерном интерфейсе отладки, который работает с WebdriverIO, Nightwatch.js и Selenium WebDriver."
---

DevTools помогает выяснить, почему падает сквозной (end-to-end) тест. Во время выполнения тестов он показывает на живой панели скриншот, страницу, сетевые запросы и вывод консоли для каждого шага, а также сохраняет те же данные в воспроизводимых trace-файлах для сбоев в CI. Он работает с **WebdriverIO**, **Nightwatch.js**, **Selenium WebDriver** (с любым раннером) и **Python Selenium** — как в браузерах, так и в приложениях Appium.

## Возможности {#what-it-provides}

- **Выборочный перезапуск тестов** — нажмите на любой тест-кейс или набор тестов, чтобы мгновенно выполнить его повторно ([подробнее](/docs/devtools/wdio/interactive-test-rerunning))
- **Сохранение и перезапуск (сравнение)** — сделайте снимок падающего теста, перезапустите его и сравните два запуска бок о бок с выравниванием по командам ([подробнее](/docs/devtools/wdio/preserve-and-rerun))
- **Визуальная отладка** — смотрите живой предпросмотр браузера с автоматическими скриншотами после каждой команды
- **Отслеживание выполнения** — просматривайте подробные логи команд с временными метками и результатами
- **Мониторинг сети и консоли** — исследуйте вызовы API и логи JavaScript ([сеть](/docs/devtools/wdio/network-logs) · [консоль](/docs/devtools/wdio/console-logs))
- **Переход к коду** — переходите прямо к исходным файлам тестов с помощью TestLens ([подробнее](/docs/devtools/wdio/testlens))
- **Запись сессий** — непрерывное видео браузера в формате `.webm` для каждой сессии ([подробнее](/docs/devtools/wdio/screencast))
- **Мобильные устройства** — сессии Appium (мобильный браузер, нативные и гибридные приложения) в живом режиме и режиме трассировки ([подробнее](/docs/devtools/mobile))
- **Режим трассировки** — headless-режим захвата, создающий переносимый артефакт `trace.zip` для офлайн-воспроизведения или использования агентами ([подробнее](/docs/devtools/wdio/trace-mode))

## Как это работает {#how-it-works}

1. Запустите тесты как обычно
2. DevTools автоматически откроет окно браузера по адресу `http://localhost:3000`
3. Интерфейс в реальном времени показывает иерархию тестов, предпросмотр браузера, временную шкалу команд и логи
4. После завершения тестов нажмите на любой тест, чтобы перезапустить его; перезапуск выполняется в новом процессе тестирования и транслируется в то же окно панели

## Выберите свой фреймворк {#choose-your-framework}

- **[WebdriverIO](/docs/devtools/wdio)**: `@wdio/devtools-service` отлаживает тесты WebdriverIO, запущенные с Mocha, Jasmine или Cucumber, в браузерах и приложениях Appium.
- **[Nightwatch](/docs/devtools/nightwatch)**: `@wdio/nightwatch-devtools` отлаживает тесты Nightwatch.js в браузерах и приложениях Appium без каких-либо изменений в ваших тестах.
- **[Selenium](/docs/devtools/selenium)**: `@wdio/selenium-devtools` отлаживает тесты Selenium WebDriver на JavaScript, запущенные с Mocha, Jest, Cucumber или в виде обычного скрипта.
- **[Python Selenium](/docs/devtools/selenium)**: `selenium-devtools-py` отлаживает тесты Python Selenium, запущенные с pytest или в виде обычного скрипта (см. вкладки Python).

Чтобы открыть trace-файл, выполните `show-trace`. Эта команда поставляется с каждым адаптером и с `@wdio/devtools-backend` — сервером, на котором работает панель ([Trace Player](/docs/devtools/trace-player)).

## Отладка падающего теста {#debug-a-failing-test}

Пошаговые руководства по поиску причины падения теста — на вашей машине, в случае нестабильного (flaky) теста или только в CI: [WebdriverIO](/docs/devtools/debug-webdriverio-tests), [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript и Python) и [Nightwatch](/docs/devtools/debug-nightwatch-tests).
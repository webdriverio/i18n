---
id: debug-selenium-tests
title: Отладка тестов Selenium
description: "Отлаживайте тесты Selenium WebDriver на JavaScript или Python с pytest, воспроизводя для каждой команды страницу, скриншот, сетевые запросы и вывод консоли — на своей машине и в CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Упавший тест Selenium даёт вам стек вызовов, например `NoSuchElementException` или истёкшее ожидание, но не показывает, как выглядела страница, какой запрос завершился ошибкой или что было в консоли браузера в тот момент. [WebdriverIO DevTools](/docs/devtools) записывает всё это для каждой команды WebDriver в тесте Selenium — на JavaScript (Mocha, Jest, Cucumber или обычный скрипт) и Python (pytest или обычный скрипт). Используйте **live-режим**, чтобы наблюдать за упавшим тестом, изучать каждый шаг и перезапускать его на своей машине, и **режим трассировки** (trace mode), чтобы сохранять воспроизводимый файл для каждого падения в CI. Вам не нужно переписывать тесты или переходить на WebdriverIO.

## Отладка упавшего теста Selenium на Python с pytest {#debug-a-failing-selenium-test-in-python-with-pytest}

Пользователи Python устанавливают `selenium-devtools-py` из PyPI, а не npm-пакет `@wdio/selenium-devtools`. Весь цикл состоит из трёх команд, а ваши тестовые файлы остаются без изменений:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
pytest --devtools tests/test_login.py
```

`--devtools` открывает панель во время выполнения тестов. В CI вместо этого добавьте `--devtools-trace-granularity test --devtools-trace-policy retain-on-failure`, чтобы сохранять воспроизводимую трассировку каждого упавшего теста. Выберите **Python** на вкладках ниже, чтобы узнать подробности каждого шага.

## Настройка DevTools {#set-up-devtools}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Установите адаптер:

```sh
npm install @wdio/selenium-devtools --save-dev
```

Импортируйте его в начале тестового файла. В Mocha, Jest и Cucumber эта одна строка — вся настройка; адаптер сам находит раннер и его тесты.

```js title="test/login.test.js"
import '@wdio/selenium-devtools'
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'

describe('login', function () {
    let driver

    before(async function () {
        driver = await new Builder().forBrowser('chrome').build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('logs in with valid credentials', async function () {
        await driver.get('https://the-internet.herokuapp.com/login')
        await driver.findElement(By.id('username')).sendKeys('tomsmith')
        await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
        await driver.findElement(By.css('button[type="submit"]')).click()
        const flash = await driver.wait(until.elementLocated(By.id('flash')), 10000)
        assert.match(await flash.getText(), /You logged into a secure area/)
    })
})
```

Адаптеру требуется Node.js 22.23.4+, 24.22.1+ или 26.15.1+ и `selenium-webdriver` 4.8 или новее. Настройка для Jest, Cucumber и обычных скриптов описана на странице [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
<TabItem value="python" label="Python">

Установите адаптер, а затем один раз — бэкенд панели:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
```

При использовании pytest в тестовые файлы ничего добавлять не нужно. Это обычный тест Selenium:

```python title="tests/test_login.py"
import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


@pytest.fixture
def driver():
    driver = webdriver.Chrome()
    yield driver
    driver.quit()


def test_login(driver):
    driver.get("https://the-internet.herokuapp.com/login")
    driver.find_element(By.ID, "username").send_keys("tomsmith")
    driver.find_element(By.ID, "password").send_keys("SuperSecretPassword!")
    driver.find_element(By.CSS_SELECTOR, 'button[type="submit"]').click()
    flash = WebDriverWait(driver, 10).until(EC.visibility_of_element_located((By.ID, "flash")))
    assert "You logged into a secure area" in flash.text
```

Адаптеру требуется Python 3.10+, `selenium>=4.44` и Node.js 22.23.4+, 24.22.1+ или 26.15.1+ в `PATH`, поскольку бэкенд панели — это приложение на Node. Настройка для обычных скриптов описана на странице [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
</Tabs>

## Отладка упавшего теста на своей машине {#debug-a-failing-test-on-your-machine}

Запустите падающий тест:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx mocha --timeout 60000 test/login.test.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools tests/test_login.py
```

</TabItem>
</Tabs>

Панель DevTools открывается в новом окне браузера и заполняется по мере выполнения теста. Когда запуск завершится:

1. Выберите упавший тест на боковой панели. Список **Actions** показывает его команды WebDriver в порядке выполнения, а упавшая команда отмечена.
2. Выберите команду. Панель браузера показывает страницу в том состоянии, в котором она была после этой команды, поэтому вы видите, был ли ожидаемый элемент на месте, скрыт или перекрыт.
3. Используйте нижние вкладки, чтобы найти причину:

| Что вы хотите узнать | Где смотреть |
| --- | --- |
| Ошибку и строку, которая её вызвала | **Errors**, затем **Source**, чтобы увидеть код теста |
| С какими аргументами была вызвана выбранная команда и что она вернула | **Log** |
| Завершился ли вызов API ошибкой или вернул что-то неожиданное | **Network**, затем выберите запрос, чтобы увидеть его заголовки, статус и тайминги |
| Записало ли приложение ошибку в лог или выбросило исключение | **Console** |

4. Исправьте тест или приложение, затем нажмите ▶ в строке теста, чтобы перезапустить только этот тест. Перезапуск стартует в новом процессе, поэтому выполняется уже отредактированный код, а результаты выводятся в то же окно.

Проверки (assertions) — из `node:assert` в JavaScript и обычный `assert` в pytest — отображаются отдельными строками с ожидаемым и фактическим значениями, поэтому неверное значение видно в списке рядом с командами, которые его прочитали.

## Отладка теста, который проходит локально, но падает в CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

В CI нет экрана, на котором можно открыть панель, поэтому вместо этого записывайте трассировку и сохраняйте только упавшие тесты.

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Настройте адаптер один раз в модуле, который импортируют ваши тестовые файлы, и включайте режим трассировки только в CI:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure'
    })
}
```

В каждом тестовом файле импортируйте этот модуль вместо `@wdio/selenium-devtools`:

```js title="test/login.test.js"
import './devtools.js'
import { Builder, By, until } from 'selenium-webdriver'
// ... the rest of the test as above
```

Модуль выполняется один раз, сколько бы тестовых файлов его ни импортировало, и до создания первого драйвера — именно в этот момент адаптер считывает свои параметры.

</TabItem>
<TabItem value="python" label="Python">

Передайте параметры трассировки в командной строке CI. Указание гранулярности или политики само по себе включает режим трассировки:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

</TabItem>
</Tabs>

Трассировки записываются в папку `test-results/` рядом с тестовыми файлами. Успешный тест ничего не записывает, поэтому после «зелёного» запуска загружать нечего. Загрузите папки как артефакт сборки. В GitHub Actions:

```yaml title=".github/workflows/test.yml"
      - name: Upload DevTools traces
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v4
        with:
          name: devtools-traces
          path: |
            **/test-results/
            !**/node_modules/**
          if-no-files-found: ignore
```

Чтобы открыть трассировки, скачайте артефакт, распакуйте его и выполните:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace test-results/
```

</TabItem>
</Tabs>

[Проигрыватель трассировок](/docs/devtools/trace-player) показывает список всех тестов с их результатами, упавшие — первыми. В нём есть те же вкладки, что и в панели, а также перемещение по истории DOM, вкладка **A11y** и наложение элементов, позволяющее скопировать рабочий локатор любого элемента, с которым взаимодействовал тест, и прокручиваемая лента кадров запуска. Чтобы открыть трассировку без установки чего-либо, перетащите папку на [trace.webdriver.io](https://trace.webdriver.io); файл читается во вкладке вашего браузера и никуда не загружается.

По умолчанию трассировки маскируют поля паролей и заголовки `Authorization`, `Cookie` и `Set-Cookie`. Перед тем как делиться трассировкой, добавьте [секреты](/docs/devtools/dashboard#secret-redaction) для других значений, например API-токенов: параметр `secrets` в JavaScript, `--devtools-secret-env <NAME>` в pytest.

## Отладка нестабильного теста {#debug-a-flaky-test}

Нестабильный (flaky) тест падает в одном запуске и проходит в следующем. Сравнивайте два запуска, а не читайте два лога рядом.

На своей машине наведите курсор на строку упавшего теста и нажмите значок с жуком и кнопкой воспроизведения рядом с ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) сохраняет упавший запуск, перезапускает тест и открывает вкладку **Compare**, где оба запуска выровнены покомандно, включая их консоль и сеть. Первая команда, на которой они расходятся, подсвечивается. Это работает одинаково для JavaScript и Python.

В CI перезапускайте упавшие тесты и сохраняйте трассировку каждого теста, которому понадобился повтор:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Измените политику в `test/devtools.js` из предыдущего раздела:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure-and-retries'
    })
}
```

Затем запустите Mocha с повторами:

```sh
npx mocha --retries 1 --timeout 60000 test/
```

Каждая попытка записывается в собственную папку, а у повтора есть суффикс `-retry1`, поэтому вы можете открыть упавшую попытку рядом с успешной. Сохранение с учётом повторов проверено с Mocha; остальные политики перечислены в разделе [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy).

</TabItem>
<TabItem value="python" label="Python">

Адаптер Python не знает, какую по счёту попытку теста он записывает, поэтому политики с учётом повторов ведут себя как `retain-on-failure`: тест, который упал, а затем прошёл при повторе, не сохраняется. Чтобы поймать нестабильность в CI, сохраняйте трассировки всех тестов в тех запусках, где вы её отслеживаете:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy on tests/
```

</TabItem>
</Tabs>

## Передача падения ИИ-агенту для программирования {#hand-a-failure-to-a-coding-agent}

Каждая трассировка содержит `transcript.md` — сводку в формате Markdown по командам теста с их селекторами, значениями и ошибками. Укажите агенту трассировку упавшего теста и попросите сначала прочитать `transcript.md`, или нажмите **Copy** на вкладке **Transcript** в проигрывателе, чтобы вставить транскрипт и ошибки падения в чат.

## Устранение неполадок {#troubleshooting}

**`Chrome binary not found. Open manually: <url>`** (JavaScript). Адаптер не смог найти Chrome, чтобы открыть в нём окно панели. Запуск продолжается; откройте выведенный URL в любом браузере.

**Окно панели пытается открыться в CI.** Используйте в CI режим трассировки, как показано выше. Чтобы сохранить live-режим без окна, задайте `openUi: false` в `DevTools.configure()` (JavaScript) или `DEVTOOLS_OPEN=0` (Python).

**Запуск на Python ничего не записывает.** Запись включается явно: передайте `--devtools` или `--devtools-trace` либо задайте `devtools = true` в конфигурации pytest. Убедитесь, что Node.js находится в `PATH`, так как бэкенд нужен и в режиме трассировки, и выполните `selenium-devtools backend-path`, чтобы проверить, установлен ли бэкенд.

**Для одного теста отображаются две строки.** `DevTools.startTest()` и `DevTools.endTest()` предназначены только для обычных скриптов. В Mocha, Jest или Cucumber адаптер уже знает, где начинается и заканчивается каждый тест; удалите эти вызовы.

## Дальнейшие шаги {#next-steps}

- [Selenium DevTools](/docs/devtools/selenium): все параметры для JavaScript и Python, а также настройка для Jest, Cucumber и обычных скриптов.
- [Trace Mode](/docs/devtools/wdio/trace-mode): что содержит трассировка и как работают гранулярность и политика хранения.
- [Trace Player](/docs/devtools/trace-player): вкладки проигрывателя, сочетания клавиш и ссылки для общего доступа.
- [Mobile Testing](/docs/devtools/mobile): отладка тестов Appium на Android и iOS.
- [Allure Integration](/docs/devtools/allure): прикрепление трассировок к отчёту Allure.
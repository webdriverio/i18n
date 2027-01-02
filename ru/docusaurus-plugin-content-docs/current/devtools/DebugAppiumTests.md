---
id: debug-appium-tests
title: Отладка тестов Appium
description: "Записывайте прогон теста Appium шаг за шагом — со скриншотом и деревом элементов приложения после каждого шага, изменяющего экран, — и воспроизводите его после падения на Android и iOS, на своей машине и в CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Упавший тест Appium выдаёт ошибку, например `NoSuchElementError` или истёкшее ожидание, но не показывает, что было на экране и какие элементы на нём находились в тот момент. [WebdriverIO DevTools](/docs/devtools) записывает прогон теста Appium шаг за шагом: каждую команду с её аргументами и результатом, а после каждой команды, которая может изменить экран (нажатие, ввод текста, свайп), — скриншот и, в нативном приложении, дерево элементов, которое было у приложения в этот момент. Вы воспроизводите запись после прогона и можете понять, почему тест упал, не запуская его повторно. Это работает с WebdriverIO, Selenium (JavaScript), Nightwatch и Python с клиентом Appium, на Android и iOS, для нативных приложений, гибридных приложений и мобильных браузеров. Всё работает на вашей машине и в вашем CI, а запись — это файл, который остаётся у вас.

## Что содержит запись {#what-a-recording-contains}

| Сессия | Каждый шаг содержит |
| --- | --- |
| **Нативное приложение** | команду, её скриншот, а также дерево элементов и дерево доступности, прочитанные из page source приложения |
| **Мобильный браузер** (Chrome на Android, Safari на iOS) | команду, её скриншот, DOM страницы, консоль и сетевые запросы |
| **Гибридное приложение** | нативные шаги — как для приложения. В WebdriverIO шаги в webview — как для страницы, без данных об элементах на каждом шаге; остальные адаптеры записывают шаги в webview как нативные |

У нативного приложения нет DOM и консоли, а Appium не отдаёт сетевые события. Чтобы получить список запросов нативного Android-приложения, добавьте плагин appium-interceptor, как описано в разделе [Сеть нативного приложения](/docs/devtools/mobile#native-app-network). На странице [Мобильное тестирование](/docs/devtools/mobile) приведён полный список того, что захватывает каждый адаптер.

## Настройка DevTools {#set-up-devtools}

Приведённая ниже настройка записывает в **режиме трассировки** (trace mode): для каждого теста создаётся одна воспроизводимая трасса, а сохраняются только упавшие тесты (Nightwatch создаёт одну трассу на сессию и сохраняет их все). Именно в режиме трассировки нативные шаги получают своё дерево элементов. Запустите Appium как обычно; в примерах предполагается, что он слушает `127.0.0.1:4723`.

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npm install @wdio/devtools-service --save-dev
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    hostname: '127.0.0.1',
    port: 4723,
    capabilities: [{
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:app': '/path/to/app.apk',
        'wdio:enforceWebDriverClassic': true
    }],
    services: [
        ['devtools', { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }]
    ]
}
```

`'wdio:enforceWebDriverClassic': true` необходим, потому что поддержка BiDi в Appium реализует не все команды, которые использует DevTools. Все опции описаны на странице [WebdriverIO DevTools](/docs/devtools/wdio).

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npm install @wdio/selenium-devtools --save-dev
```

Настройте адаптер в модуле, который ваши тестовые файлы импортируют до создания драйвера:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
    mode: 'trace',
    traceGranularity: 'test',
    tracePolicy: 'retain-on-failure'
})
```

```js title="test/app.test.js"
import './devtools.js'
import { Builder, By } from 'selenium-webdriver'

describe('app', function () {
    let driver

    before(async function () {
        driver = await new Builder()
            .usingServer('http://127.0.0.1:4723')
            .withCapabilities({
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            })
            .build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('opens the login screen', async function () {
        await driver.findElement(By.xpath('//*[@content-desc="Login"]')).click()
    })
})
```

Mocha, Jest и Cucumber работают без дополнительной настройки. Все опции описаны на странице [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
    selenium: {
        start_process: false,
        use_appium: true,
        host: '127.0.0.1',
        port: 4723,
        default_path_prefix: ''
    },
    test_settings: {
        default: {
            desiredCapabilities: {
                browserName: null,
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            },
            globals: nightwatchDevtools({ mode: 'trace', bidi: false })
        }
    }
}
```

Для нативного приложения укажите `browserName: null`, иначе Nightwatch подставит Firefox. Эта настройка создаёт одну трассу на сессию; трассы для каждого теста и политики хранения описаны в разделе [Отладка тестов Nightwatch](/docs/devtools/debug-nightwatch-tests). Все опции описаны на странице [Nightwatch DevTools](/docs/devtools/nightwatch).

</TabItem>
<TabItem value="python" label="Python">

```sh
pip install selenium-devtools-py Appium-Python-Client
selenium-devtools install-backend
```

В pytest в тестовые файлы ничего добавлять не нужно. Обычный тест Appium:

```python title="tests/test_app.py"
import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy


@pytest.fixture
def driver():
    options = UiAutomator2Options()
    options.app = "/path/to/app.apk"
    driver = webdriver.Remote("http://127.0.0.1:4723", options=options)
    yield driver
    driver.quit()


def test_open_login(driver):
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Login").click()
```

Опции трассировки передаются в командной строке, как показано в следующем разделе. Адаптеру нужны Python 3.10+ и Node.js в `PATH` для записи трасс. Все опции описаны на странице [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
</Tabs>

Для iOS используйте `'appium:automationName': 'XCUITest'` и `.app` или bundle id вашего приложения. Настройка устройств, версии драйверов и Appium 3 или 4 описаны в разделе [Предварительные требования](/docs/devtools/mobile#prerequisites).

## Пошаговое воспроизведение упавшего теста Appium {#replay-a-failed-appium-test-step-by-step}

Запустите падающий тест:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx wdio run wdio.conf.ts --spec test/specs/app.e2e.ts
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx mocha --timeout 120000 test/app.test.js
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx nightwatch tests/app.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/test_app.py
```

</TabItem>
</Tabs>

Трасса каждого упавшего теста записывается в папку `test-results/`: рядом с конфигурацией WebdriverIO (или внутри `outputDir`, если он задан), а для остальных адаптеров — рядом с тестовыми файлами. Для примеров выше откройте её в проигрывателе трасс из корня проекта:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx show-trace test/test-results/
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx show-trace tests/test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace tests/test-results/
```

</TabItem>
</Tabs>

Проигрыватель показывает запись в рамке того устройства, на котором она была сделана:

![A test of Android's Clock app in the trace player: the test's Appium commands on the left, the phone's screen in the middle, and the test code beside it](/img/devtools/mobile-tests.gif)

Далее:

1. Выберите упавший тест. Под ним перечислены его команды Appium в порядке выполнения, а упавшая команда помечена.
2. Переходите по командам или перетаскивайте ползунок на временной шкале под экраном. На экране отображается скриншот, сделанный после выбранной команды. Чтения, ожидания и поиск элементов не делают собственных снимков: они показывают снимок последней команды, которая могла изменить экран. Поэтому ожидание, завершившееся по таймауту, показывает приложение в том состоянии, в котором оно было в начале ожидания, а не в момент его прекращения.
3. Используйте панели у правого края, чтобы найти причину:

| Что вы хотите узнать | Где смотреть |
| --- | --- |
| Ошибку и строку, в которой она возникла | **Errors**, затем **Source**, чтобы увидеть код теста |
| Был ли искомый элемент на экране и под каким id или label | **A11y** — дерево элементов приложения на момент выбранной команды |
| С какими аргументами была вызвана команда и что она вернула | **Log** |
| Какие запросы делало приложение (мобильный браузер или нативное Android-приложение с appium-interceptor) | **Network** |

Если селектор падает с ошибкой «element not found», хотя на скриншоте элемент виден, обычно это значит, что id, label или текст элемента отличаются от селектора; вкладка **A11y** показывает, что приложение действительно предоставляет. Локаторы там записаны в формате Appium, например `android=new UiSelector()…` или `-ios predicate string:…`.

Чтобы открыть трассу без установки чего-либо, перетащите папку на [trace.webdriver.io](https://trace.webdriver.io); файл читается во вкладке вашего браузера и никуда не загружается.

## Воспроизведение теста, который падает только в CI {#replay-a-test-that-fails-only-in-ci}

Та же конфигурация работает в CI, где нельзя открыть окно. Загрузите папки `test-results/` как артефакт сборки и откройте их, как описано выше; с `retain-on-failure` успешный прогон не оставляет ничего для загрузки. В GitHub Actions:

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

Перед тем как делиться трассой, добавьте [секреты](/docs/devtools/dashboard#secret-redaction) для паролей, API-токенов и других значений.

## Отладка нестабильного теста Appium {#debug-a-flaky-appium-test}

Нестабильный (flaky) тест падает при одном прогоне и проходит при следующем — часто потому, что элемент ещё не появился на экране, ещё шла анимация или клавиатура закрывала целевой элемент. Сохраните неудачную попытку вместе с успешной и сравните их шаги.

В WebdriverIO или Selenium с Mocha настройте один повтор упавших тестов и измените политику, чтобы сохранять каждый тест, которому понадобился повтор:

```ts
{ mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
```

Каждая попытка записывается в отдельную папку, у повтора — суффикс `-retry1`. Откройте обе и найдите первый шаг, на котором скриншоты или дерево элементов различаются. Адаптеры для Python и Nightwatch не знают, какую попытку они записывают, поэтому в прогонах, где вы ищете причину нестабильности, сохраняйте все трассы: `--devtools-trace-policy on` в pytest. Конфигурация Nightwatch выше и так сохраняет все трассы.

## Наблюдение за прогоном в реальном времени {#watch-a-run-live}

Уберите `mode: 'trace'` (или опции `--devtools-trace-*` в pytest, передав вместо них `--devtools`), чтобы во время выполнения теста открылась панель DevTools. Она показывает каждую команду и её скриншот по мере выполнения. Дерево элементов для каждого шага записывается только в режиме трассировки.

## Передача падения ИИ-агенту для программирования {#hand-a-failure-to-a-coding-agent}

Каждая трасса содержит `transcript.md` — сводку в формате Markdown с командами теста, их селекторами, значениями и ошибками. Укажите агенту трассу упавшего теста и попросите сначала прочитать `transcript.md` или нажмите **Copy** на вкладке **Transcript** в проигрывателе. Остальная часть настройки описана в разделе [ИИ-агенты](/docs/ai-agents).

## Дальнейшие шаги {#next-steps}

- [Мобильное тестирование](/docs/devtools/mobile): что захватывает каждый адаптер на Android и iOS, сеть нативного приложения и готовые к запуску мобильные примеры.
- [Режим трассировки](/docs/devtools/wdio/trace-mode): все опции трассировки, включая гранулярность и хранение.
- [Проигрыватель трасс](/docs/devtools/trace-player): вкладки проигрывателя, сочетания клавиш и ссылки для общего доступа.
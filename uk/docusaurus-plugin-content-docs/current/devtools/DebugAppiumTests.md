---
id: debug-appium-tests
title: Налагодження тестів Appium
description: "Записуйте запуск тесту Appium крок за кроком, зі знімком екрана та деревом елементів застосунку після кожного кроку, що змінює екран, і відтворюйте його після збою — на Android та iOS, на вашому комп'ютері та в CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Тест Appium, що завершився невдачею, повідомляє про помилку, наприклад `NoSuchElementError` або тайм-аут очікування, але не показує, що було на екрані і які елементи на ньому були в той момент. [WebdriverIO DevTools](/docs/devtools) записує запуск тесту Appium крок за кроком: кожну команду з її аргументами та результатом, а після кожної команди, яка може змінити екран (дотик, введення тексту, свайп), — знімок екрана і, у нативному застосунку, дерево елементів, яке застосунок мав на той момент. Ви відтворюєте запис після запуску, тож можете побачити, чому тест не пройшов, не запускаючи його знову. Це працює з WebdriverIO, Selenium (JavaScript), Nightwatch та Python з клієнтом Appium, на Android та iOS, для нативних застосунків, гібридних застосунків і мобільних браузерів. Це працює на вашому комп'ютері та у вашому CI, а запис — це файл, який ви зберігаєте.

## Що містить запис {#what-a-recording-contains}

| Сесія | Кожен крок містить |
| --- | --- |
| **Нативний застосунок** | команду, її знімок екрана, а також дерево елементів і дерево доступності, прочитані з page source застосунку |
| **Мобільний браузер** (Chrome на Android, Safari на iOS) | команду, її знімок екрана, DOM сторінки, консоль і мережеві запити |
| **Гібридний застосунок** | нативні кроки — як застосунок. У WebdriverIO кроки у webview — як сторінка, без даних про елементи для кожного кроку; інші адаптери записують кроки у webview як нативні |

Нативний застосунок не має DOM чи консолі, а Appium не надає мережевих подій. Щоб отримати список запитів нативного застосунку Android, додайте плагін appium-interceptor, як описано в розділі [Мережа нативного застосунку](/docs/devtools/mobile#native-app-network). На сторінці [Мобільне тестування](/docs/devtools/mobile) є повний перелік того, що фіксує кожен адаптер.

## Налаштування DevTools {#set-up-devtools}

Наведене нижче налаштування записує в **режимі трасування** (trace mode): воно створює одну відтворювану трасу для кожного тесту і зберігає лише тести, що не пройшли (Nightwatch створює одну трасу на сесію і зберігає всі). Саме в режимі трасування нативні кроки отримують своє дерево елементів. Запустіть Appium так, як зазвичай; у прикладах припускається, що він слухає на `127.0.0.1:4723`.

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

`'wdio:enforceWebDriverClassic': true` потрібен, оскільки підтримка BiDi в Appium не реалізує всіх команд, які використовує DevTools. Усі параметри наведено на сторінці [WebdriverIO DevTools](/docs/devtools/wdio).

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npm install @wdio/selenium-devtools --save-dev
```

Налаштуйте адаптер у модулі, який ваші тестові файли імпортують до створення драйвера:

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

Mocha, Jest і Cucumber працюють без додаткового налаштування. Усі параметри наведено на сторінці [Selenium DevTools](/docs/devtools/selenium).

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

Для нативного застосунку встановіть `browserName: null`, інакше Nightwatch підставить Firefox. Так створюється одна траса на сесію; траси для окремих тестів і політики зберігання описано в розділі [Налагодження тестів Nightwatch](/docs/devtools/debug-nightwatch-tests). Усі параметри наведено на сторінці [Nightwatch DevTools](/docs/devtools/nightwatch).

</TabItem>
<TabItem value="python" label="Python">

```sh
pip install selenium-devtools-py Appium-Python-Client
selenium-devtools install-backend
```

У pytest до тестових файлів нічого додавати не потрібно. Звичайний тест Appium:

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

Параметри трасування передаються в командному рядку в наступному розділі. Адаптеру потрібні Python 3.10+ і Node.js у `PATH` для запису трас. Усі параметри наведено на сторінці [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
</Tabs>

Для iOS використовуйте `'appium:automationName': 'XCUITest'` і `.app` або bundle id вашого застосунку. Налаштування пристрою, версії драйверів і Appium 3 або 4 описано в розділі [Передумови](/docs/devtools/mobile#prerequisites).

## Покрокове відтворення тесту Appium, що не пройшов {#replay-a-failed-appium-test-step-by-step}

Запустіть тест, що не проходить:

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

Траса кожного тесту, що не пройшов, записується в папку `test-results/`: поруч із вашою конфігурацією WebdriverIO (або всередині `outputDir`, якщо ви його задали), а для інших адаптерів — поруч із тестовими файлами. З наведеними вище прикладами відкрийте її в програвачі трас із кореня проєкту:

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

Програвач показує запис у рамці пристрою, на якому він виконувався:

![A test of Android's Clock app in the trace player: the test's Appium commands on the left, the phone's screen in the middle, and the test code beside it](/img/devtools/mobile-tests.gif)

Далі:

1. Виберіть тест, що не пройшов. Його команди Appium перелічено під ним у порядку виконання, а та, що завершилася помилкою, позначена.
2. Переходьте між командами або тягніть по часовій шкалі під екраном. Екран показує знімок, зроблений після вибраної команди. Читання, очікування та пошук елементів не створюють власних знімків: вони показують знімок останньої команди, яка могла змінити екран. Тому очікування, що завершилося тайм-аутом, показує застосунок таким, яким він був на початку очікування, а не в момент, коли воно здалося.
3. Використовуйте панелі праворуч, щоб знайти причину:

| Ви хочете дізнатися | Дивіться |
| --- | --- |
| Помилку і рядок, який її спричинив | **Errors**, потім **Source**, щоб побачити код тесту |
| Чи був на екрані елемент, який ви шукали, і з яким id чи label | **A11y** — дерево елементів застосунку на вибраній команді |
| З якими аргументами викликано команду і що вона повернула | **Log** |
| Які запити зробив застосунок (мобільний браузер або нативний застосунок Android з appium-interceptor) | **Network** |

Якщо селектор падає з «element not found», а знімок екрана показує елемент, це зазвичай означає, що id, label або текст елемента відрізняються від селектора; вкладка **A11y** показує, що насправді надає застосунок. Локатори там подано у форматі Appium, наприклад `android=new UiSelector()…` або `-ios predicate string:…`.

Щоб відкрити трасу без встановлення будь-чого, перетягніть папку на [trace.webdriver.io](https://trace.webdriver.io); файл читається у вкладці вашого браузера і нікуди не завантажується.

## Відтворення тесту, що не проходить лише в CI {#replay-a-test-that-fails-only-in-ci}

Та сама конфігурація працює в CI, де не можна відкрити вікно. Завантажте папки `test-results/` як артефакт збірки і відкрийте їх, як описано вище; з `retain-on-failure` успішний запуск не залишає нічого для завантаження. У GitHub Actions:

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

Перш ніж ділитися трасою, додайте [секрети](/docs/devtools/dashboard#secret-redaction) для паролів, API-токенів та інших значень.

## Налагодження нестабільного тесту Appium {#debug-a-flaky-appium-test}

Нестабільний (flaky) тест падає в одному запуску і проходить у наступному — часто тому, що елемент ще не з'явився на екрані, ще тривала анімація або клавіатура перекрила ціль. Збережіть невдалу спробу поруч з успішною і порівняйте їхні кроки.

З WebdriverIO або Selenium під Mocha повторюйте тести, що не пройшли, один раз і змініть політику, щоб зберігати кожен тест, якому знадобився повтор:

```ts
{ mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
```

Кожна спроба записує власну папку, а для повтору додається суфікс `-retry1`. Відкрийте обидві і знайдіть перший крок, на якому знімки екрана або дерево елементів відрізняються. Адаптери Python і Nightwatch не знають, яку спробу вони записують, тому зберігайте всі траси в запусках, де ви шукаєте нестабільність: `--devtools-trace-policy on` у pytest. Наведена вище конфігурація Nightwatch уже зберігає всі траси.

## Спостереження за запуском наживо {#watch-a-run-live}

Приберіть `mode: 'trace'` (або параметри `--devtools-trace-*` у pytest і передайте натомість `--devtools`), щоб відкрити панель DevTools під час виконання тесту. Вона показує кожну команду та її знімок екрана в реальному часі. Дерево елементів для кожного кроку записується лише в режимі трасування.

## Передача збою агенту для програмування {#hand-a-failure-to-a-coding-agent}

Кожна траса містить `transcript.md` — підсумок команд тесту у форматі Markdown із їхніми селекторами, значеннями та помилками. Вкажіть своєму агенту трасу тесту, що не пройшов, і попросіть спершу прочитати `transcript.md`, або натисніть **Copy** на вкладці **Transcript** програвача. Решту цього налаштування описано в розділі [AI-агенти](/docs/ai-agents).

## Наступні кроки {#next-steps}

- [Мобільне тестування](/docs/devtools/mobile): що фіксує кожен адаптер на Android та iOS, мережа нативного застосунку та готові до запуску мобільні приклади.
- [Режим трасування](/docs/devtools/wdio/trace-mode): усі параметри трасування, зокрема деталізація та зберігання.
- [Програвач трас](/docs/devtools/trace-player): вкладки програвача, комбінації клавіш і посилання для поширення.
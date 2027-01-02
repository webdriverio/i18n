---
id: debug-selenium-tests
title: Налагодження тестів Selenium
description: "Налагоджуйте тести Selenium WebDriver на JavaScript або Python з pytest, відтворюючи сторінку, знімок екрана, мережеві запити та вивід консолі для кожної команди — на вашому комп'ютері та в CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Тест Selenium, що падає, дає вам трасування стека, наприклад `NoSuchElementException` або вичерпаний час очікування, але не показує, як виглядала сторінка, який запит завершився помилкою або що повідомляла консоль браузера в той момент. [WebdriverIO DevTools](/docs/devtools) записує все це для кожної команди WebDriver тесту Selenium на JavaScript (Mocha, Jest, Cucumber або звичайний скрипт) і Python (pytest або звичайний скрипт). Використовуйте **live mode**, щоб спостерігати за тестом, що падає, перевіряти кожен крок і перезапускати його на своєму комп'ютері, а **trace mode** — щоб зберігати файл для відтворення кожної помилки в CI. Вам не потрібно переписувати тести або переходити на WebdriverIO.

## Налагодження тесту Selenium, що падає, на Python з pytest {#debug-a-failing-selenium-test-in-python-with-pytest}

Користувачі Python встановлюють `selenium-devtools-py` з PyPI, а не npm-пакет `@wdio/selenium-devtools`. Увесь цикл складається з трьох команд, а ваші тестові файли залишаються без змін:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
pytest --devtools tests/test_login.py
```

`--devtools` відкриває панель під час виконання тестів. У CI натомість додайте `--devtools-trace-granularity test --devtools-trace-policy retain-on-failure`, щоб зберегти трасу для відтворення кожного тесту, що впав. Виберіть **Python** у вкладках нижче, щоб переглянути подробиці кожного кроку.

## Налаштування DevTools {#set-up-devtools}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Встановіть адаптер:

```sh
npm install @wdio/selenium-devtools --save-dev
```

Імпортуйте його на початку тестового файлу. У Mocha, Jest і Cucumber цей один рядок — це все налаштування; адаптер сам знаходить раннер і його тести.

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

Адаптеру потрібні Node.js 22.23.4+, 24.22.1+ або 26.15.1+ і `selenium-webdriver` 4.8 або новіший. Налаштування для Jest, Cucumber і звичайних скриптів описано на сторінці [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
<TabItem value="python" label="Python">

Встановіть адаптер, а потім один раз — бекенд панелі:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
```

У pytest нічого не потрібно додавати до тестових файлів. Це звичайний тест Selenium:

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

Адаптеру потрібні Python 3.10+, `selenium>=4.44` і Node.js 22.23.4+, 24.22.1+ або 26.15.1+ у `PATH`, оскільки бекенд панелі — це застосунок Node. Налаштування для звичайних скриптів описано на сторінці [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
</Tabs>

## Налагодження тесту, що падає, на вашому комп'ютері {#debug-a-failing-test-on-your-machine}

Запустіть тест, що падає:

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

Панель DevTools відкривається в новому вікні браузера й заповнюється під час виконання тесту. Коли запуск завершиться:

1. Виберіть тест, що впав, на бічній панелі. Список **Actions** показує його команди WebDriver у порядку виконання, а команда, що завершилася помилкою, позначена.
2. Виберіть команду. Панель браузера показує сторінку такою, якою вона була після цієї команди, тож ви бачите, чи був елемент, на який ви чекали, присутній, прихований або перекритий.
3. Використовуйте нижні вкладки, щоб знайти причину:

| Ви хочете дізнатися | Дивіться |
| --- | --- |
| Помилку та рядок, який її викликав | **Errors**, потім **Source**, щоб побачити код тесту |
| З якими аргументами було викликано вибрану команду та що вона повернула | **Log** |
| Чи завершився API-виклик помилкою або повернув щось неочікуване | **Network**, потім виберіть запит, щоб переглянути його заголовки, статус і час |
| Чи записав застосунок помилку в журнал або викинув виняток | **Console** |

4. Виправте тест або застосунок, потім натисніть ▶ у рядку тесту, щоб перезапустити лише цей тест. Перезапуск стартує новий процес, тож виконується ваш відредагований код, а результати з'являються в тому самому вікні.

Перевірки (assertions) — з `node:assert` у JavaScript і звичайний `assert` у pytest — відображаються окремими рядками з очікуваним і фактичним значеннями, тож неправильне значення видно у списку поруч із командами, які його прочитали.

## Налагодження тесту, який проходить локально, але падає в CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

У CI немає екрана, на якому можна відкрити панель, тому натомість запишіть трасу й зберігайте лише тести, що впали.

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Налаштуйте адаптер один раз у модулі, який імпортують ваші тестові файли, і вмикайте trace mode лише в CI:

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

У кожному тестовому файлі імпортуйте цей модуль замість `@wdio/selenium-devtools`:

```js title="test/login.test.js"
import './devtools.js'
import { Builder, By, until } from 'selenium-webdriver'
// ... the rest of the test as above
```

Модуль виконується один раз, незалежно від того, скільки тестових файлів його імпортують, і до створення першого драйвера — саме тоді адаптер зчитує свої параметри.

</TabItem>
<TabItem value="python" label="Python">

Передайте параметри траси в командному рядку CI. Зазначення granularity або policy саме по собі вмикає trace mode:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

</TabItem>
</Tabs>

Траси записуються в теку `test-results/` поруч із тестовими файлами. Тест, що пройшов, нічого не записує, тож після успішного запуску нічого завантажувати. Завантажте теки як артефакт збірки. У GitHub Actions:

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

Щоб відкрити траси, завантажте артефакт, розпакуйте його та виконайте:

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

[Програвач трас](/docs/devtools/trace-player) показує кожен тест із його результатом, спочатку ті, що впали. Він має ті самі вкладки, що й панель, а також DOM time-travel, вкладку **A11y** і накладання елементів, які копіюють робочий локатор для будь-якого елемента, з яким взаємодіяв тест, і стрічку кадрів запуску, яку можна прокручувати. Щоб відкрити трасу без встановлення будь-чого, перетягніть теку на [trace.webdriver.io](https://trace.webdriver.io); файл зчитується у вкладці вашого браузера й нікуди не завантажується.

За замовчуванням траси маскують поля паролів і заголовки `Authorization`, `Cookie` і `Set-Cookie`. Перш ніж ділитися трасою, додайте [секрети](/docs/devtools/dashboard#secret-redaction) для інших значень, наприклад API-токенів: параметр `secrets` у JavaScript, `--devtools-secret-env <NAME>` у pytest.

## Налагодження нестабільного тесту {#debug-a-flaky-test}

Нестабільний тест падає під час одного запуску й проходить під час наступного. Порівнюйте два запуски замість того, щоб читати два журнали поруч.

На своєму комп'ютері наведіть курсор на рядок тесту, що впав, і натисніть значок жука з кнопкою відтворення поруч із ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) зберігає запуск, що завершився помилкою, перезапускає тест і відкриває вкладку **Compare**, де обидва запуски вирівняні команда за командою, включно з їхньою консоллю та мережею. Перша команда, на якій вони відрізняються, підсвічується. Це працює однаково для JavaScript і Python.

У CI перезапускайте тести, що впали, і зберігайте трасу кожного тесту, якому знадобився повторний запуск:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Змініть policy у `test/devtools.js` з попереднього розділу:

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

Потім запустіть Mocha з повторними спробами:

```sh
npx mocha --retries 1 --timeout 60000 test/
```

Кожна спроба записує власну теку, а повторна має суфікс `-retry1`, тож ви можете відкрити спробу, що впала, поруч із тією, що пройшла. Збереження з урахуванням повторних спроб перевірено з Mocha; інші policy перелічено в розділі [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy).

</TabItem>
<TabItem value="python" label="Python">

Адаптер Python не знає, яку саме спробу тесту він записує, тому policy з урахуванням повторних спроб поводяться як `retain-on-failure`: тест, що впав, а потім пройшов під час повторної спроби, не зберігається. Щоб упіймати нестабільність у CI, зберігайте траси всіх тестів у запусках, де ви її шукаєте:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy on tests/
```

</TabItem>
</Tabs>

## Передача помилки агенту для програмування {#hand-a-failure-to-a-coding-agent}

Кожна траса містить `transcript.md` — підсумок у форматі Markdown команд тесту з їхніми селекторами, значеннями та помилками. Вкажіть агенту на трасу тесту, що впав, і попросіть спочатку прочитати `transcript.md`, або натисніть **Copy** на вкладці **Transcript** програвача, щоб вставити транскрипт і помилки в чат.

## Усунення несправностей {#troubleshooting}

**`Chrome binary not found. Open manually: <url>`** (JavaScript). Адаптер не зміг знайти Chrome, щоб відкрити в ньому вікно панелі. Запуск продовжується; відкрийте виведену URL-адресу в будь-якому браузері.

**Вікно панелі намагається відкритися в CI.** Використовуйте trace mode в CI, як показано вище. Щоб залишити live mode без вікна, встановіть `openUi: false` у `DevTools.configure()` (JavaScript) або `DEVTOOLS_OPEN=0` (Python).

**Запуск на Python нічого не записує.** Запис вмикається явно: передайте `--devtools` або `--devtools-trace`, або встановіть `devtools = true` у конфігурації pytest. Перевірте, що Node.js є в `PATH`, оскільки бекенд потрібен і в trace mode, і виконайте `selenium-devtools backend-path`, щоб перевірити, чи встановлено бекенд.

**Для одного тесту з'являються два рядки.** `DevTools.startTest()` і `DevTools.endTest()` призначені лише для звичайних скриптів. У Mocha, Jest або Cucumber адаптер уже знає, де кожен тест починається й закінчується; видаліть ці виклики.

## Наступні кроки {#next-steps}

- [Selenium DevTools](/docs/devtools/selenium): усі параметри для JavaScript і Python, а також налаштування для Jest, Cucumber і звичайних скриптів.
- [Trace Mode](/docs/devtools/wdio/trace-mode): що містить траса та як працюють granularity і retention.
- [Trace Player](/docs/devtools/trace-player): вкладки програвача, комбінації клавіш і посилання для поширення.
- [Mobile Testing](/docs/devtools/mobile): налагодження тестів Appium на Android та iOS.
- [Allure Integration](/docs/devtools/allure): прикріплення трас до звіту Allure.
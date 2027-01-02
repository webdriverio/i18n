---
id: configuration
title: Конфігурація
description: "Довідник усіх параметрів конфігурації для WebDriver, автономного WebdriverIO та тестраннера WDIO, включно з усіма хуками тестраннера."
---

Залежно від [типу налаштування](/docs/setuptypes) (наприклад, використання прямих прив'язок протоколу, WebdriverIO як автономного пакета або тестраннера WDIO) для керування середовищем доступні різні набори параметрів.

## Параметри WebDriver {#webdriver-options}

Наведені нижче параметри визначаються під час використання пакета протоколу [`webdriver`](https://www.npmjs.com/package/webdriver):

### protocol {#protocol}

<Option type="String" default="http">

Протокол, що використовується для зв'язку з сервером драйвера.

</Option>

### hostname {#hostname}

<Option type="String" default="0.0.0.0">

Хост вашого сервера драйвера.

</Option>

### port {#port}

<Option type="Number" default="undefined">

Порт, на якому працює ваш сервер драйвера.

</Option>

### path {#path}

<Option type="String" default="/">

Шлях до кінцевої точки сервера драйвера.

</Option>

### queryParams {#queryparams}

<Option type="Object" default="undefined">

Параметри запиту, які передаються на сервер драйвера.

</Option>

### user {#user}

<Option type="String" default="undefined">

Ім'я користувача вашого хмарного сервісу (працює лише для облікових записів [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) або [TestMu AI](https://www.testmuai.com/)). Якщо його задано, WebdriverIO автоматично встановить параметри з'єднання за вас. Якщо ви не використовуєте хмарного провайдера, цей параметр можна використати для автентифікації в будь-якому іншому бекенді WebDriver.

</Option>

### key {#key}

<Option type="String" default="undefined">

Ключ доступу або секретний ключ вашого хмарного сервісу (працює лише для облікових записів [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) або [TestMu AI](https://www.testmuai.com/)). Якщо його задано, WebdriverIO автоматично встановить параметри з'єднання за вас. Якщо ви не використовуєте хмарного провайдера, цей параметр можна використати для автентифікації в будь-якому іншому бекенді WebDriver.

</Option>

### capabilities {#capabilities}

<Option type="Object" default="null">

Визначає capabilities, які ви хочете використовувати у своїй сесії WebDriver. Докладніше див. у [протоколі WebDriver](https://w3c.github.io/webdriver/#capabilities).

Окрім capabilities на основі WebDriver, ви можете застосовувати специфічні для браузера та постачальника параметри, які дають змогу глибше налаштувати віддалений браузер або пристрій. Вони описані у відповідній документації постачальників, наприклад:

- `goog:chromeOptions`: для [Google Chrome](https://chromedriver.chromium.org/capabilities#h.p_ID_106)
- `moz:firefoxOptions`: для [Mozilla Firefox](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html)
- `ms:edgeOptions`: для [Microsoft Edge](https://docs.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options#using-the-edgeoptions-class)
- `sauce:options`: для [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#desktop-and-mobile-capabilities-sauce-specific--optional)
- `bstack:options`: для [BrowserStack](https://www.browserstack.com/automate/capabilities?tag=selenium-4#)
- `selenoid:options`: для [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)

Крім того, корисним інструментом є [Automated Test Configurator](https://docs.saucelabs.com/basics/platform-configurator/) від Sauce Labs, який допомагає створити цей об'єкт, просто вибираючи потрібні capabilities.

</Option>
**Приклад:**

```js
{
    browserName: 'chrome', // варіанти: `chrome`, `edge`, `firefox`, `safari`
    browserVersion: '27.0', // версія браузера
    platformName: 'Windows 10' // платформа ОС
}
```

Якщо ви запускаєте вебтести або нативні тести на мобільних пристроях, `capabilities` відрізняються від протоколу WebDriver. Докладніше див. у [документації Appium](https://appium.io/docs/en/latest/guides/caps/).

### logLevel {#loglevel}

<Option type="String" default="info" values="trace | debug | info | warn | error | silent">

Рівень деталізації логування.

</Option>

### outputDir {#outputdir}

<Option type="String" default="null">

Каталог для зберігання всіх лог-файлів тестраннера (включно з логами репортерів і логами `wdio`). Якщо його не задано, усі логи виводяться в `stdout`. Оскільки більшість репортерів розраховані на виведення в `stdout`, рекомендується використовувати цей параметр лише для певних репортерів, для яких доцільніше записувати звіт у файл (наприклад, репортер `junit`).

В автономному режимі єдиним логом, який генерує WebdriverIO, буде лог `wdio`.

</Option>

### connectionRetryTimeout {#connectionretrytimeout}

<Option type="Number" default="120000">

Тайм-аут для будь-якого запиту WebDriver до драйвера або грід.

</Option>

### connectionRetryCount {#connectionretrycount}

<Option type="Number" default="3">

Максимальна кількість повторних спроб запиту до сервера WebDriver. Повторюються запити у разі мережевих збоїв, HTTP-кодів стану, що допускають повтор, та `unknown error`. Більшість коректно сформованих помилок W3C, як-от `session not created` або `timeout`, не повторюються.

</Option>

### bidiResponseTimeout {#bidiresponsetimeout}

<Option type="Number" default="180000">

Тайм-аут (у мс), протягом якого команда WebDriver Bidi має отримати відповідь від браузера. Збільште його, якщо ви виконуєте команди, наприклад [`execute`](/docs/api/browser/execute), які обґрунтовано виконуються довше, ніж значення за замовчуванням, інакше WebdriverIO припинить очікування до того, як браузер завершить роботу.

`execute` також зупиняється на тайм-ауті `script` сесії (за замовчуванням 30 секунд, див. [`setTimeout`](/docs/api/browser/setTimeout)). Щоб тайм-аут `script` був довшим за `bidiResponseTimeout`, збільште обидва значення.

</Option>

### bidiConnectTimeout {#bidiconnecttimeout}

<Option type="Number" default="10000">

Тайм-аут (у мс), протягом якого браузер має прийняти з'єднання WebDriver Bidi. Після нього сесія продовжується з WebDriver Classic, а команди, доступні лише в Bidi, як-от [`mock`](/docs/api/browser/mock), завершуються помилкою. Збільште його, якщо браузер, завантажений під час запуску (наприклад, кілька браузерів, що запускаються одночасно на CI-раннері), приймає з'єднання із запізненням. Цей самий тайм-аут обмежує перевірку сервера WebDriver Bidi у браузерній сесії Appium: якщо сервер не відповідає, сесія продовжується з WebDriver Classic і записує попередження в лог.

Цей параметр застосовується до сесій у Node.js. У браузері, наприклад з [браузерним раннером](/docs/runner#browser-runner), з'єднання очікує, доки воно відкриється або завершиться помилкою.

</Option>

### agent {#agent}

<Option type="Object" default={`{
    http: new http.Agent({ keepAlive: true }),
    https: new https.Agent({ keepAlive: true })
}`}>

Дає змогу використовувати власний ` http`/`https`/`http2` [агент](https://www.npmjs.com/package/got#agent) для виконання запитів.

</Option>

### headers {#headers}

<Option type="Object" default={`{}`}>

Задає власні `headers`, які передаються в кожному запиті WebDriver. Якщо ваш Selenium Grid вимагає базової автентифікації (Basic Authentication), рекомендуємо передавати заголовок `Authorization` через цей параметр для автентифікації ваших запитів WebDriver, наприклад:

```ts wdio.conf.ts
import { Buffer } from 'buffer';
// Зчитуємо ім'я користувача та пароль зі змінних середовища
const username = process.env.SELENIUM_GRID_USERNAME;
const password = process.env.SELENIUM_GRID_PASSWORD;

// Об'єднуємо ім'я користувача та пароль через двокрапку
const credentials = `${username}:${password}`;
// Кодуємо облікові дані за допомогою Base64
const encodedCredentials = Buffer.from(credentials).toString('base64');

export const config: WebdriverIO.Config = {
    // ...
    headers: {
        Authorization: `Basic ${encodedCredentials}`
    }
    // ...
}
```

</Option>

### transformRequest {#transformrequest}

<Option type="(RequestOptions) => RequestOptions" default="none">

Функція, що перехоплює [параметри HTTP-запиту](https://github.com/sindresorhus/got#options) перед виконанням запиту WebDriver

</Option>

### transformResponse {#transformresponse}

<Option type="(Response, RequestOptions) => Response" default="none">

Функція, що перехоплює об'єкти HTTP-відповідей після надходження відповіді WebDriver. Функції передається оригінальний об'єкт відповіді як перший аргумент і відповідні `RequestOptions` як другий.

</Option>

### strictSSL {#strictssl}

<Option type="Boolean" default="true">

Чи не вимагається, щоб SSL-сертифікат був дійсним.

</Option>

### enableDirectConnect {#enabledirectconnect}

<Option type="Boolean" default="true">

Чи вмикати [функцію прямого з'єднання Appium](https://appiumpro.com/editions/86-connecting-directly-to-appium-hosts-in-distributed-environments).
Вона нічого не робить, якщо відповідь не містить відповідних ключів, навіть коли прапорець увімкнено.

</Option>

### cacheDir {#cachedir}

<Option type="String" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

Шлях до кореня каталогу кешу. Цей каталог використовується для зберігання всіх драйверів, завантажених під час спроби запустити сесію.

</Option>

### maskingPatterns {#maskingpatterns}

<Option type="String" default="undefined">

Для безпечнішого логування регулярні вирази, задані в `maskingPatterns`, можуть приховувати конфіденційну інформацію в логах.
 - Рядок має формат регулярного виразу з прапорцями або без них (наприклад, `/.../i`), кілька регулярних виразів розділяються комами.
 - Докладніше про шаблони маскування див. у [розділі Masking Patterns у README WDIO Logger](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns).

</Option>
**Приклад:**

```js
{
    maskingPatterns: '/--key=([^ ]*)/i,/RESULT (.*)/'
}
```

## WebdriverIO {#webdriverio}

Наведені нижче параметри (включно з переліченими вище) можна використовувати з WebdriverIO в автономному режимі:

### automationProtocol {#automationprotocol}

<Option type="String" default="webdriver">

Визначає протокол, який ви хочете використовувати для автоматизації браузера. Наразі підтримується лише [`webdriver`](https://www.npmjs.com/package/webdriver), оскільки це основна технологія автоматизації браузера, яку використовує WebdriverIO.

Якщо ви хочете автоматизувати браузер за допомогою іншої технології автоматизації, встановіть для цієї властивості шлях, що вказує на модуль, який відповідає такому інтерфейсу:

```ts
import type { Capabilities } from '@wdio/types';
import type { Client, AttachOptions } from 'webdriver';

export default class YourAutomationLibrary {
    /**
     * Запускає сесію автоматизації та повертає [монаду](https://github.com/webdriverio/webdriverio/blob/940cd30939864bdbdacb2e94ee6e8ada9b1cc74c/packages/wdio-utils/src/monad.ts) WebdriverIO
     * з відповідними командами автоматизації. Див. пакет [webdriver](https://www.npmjs.com/package/webdriver)
     * як еталонну реалізацію
     *
     * @param {Capabilities.RemoteConfig} options параметри WebdriverIO
     * @param {Function} hook, що дозволяє змінити клієнт до того, як його буде повернено з функції
     * @param {PropertyDescriptorMap} userPrototype дозволяє користувачу додавати власні команди протоколу
     * @param {Function} customCommandWrapper дозволяє змінювати виконання команд
     * @returns екземпляр клієнта, сумісний з WebdriverIO
     */
    static newSession(
        options: Capabilities.RemoteConfig,
        modifier?: (...args: any[]) => any,
        userPrototype?: PropertyDescriptorMap,
        customCommandWrapper?: (...args: any[]) => any
    ): Promise<Client>;

    /**
     * дозволяє користувачу під'єднуватися до наявних сесій
     * @optional
     */
    static attachToSession(
        options?: AttachOptions,
        modifier?: (...args: any[]) => any, userPrototype?: {},
        commandWrapper?: (...args: any[]) => any
    ): Client;

    /**
     * Змінює id сесії екземпляра та capabilities браузера для нової сесії
     * безпосередньо в переданому об'єкті браузера
     *
     * @optional
     * @param   {object} instance  об'єкт, отриманий з нової сесії браузера.
     * @returns {string}           новий id сесії браузера
     */
    static reloadSession(
        instance: Client,
        newCapabilities?: WebdriverIO.Capabilitie
    ): Promise<string>;
}
```

</Option>

### baseUrl {#baseurl}

<Option type="String" default="null">

Скорочує виклики команди `url` завдяки заданню базової URL-адреси.
- Якщо ваш параметр `url` починається з `/`, то до нього додається `baseUrl` (за винятком шляху `baseUrl`, якщо він є).
- Якщо ваш параметр `url` починається без схеми або `/` (наприклад, `some/path`), то повний `baseUrl` додається безпосередньо на початок.

</Option>

### waitforTimeout {#waitfortimeout}

<Option type="Number" default="5000">

Тайм-аут за замовчуванням для всіх команд `waitFor*`. (Зверніть увагу на малу літеру `f` у назві параметра.) Цей тайм-аут впливає __лише__ на команди, що починаються з `waitFor*`, та на їхній час очікування за замовчуванням.

Щоб збільшити тайм-аут для _тесту_, зверніться до документації фреймворку.

</Option>

### waitforInterval {#waitforinterval}

<Option type="Number" default="100">

Інтервал за замовчуванням для всіх команд `waitFor*`, з яким перевіряється, чи змінився очікуваний стан (наприклад, видимість).

</Option>

### strictSelectors {#strictselectors}

<Option type="Boolean" default="true">

Змушує команду [`$`](/docs/api/browser/$) викидати `StrictSelectorError`, коли заданий селектор відповідає більш ніж одному елементу, замість того щоб мовчки використовувати перший збіг. На `$$` це не впливає.

Ви можете вимкнути цю поведінку для окремого запиту, передавши `{ strict: false }` як другий аргумент, наприклад `$('button', { strict: false })`.

Докладніше див. у посібнику [Селектори](/docs/selectors#strict-mode).

</Option>

### maxSpyCollectedBodySize {#maxspycollectedbodysize}

<Option type="Number" default="10485760 (10MB)">

Максимальний розмір тіла відповіді (у байтах), яке може бути повернене під час використання команди [`mock`](/docs/api/browser/mock). Використовуйте `0`, щоб вимкнути збирання даних відстежуваного вмісту.

</Option>

### region {#region}

<Option type="String" default="us" values="us | eu | us-west-1 | eu-central-1 | us-east-4 | asia-south-2 | staging">

Під час запуску на Sauce Labs ви можете вибрати, у якому з різних дата-центрів запускати тести.
Використовуйте короткі позначення регіонів `us` (за замовчуванням, відповідає `us-west-1`) або `eu` (відповідає `eu-central-1`), або безпосередньо повні назви регіонів.

__Примітка:__ Це має ефект лише тоді, коли ви надаєте параметри `user` і `key`, пов'язані з вашим обліковим записом Sauce Labs.

</Option>
*(лише для VM та/або емуляторів/симуляторів, за винятком `us-east-4` та `asia-south-2`, де розміщено лише реальні пристрої)*

## Параметри тестраннера {#testrunner-options}

Наведені нижче параметри (включно з переліченими вище) визначені лише для запуску WebdriverIO з тестраннером WDIO:

### specs {#specs}

<Option type="(String | String[])[]" default="[]">

Визначає специфікації для виконання тестів. Ви можете вказати glob-шаблон для відповідності кільком файлам одночасно або обгорнути glob чи набір шляхів у масив, щоб запустити їх в одному робочому процесі. Усі шляхи вважаються відносними до шляху файлу конфігурації.

</Option>

### exclude {#exclude}

<Option type="String[]" default="[]">

Виключає специфікації з виконання тестів. Усі шляхи вважаються відносними до шляху файлу конфігурації.

</Option>

### suites {#suites}

<Option type="Object" default={`{}`}>

Об'єкт, що описує різні набори тестів (suites), які потім можна вказати за допомогою параметра `--suite` у CLI `wdio`.

</Option>

### capabilities {#capabilities-1}

<Option type="Object|Object[]" default={`[{ 'wdio:maxInstances': 5, browserName: 'firefox' }]`}>

Те саме, що й розділ `capabilities`, описаний вище, але з можливістю вказати або об'єкт [multi-remote](/docs/multiremote), або кілька сесій WebDriver у масиві для паралельного виконання.

Ви можете застосовувати ті самі специфічні для постачальника та браузера capabilities, що описані [вище](/docs/configuration#capabilities).

</Option>

### maxInstances {#maxinstances}

<Option type="Number" default="100">

Максимальна загальна кількість паралельно запущених воркерів.

__Примітка:__ це число може бути високим, аж до `100`, коли тести виконуються на машинах зовнішніх постачальників, таких як Sauce Labs. Там тести запускаються не на одній машині, а на кількох віртуальних машинах. Якщо тести виконуватимуться на локальній машині розробника, використовуйте розумніше число, наприклад `3`, `4` або `5`. По суті, це кількість браузерів, які буде одночасно запущено та які одночасно виконуватимуть ваші тести, тому це залежить від обсягу оперативної пам'яті на вашій машині та кількості інших запущених на ній програм.

Ви також можете застосувати `maxInstances` у своїх об'єктах capabilities за допомогою capability `wdio:maxInstances`. Це обмежить кількість паралельних сесій для цієї конкретної capability.

</Option>

### maxInstancesPerCapability {#maxinstancespercapability}

<Option type="Number" default="100">

Максимальна загальна кількість паралельно запущених воркерів на одну capability.

</Option>

### injectGlobals {#injectglobals}

<Option type="Boolean" default="true">

Додає глобальні змінні WebdriverIO (наприклад, `browser`, `$` і `$$`) до глобального середовища.
Якщо встановити `false`, потрібно імпортувати їх з `@wdio/globals`, наприклад:

```ts
import { browser, $, $$, expect } from '@wdio/globals'
```

Примітка: WebdriverIO не відповідає за додавання глобальних змінних, специфічних для тестового фреймворку.

</Option>

### bail {#bail}

<Option type="Number" default="0 (don't bail; run all tests)">

Якщо ви хочете, щоб тестовий запуск зупинявся після певної кількості невдалих тестів, використовуйте `bail`.
(За замовчуванням `0`, тобто запускаються всі тести незалежно від результату.) **Примітка:** Тестом у цьому контексті вважаються всі тести в межах одного файлу специфікації (при використанні Mocha або Jasmine) або всі кроки в межах одного feature-файлу (при використанні Cucumber). Якщо ви хочете керувати поведінкою bail у межах тестів одного тестового файлу, перегляньте доступні параметри [фреймворку](frameworks).

</Option>

### globalTimeout {#globaltimeout}

<Option type="Number" default="0 (no limit)">

Максимальний час у мілісекундах, який може тривати тестовий запуск. Час відраховується з моменту запуску першого файлу специфікації, тому `onPrepare` та налаштування драйвера до нього не зараховуються.

Коли час спливає, WebdriverIO не запускає подальших файлів специфікацій, завершує сесії WebDriver тих, що виконуються, зупиняє їхні воркери, запускає хуки `onComplete` і завершується з кодом `1`. Зупинені файли специфікацій позначаються у звіті як невдалі й не повторюються. Встановіть значення на кілька хвилин менше за тайм-аут вашого CI-завдання, щоб репортери, які генерують звіт у `onComplete`, наприклад репортер Allure, встигли його записати до того, як CI-завдання буде примусово завершено. У режимі спостереження (watch) цей параметр ігнорується.

Зупинений воркер отримує 5 секунд на завершення своїх хуків і репортерів. Файл специфікації, що очікує на браузер, завершується помилкою на наступній команді й повідомляє про цю помилку. Файл специфікації, що не очікує на браузер, наприклад під час тривалого `browser.pause()`, переривається, як за `Ctrl+C`, і його репортери можуть не встигнути записати для нього звіт. Зупинка запуску може тривати до 15 секунд, тож залиште запас і на це.

З фреймворком, який сам запускає файли специфікацій, наприклад `vitest`, WebdriverIO скасовує запуск фреймворку, коли час спливає. Незавершені тести не позначаються як невдалі, але запуск усе одно завершується з кодом `1`.

```ts
export const config: WebdriverIO.Config = {
    // ...
    // CI-завдання примусово завершується через 60 хвилин, залишаємо 5 хвилин на звіти
    globalTimeout: 55 * 60 * 1000,
}
```

Ви також можете передати його в командному рядку: `npx wdio run wdio.conf.ts --globalTimeout 3300000`.

</Option>

### specFileRetries {#specfileretries}

<Option type="Number" default="0">

Кількість повторних спроб запуску всього файлу специфікації, коли він повністю завершується невдачею.

</Option>

### specFileRetriesDelay {#specfileretriesdelay}

<Option type="Number" default="0">

Затримка в секундах між спробами повторного запуску файлу специфікації

</Option>

### specFileRetriesDeferred {#specfileretriesdeferred}

<Option type="Boolean" default="true">

Чи повинні файли специфікацій повторюватися негайно, чи їхній повтор має відкладатися в кінець черги.

</Option>

### groupLogsByTestSpec {#grouplogsbytestspec}

<Option type="Boolean" default="false">

Вибір вигляду виведення логів.

Якщо встановлено `false`, логи з різних тестових файлів виводитимуться в реальному часі. Зверніть увагу, що під час паралельного запуску це може призвести до змішування виводу логів з різних файлів.

Якщо встановлено `true`, виведення логів буде згруповано за специфікацією тесту й виведено лише після завершення специфікації.

За замовчуванням встановлено `false`, тому логи виводяться в реальному часі.

</Option>

### autoAssertOnTestEnd {#autoassertontestend}

<Option type="Boolean" default="true">

Визначає, чи WebdriverIO автоматично перевіряє всі м'які твердження (soft assertions) наприкінці кожного тесту. Якщо встановлено `true`, усі накопичені м'які твердження буде автоматично перевірено, і тест завершиться невдачею, якщо будь-яке з них не виконалося. Якщо встановлено `false`, для перевірки м'яких тверджень потрібно викликати `expect.assertSoftFailures()`.

</Option>

### services {#services}

<Option type="String[]|Object[]" default="[]">

Сервіси беруть на себе певну роботу, якою ви не хочете займатися. Вони розширюють ваше тестове налаштування практично без зусиль.

</Option>

### snapshots {#snapshots}

<Option type="(String | [String, Object] | Object)[]" default="[]">

Провайдери селекторів, які `wdio session` використовує для побудови селекторів елементів. Тестраннер цей параметр не зчитує. Кандидати від провайдерів мають вищий пріоритет, ніж вбудовані. Запис може бути одним із таких:

- шлях до файлу відносно файлу конфігурації, наприклад `'./selectors/e2e.mjs'`;
- назва пакета, з якого завантажується `<package>/selector-provider` або експорт за замовчуванням пакета, якщо такого експорту немає. Проста назва, як-от `'e2e-tools'`, спершу пробує `@wdio/e2e-tools-service/selector-provider` та `wdio-e2e-tools-service/selector-provider`;
- кортеж `[path, options]`, наприклад `['./selectors/e2e.mjs', { attribute: 'data-e2e' }]`. Експорт за замовчуванням, який є функцією, викликається з options і повертає провайдера або масив провайдерів;
- вбудований об'єкт провайдера, `{ name, attributes?, candidates?, locator? }`.

[`services`](#services) також перевіряються на наявність експорту `<package>/selector-provider` і пропускаються, якщо його немає.

`candidates` і `locator` виконуються на сторінці, тому вони мають бути самодостатніми: без замикань на зовнішні змінні та без імпортів. Методи-генератори та методи з обчислюваними назвами відхиляються під час відкриття сесії. Функція `candidates` може повертати проміс; якщо вона виконується довше за 2 секунди, вона не додає жодних кандидатів.

Селектор `name:arg` розв'язується через `locator` провайдера за допомогою `custom$`, тому цю форму приймає лише провайдер із `locator`. Кожен інший селектор, який повертає функція `candidates`, має бути CSS-селектором, що відповідає рівно одному елементу; сторінка перевіряє це за допомогою `querySelectorAll`, тому селектори WebdriverIO, як-от `aria/Save` або XPath, відкидаються. Натомість повертайте їх через `name:arg` і `locator`. Назви провайдерів мають бути унікальними серед `snapshots`, `services` та `--selector-provider`.

```js
snapshots: [
    'e2e-tools',
    ['./selectors/ui5.mjs', { attribute: 'data-ui5' }],
    { name: 'e2e', attributes: ['data-e2e'] }
]
```

</Option>

### framework {#framework}

<Option type="String" default="mocha" values="mocha | jasmine | cucumber | vitest">

Визначає тестовий фреймворк, який використовуватиме тестраннер WDIO.

</Option>

### mochaOpts, jasmineOpts and cucumberOpts {#mochaopts-jasmineopts-and-cucumberopts}

<Option type="Object" default={`{ timeout: 10000 }`}>

Специфічні параметри, пов'язані з фреймворком. Які параметри доступні, дивіться в документації адаптера фреймворку. Докладніше про це читайте в розділі [Фреймворки](frameworks). Для Vitest ключем є [`vitestOpts`](./VitestFramework.md#configuration).

</Option>

### cucumberFeaturesWithLineNumbers {#cucumberfeatureswithlinenumbers}

<Option type="String[]" default="[]">

Список функцій (features) Cucumber з номерами рядків (при [використанні фреймворку cucumber](./Frameworks.md#using-cucumber)).

</Option>

### reporters {#reporters}

<Option type="String[]|Object[]" default="[]">

Список репортерів для використання. Репортер може бути або рядком, або масивом
`['reporterName', { /* reporter options */}]`, де перший елемент — рядок із назвою репортера, а другий — об'єкт із параметрами репортера.

</Option>
Приклад:

```js
reporters: [
    'dot',
    'spec'
    ['junit', {
        outputDir: `${__dirname}/reports`,
        otherOption: 'foobar'
    }]
]
```

### reporterSyncInterval {#reportersyncinterval}

<Option type="Number" default="100 (ms)">

Визначає інтервал, з яким репортери мають перевіряти, чи вони синхронізовані, якщо вони передають свої логи асинхронно (наприклад, якщо логи транслюються сторонньому постачальнику).

</Option>

### reporterSyncTimeout {#reportersynctimeout}

<Option type="Number" default="5000 (ms)">

Визначає максимальний час, протягом якого репортери мають завершити вивантаження всіх своїх логів, перш ніж тестраннер викине помилку.

</Option>

### execArgv {#execargv}

<Option type="String[]" default="null">

Аргументи Node, які передаються під час запуску дочірніх процесів.

</Option>

### cpuProf {#cpuprof}

<Option type="Boolean" default="false">

Вмикає профілювання CPU для робочого процесу. Профіль буде згенеровано автоматично, коли робочий процес завершиться.

</Option>

### heapProf {#heapprof}

<Option type="Boolean" default="false">

Вмикає профілювання купи (Heap) для робочого процесу. Знімок буде згенеровано автоматично, коли робочий процес завершиться (використовується семплінговий профайлер купи).

</Option>

### profileOutputDir {#profileoutputdir}

<Option type="String" default="./profiles">

Каталог, у якому зберігатимуться профілі CPU (`.cpuprofile`) і профілі купи (`.heapprofile`).

</Option>

### filesToWatch {#filestowatch}

<Option type="String[]" default="[]">

Список рядкових шаблонів із підтримкою glob, які вказують тестраннеру додатково відстежувати інші файли, наприклад файли застосунку, під час запуску з прапорцем `--watch`. За замовчуванням тестраннер уже відстежує всі файли специфікацій.

</Option>

### updateSnapshots {#updatesnapshots}

<Option type="'new' | 'all' | 'none'" default="'none' when the CI environment variable is nonempty, otherwise 'new'">

Цей параметр визначає, як твердження обробляють відсутні або змінені знімки (snapshots), включно з вбудованими знімками.

- `'new'` додає відсутні знімки. Невідповідність наявному знімку призводить до невдачі твердження.
- `'all'` додає відсутні знімки й оновлює невідповідні.
- `'none'` залишає знімки без змін. Відсутній або невідповідний знімок призводить до невдачі твердження.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    updateSnapshots: 'none'
}
```

Щоб навмисно оновити знімки, виконайте `wdio run wdio.conf.ts --updateSnapshots all` (або `-s all`). Передавання `-s` без значення вибирає `'all'`.

</Option>

### resolveSnapshotPath {#resolvesnapshotpath}

<Option type="(testPath: string, snapExtension: string) => string" default="stores snapshot files in __snapshots__ directory next to test file">

Перевизначає шлях до знімків за замовчуванням. Наприклад, щоб зберігати знімки поруч із тестовими файлами.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    resolveSnapshotPath: (testPath, snapExtension) => testPath + snapExtension,
}
```

</Option>

### tsConfigPath {#tsconfigpath}

<Option type="String" default="null">

WDIO використовує `tsx` для компіляції файлів TypeScript. Ваш TSConfig автоматично визначається з поточного робочого каталогу, але ви можете вказати власний шлях тут або через змінну середовища TSX_TSCONFIG_PATH.

Див. документацію `tsx`: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path

</Option>

### displayServerEnabled {#displayserverenabled}

<Option type="Boolean" default="true">

Запускає віртуальний дисплей для тестового запуску в Linux, коли не задано ні `DISPLAY`, ні `WAYLAND_DISPLAY`. Встановіть `false`, якщо ви запускаєте тести в headless-режимі або лише в хмарному сервісі чи віддаленому гріді. Цей параметр визначає лише те, чи запускається сервер дисплея: якщо задано лише `WAYLAND_DISPLAY`, тестраннер однаково встановлює `XDG_SESSION_TYPE`, `GDK_BACKEND` і `ELECTRON_OZONE_PLATFORM_HINT` у значення `wayland` для запуску. Див. [Headless-режим і сервери дисплея](/docs/headless-and-display-servers).

</Option>

### displayServer {#displayserver}

<Option type="String" default="auto" values="auto | wayland | xvfb">

Який сервер дисплея запускати. `auto` пробує Weston і переходить на Xvfb, якщо Weston відсутній або не запускається. `wayland` та `xvfb` пробують лише відповідний сервер.

</Option>

### displayServerAutoInstall {#displayserverautoinstall}

<Option type="Boolean" default="false">

Встановлює відсутній сервер дисплея за допомогою системного менеджера пакетів, якщо жоден зі встановлених не запускається.

</Option>

### displayServerAutoInstallMode {#displayserverautoinstallmode}

<Option type="String" default="sudo" values="root | sudo">

Як виконується вбудоване встановлення: `root` встановлює лише під час запуску від імені root, `sudo` використовує неінтерактивний `sudo -n`, коли запуск виконується не від root, або встановлює без нього, якщо `sudo` не встановлено.

</Option>

### displayServerAutoInstallCommand {#displayserverautoinstallcommand}

<Option type="String | String[]">

Команда, яка виконується замість вбудованого встановлення — як є і без `sudo`. Вона виконується лише з `displayServerAutoInstall: true`. Рядок виконується в оболонці (shell), масив — без неї. З `auto` команда спершу виконується для Weston, а потім знову для Xvfb лише тоді, коли Weston досі недоступний або не запускається, а Xvfb досі відсутній. Встановіть `displayServer` на сервер, який вона встановлює, щоб пропустити спробу для іншого сервера.

</Option>

### displayServerWidth {#displayserverwidth}

<Option type="Number" default="1920">

Ширина екрана віртуального дисплея в пікселях.

</Option>

### displayServerHeight {#displayserverheight}

<Option type="Number" default="1080">

Висота екрана віртуального дисплея в пікселях.

</Option>

### displayServerDepth {#displayserverdepth}

<Option type="Number" default="24">

Глибина кольору віртуального дисплея. Лише для Xvfb.

</Option>

## Хуки {#hooks}

Тестраннер WDIO дає змогу налаштовувати хуки, які спрацьовують у певні моменти життєвого циклу тесту. Це дозволяє виконувати власні дії (наприклад, робити знімок екрана, якщо тест не пройшов).

Кожен хук отримує як параметр специфічну інформацію про життєвий цикл (наприклад, інформацію про набір тестів або тест). Докладніше про всі властивості хуків читайте в [нашому прикладі конфігурації](https://github.com/webdriverio/webdriverio/blob/master/examples/wdio.conf.js#L183-L326).

**Примітка:** Деякі хуки (`onPrepare`, `onWorkerStart`, `onWorkerEnd` і `onComplete`) виконуються в іншому процесі, тому не можуть ділитися глобальними даними з іншими хуками, що працюють у робочому процесі.

**Помилки, про які не повідомляє жоден тест:** у Jasmine та Cucumber проміс, який відхиляється, коли не виконується жоден тест чи крок, до завершення воркера (наприклад, команда без `await` в останньому хуку `afterEach` або в хуку `after`), призводить до невдачі запуску, і воркер записує його в лог як `Unhandled promise rejection that no test reports`. Воркер продовжує роботу, тож репортери все одно записують свої звіти. Якщо хук очікує на цей проміс, воркер завершується через 60 секунд після своєї останньої активності, також зі звітами. Помилка, викинута, коли не виконується жоден тест чи крок (наприклад, у таймері), після початку тестів одразу завершує воркер з його звітами. Коли воркер завершується таким чином, хуки, які ще не виконалися (наприклад, `after` або `afterSession`), не виконуються. До початку тестів (у хуках `beforeSession` і `before` або під час запуску сесії) викинута помилка одразу завершує воркер без звітів, оскільки ще не виконано жодного тесту, а проміс, що відхиляється, підпорядковується наведеним вище правилам. Під час виконання тестів Mocha сам обробляє ці помилки: він ігнорує необроблене відхилення, а помилка, викинута після завершення запуску, завершує воркер. Браузерний раннер (`runner: 'browser'`) ці правила не використовує.

### onPrepare {#onprepare}

Виконується один раз перед запуском усіх воркерів.

Параметри:

- `config` (`object`): об'єкт конфігурації WebdriverIO
- `param` (`object[]`): список деталей capabilities

### onWorkerStart {#onworkerstart}

Виконується перед створенням робочого процесу й може використовуватися для ініціалізації певного сервісу для цього воркера, а також для асинхронної зміни середовища виконання.

Параметри:

- `cid` (`string`): id capability (наприклад, 0-0)
- `caps` (`object`): містить capabilities для сесії, яку буде створено у воркері
- `specs` (`string[]`): специфікації, які буде запущено в робочому процесі
- `args` (`object`): об'єкт, який буде об'єднано з основною конфігурацією після ініціалізації воркера
- `execArgv` (`string[]`): список рядкових аргументів, переданих робочому процесу

### onWorkerEnd {#onworkerend}

Виконується одразу після завершення робочого процесу.

Параметри:

- `cid` (`string`): id capability (наприклад, 0-0)
- `exitCode` (`number`): 0 — успіх, 1 — невдача. Воркер, завершений сигналом, натомість повідомляє `128` + номер сигналу, наприклад `139` для `SIGSEGV`
- `specs` (`string[]`): специфікації, які буде запущено в робочому процесі
- `retries` (`number`): кількість використаних повторів на рівні специфікацій, як визначено в [_"Додавання повторів для кожного файлу специфікації"_](./Retry.md#add-retries-on-a-per-specfile-basis)
- `signal` (`string`): сигнал, який завершив воркер, наприклад `SIGSEGV`, або `null`, якщо він завершився самостійно

### beforeSession {#beforesession}

Виконується безпосередньо перед ініціалізацією сесії webdriver і тестового фреймворку. Дає змогу змінювати конфігурацію залежно від capability або специфікації.

Параметри:

- `config` (`object`): об'єкт конфігурації WebdriverIO
- `caps` (`object`): містить capabilities для сесії, яку буде створено у воркері
- `specs` (`string[]`): специфікації, які буде запущено в робочому процесі

### before {#before}

Виконується перед початком виконання тестів. На цьому етапі ви маєте доступ до всіх глобальних змінних, як-от `browser`. Це ідеальне місце для визначення власних команд.

Параметри:

- `caps` (`object`): містить capabilities для сесії, яку буде створено у воркері
- `specs` (`string[]`): специфікації, які буде запущено в робочому процесі
- `browser` (`object`): екземпляр створеної сесії браузера/пристрою

### beforeSuite {#beforesuite}

Хук, що виконується перед початком набору тестів (лише в Mocha/Jasmine)

Параметри:

- `suite` (`object`): деталі набору тестів

### beforeHook {#beforehook}

Хук, що виконується *перед* початком хука в межах набору тестів (наприклад, виконується перед викликом beforeEach у Mocha)

Параметри:

- `test` (`object`): деталі тесту
- `context` (`object`): контекст тесту (відповідає об'єкту World у Cucumber)

### afterHook {#afterhook}

Хук, що виконується *після* завершення хука в межах набору тестів (наприклад, виконується після виклику afterEach у Mocha)

Параметри:

- `test` (`object`): деталі тесту
- `context` (`object`): контекст тесту (відповідає об'єкту World у Cucumber)
- `result` (`object`): результат хука (містить властивості `error`, `result`, `duration`, `passed`, `retries`)

### beforeTest {#beforetest}

Функція, що виконується перед тестом (лише в Mocha, Jasmine та Vitest).

Параметри:

- `test` (`object`): деталі тесту
- `context` (`object`): об'єкт області видимості, з яким було виконано тест

У Mocha та Jasmine викидання [`SevereServiceError`](./CustomServices.md#service-error-handling) у цьому хуку призводить до невдачі тесту: його тіло не виконується, а `afterTest` все одно викликається з помилкою.

### beforeCommand {#beforecommand}

Виконується перед виконанням команди WebdriverIO. Для команди елемента він виконується до того, як WebdriverIO почне очікувати на елемент (див. [Автоматичне очікування](./AutoWait.md)).

Параметри:

- `commandName` (`string`): назва команди
- `args` (`*`): аргументи, які отримала б команда

### afterCommand {#aftercommand}

Виконується після виконання команди WebdriverIO. Для команди елемента він виконується після очікування на елемент. Коли WebdriverIO повторює команду елемента (наприклад, після застарілого елемента), хук отримує результат або помилку останньої спроби.

Параметри:

- `commandName` (`string`): назва команди
- `args` (`*`): аргументи, які отримала б команда
- `result` (`*`): результат команди
- `error` (`Error`): об'єкт помилки, якщо вона є

### afterTest {#aftertest}

Функція, що виконується після завершення тесту (у Mocha, Jasmine та Vitest). Вона також виконується після того, як тест перевищив тайм-аут. У Mocha наступний тест починається після завершення цього хука (Mocha очікує на нього ще до одного тайм-ауту тесту, див. [Тайм-аути](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)).

Параметри:

- `test` (`object`): деталі тесту
- `context` (`object`): об'єкт області видимості, з яким було виконано тест
- `result.error` (`Error`): об'єкт помилки, якщо тест не пройшов, інакше `undefined`
- `result.result` (`Any`): об'єкт, повернений тестовою функцією
- `result.duration` (`Number`): тривалість тесту
- `result.passed` (`Boolean`): true, якщо тест пройшов, інакше false
- `result.retries` (`Object`): інформація про повтори окремого тесту, як визначено для [Mocha та Jasmine](./Retry.md#rerun-single-tests-in-jasmine-or-mocha), а також для [Cucumber](./Retry.md#rerunning-in-cucumber), наприклад `{ attempts: 0, limit: 0 }`, див.
- `result` (`object`): результат хука (містить властивості `error`, `result`, `duration`, `passed`, `retries`)

У Mocha та Jasmine викидання [`SevereServiceError`](./CustomServices.md#service-error-handling) у цьому хуку призводить до невдачі тесту, який пройшов, наприклад якщо браузер записав помилки в лог під час тесту. Тест, який уже не пройшов, зберігає власну помилку, а пропущений тест залишається пропущеним. Усі хуки `afterTest` викликаються до того, як тест буде позначено невдалим, тому вони все ще отримують `result.passed` зі значенням `true`.

### afterSuite {#aftersuite}

Хук, що виконується після завершення набору тестів (лише в Mocha/Jasmine)

Параметри:

- `suite` (`object`): деталі набору тестів

### after {#after}

Виконується після завершення всіх тестів. Ви все ще маєте доступ до всіх глобальних змінних із тесту.

Параметри:

- `result` (`number`): 0 — тест пройшов, 1 — тест не пройшов
- `caps` (`object`): містить capabilities для сесії, яку буде створено у воркері
- `specs` (`string[]`): специфікації, які буде запущено в робочому процесі

### afterSession {#aftersession}

Виконується одразу після завершення сесії webdriver.

Параметри:

- `config` (`object`): об'єкт конфігурації WebdriverIO
- `caps` (`object`): містить capabilities для сесії, яку буде створено у воркері
- `specs` (`string[]`): специфікації, які буде запущено в робочому процесі

### onComplete {#oncomplete}

Виконується після того, як усі воркери завершили роботу і процес ось-ось завершиться. Помилка, викинута в хуку onComplete, призведе до невдачі тестового запуску.

Параметри:

- `exitCode` (`number`): 0 — успіх, 1 — невдача
- `config` (`object`): об'єкт конфігурації WebdriverIO
- `caps` (`object`): містить capabilities для сесії, яку буде створено у воркері
- `result` (`object`): об'єкт результатів, що містить результати тестів

### onReload {#onreload}

Виконується, коли відбувається оновлення.

Параметри:

- `oldSessionId` (`string`): ID старої сесії
- `newSessionId` (`string`): ID нової сесії

### beforeFeature {#beforefeature}

Виконується перед функцією (Feature) Cucumber.

Параметри:

- `uri` (`string`): шлях до feature-файлу
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): об'єкт функції Cucumber

### afterFeature {#afterfeature}

Виконується після функції (Feature) Cucumber.

Параметри:

- `uri` (`string`): шлях до feature-файлу
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): об'єкт функції Cucumber

### beforeScenario {#beforescenario}

Виконується перед сценарієм Cucumber.

Параметри:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): об'єкт world, що містить інформацію про pickle та тестовий крок
- `context` (`object`): об'єкт World Cucumber

### afterScenario {#afterscenario}

Виконується після сценарію Cucumber.

Параметри:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): об'єкт world, що містить інформацію про pickle та тестовий крок
- `result` (`object`): об'єкт результатів, що містить результати сценарію
- `result.passed` (`boolean`): true, якщо сценарій пройшов
- `result.error` (`string`): стек помилки, якщо сценарій не пройшов
- `result.duration` (`number`): тривалість сценарію в мілісекундах
- `context` (`object`): об'єкт World Cucumber

### beforeStep {#beforestep}

Виконується перед кроком Cucumber.

Параметри:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): об'єкт кроку Cucumber
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): об'єкт сценарію Cucumber
- `context` (`object`): об'єкт World Cucumber

### afterStep {#afterstep}

Виконується після кроку Cucumber.

Параметри:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): об'єкт кроку Cucumber
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): об'єкт сценарію Cucumber
- `result`: (`object`): об'єкт результатів, що містить результати кроку
- `result.passed` (`boolean`): true, якщо сценарій пройшов
- `result.error` (`string`): стек помилки, якщо сценарій не пройшов
- `result.duration` (`number`): тривалість сценарію в мілісекундах
- `context` (`object`): об'єкт World Cucumber

### beforeAssertion {#beforeassertion}

Хук, що виконується перед твердженням WebdriverIO.

Параметри:

- `params`: інформація про твердження
- `params.matcherName` (`string`): назва матчера, який викликав тест (наприклад, `toHaveTitle`). Для псевдоніма це назва псевдоніма (наприклад, `toBeExisting`, а не `toExist`).
- `params.expectedValue`: значення, передане в матчер
- `params.options`: параметри твердження

### afterAssertion {#afterassertion}

Хук, що виконується після твердження WebdriverIO.

Параметри:

- `params`: інформація про твердження
- `params.matcherName` (`string`): назва матчера, який викликав тест (наприклад, `toHaveTitle`). Для псевдоніма це назва псевдоніма (наприклад, `toBeExisting`, а не `toExist`).
- `params.expectedValue`: значення, передане в матчер
- `params.options`: параметри твердження
- `params.result` (`object`): результат матчера з `pass` (`boolean`) і `message()`. `pass` має значення `true`, коли значення відповідає очікуваному, також і з `.not`: з `.not` твердження проходить, коли `pass` має значення `false`.
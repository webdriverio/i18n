---
id: configuration
title: Конфигурация
description: "Справочник по всем параметрам конфигурации WebDriver, автономного WebdriverIO и тестраннера WDIO, включая все хуки тестраннера."
---

В зависимости от [типа настройки](/docs/setuptypes) (например, использование низкоуровневых привязок протокола, WebdriverIO как автономного пакета или тестраннера WDIO) для управления окружением доступен разный набор параметров.

## Параметры WebDriver {#webdriver-options}

Следующие параметры определены при использовании пакета протокола [`webdriver`](https://www.npmjs.com/package/webdriver):

### protocol {#protocol}

<Option type="String" default="http">

Протокол, используемый для взаимодействия с сервером драйвера.

</Option>

### hostname {#hostname}

<Option type="String" default="0.0.0.0">

Хост вашего сервера драйвера.

</Option>

### port {#port}

<Option type="Number" default="undefined">

Порт, на котором работает ваш сервер драйвера.

</Option>

### path {#path}

<Option type="String" default="/">

Путь к конечной точке сервера драйвера.

</Option>

### queryParams {#queryparams}

<Option type="Object" default="undefined">

Параметры запроса, которые передаются серверу драйвера.

</Option>

### user {#user}

<Option type="String" default="undefined">

Имя пользователя вашего облачного сервиса (работает только для аккаунтов [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) или [TestMu AI](https://www.testmuai.com/)). Если параметр задан, WebdriverIO автоматически установит параметры подключения за вас. Если вы не используете облачного провайдера, этот параметр можно использовать для аутентификации в любом другом бэкенде WebDriver.

</Option>

### key {#key}

<Option type="String" default="undefined">

Ключ доступа или секретный ключ вашего облачного сервиса (работает только для аккаунтов [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) или [TestMu AI](https://www.testmuai.com/)). Если параметр задан, WebdriverIO автоматически установит параметры подключения за вас. Если вы не используете облачного провайдера, этот параметр можно использовать для аутентификации в любом другом бэкенде WebDriver.

</Option>

### capabilities {#capabilities}

<Option type="Object" default="null">

Определяет capabilities, с которыми вы хотите запустить сессию WebDriver. Подробнее см. в [протоколе WebDriver](https://w3c.github.io/webdriver/#capabilities).

Помимо capabilities на основе WebDriver, вы можете применять специфичные для браузера и вендора параметры, которые позволяют более глубоко настроить удалённый браузер или устройство. Они описаны в документации соответствующих вендоров, например:

- `goog:chromeOptions`: для [Google Chrome](https://chromedriver.chromium.org/capabilities#h.p_ID_106)
- `moz:firefoxOptions`: для [Mozilla Firefox](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html)
- `ms:edgeOptions`: для [Microsoft Edge](https://docs.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options#using-the-edgeoptions-class)
- `sauce:options`: для [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#desktop-and-mobile-capabilities-sauce-specific--optional)
- `bstack:options`: для [BrowserStack](https://www.browserstack.com/automate/capabilities?tag=selenium-4#)
- `selenoid:options`: для [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)

Кроме того, полезным инструментом является [Automated Test Configurator](https://docs.saucelabs.com/basics/platform-configurator/) от Sauce Labs, который помогает создать этот объект, собирая нужные capabilities с помощью кликов.

</Option>
**Пример:**

```js
{
    browserName: 'chrome', // варианты: `chrome`, `edge`, `firefox`, `safari`
    browserVersion: '27.0', // версия браузера
    platformName: 'Windows 10' // платформа ОС
}
```

Если вы запускаете веб- или нативные тесты на мобильных устройствах, `capabilities` отличаются от протокола WebDriver. Подробнее см. в [документации Appium](https://appium.io/docs/en/latest/guides/caps/).

### logLevel {#loglevel}

<Option type="String" default="info" values="trace | debug | info | warn | error | silent">

Уровень детализации логирования.

</Option>

### outputDir {#outputdir}

<Option type="String" default="null">

Директория для хранения всех лог-файлов тестраннера (включая логи репортеров и логи `wdio`). Если не задана, все логи выводятся в `stdout`. Поскольку большинство репортеров рассчитаны на вывод в `stdout`, рекомендуется использовать этот параметр только для определённых репортеров, для которых имеет смысл записывать отчёт в файл (например, для репортера `junit`).

При работе в автономном режиме единственным логом, генерируемым WebdriverIO, будет лог `wdio`.

</Option>

### connectionRetryTimeout {#connectionretrytimeout}

<Option type="Number" default="120000">

Таймаут для любого запроса WebDriver к драйверу или гриду.

</Option>

### connectionRetryCount {#connectionretrycount}

<Option type="Number" default="3">

Максимальное количество повторных запросов к серверу WebDriver. Повторяются запросы при сетевых сбоях, HTTP-кодах состояния, допускающих повтор, и при `unknown error`. Большинство корректно сформированных ошибок W3C, таких как `session not created` или `timeout`, не повторяются.

</Option>

### bidiResponseTimeout {#bidiresponsetimeout}

<Option type="Number" default="180000">

Таймаут (в мс), в течение которого команда WebDriver Bidi должна получить ответ от браузера. Увеличьте его, если вы выполняете команды, например [`execute`](/docs/api/browser/execute), которые обоснованно выполняются дольше значения по умолчанию, иначе WebdriverIO прекратит ожидание до того, как браузер завершит работу.

`execute` также прерывается по таймауту `script` сессии (по умолчанию 30 секунд, см. [`setTimeout`](/docs/api/browser/setTimeout)). Если таймаут `script` больше, чем `bidiResponseTimeout`, увеличьте оба.

</Option>

### bidiConnectTimeout {#bidiconnecttimeout}

<Option type="Number" default="10000">

Таймаут (в мс), в течение которого браузер должен принять соединение WebDriver Bidi. По его истечении сессия продолжается с WebDriver Classic, а команды, доступные только в Bidi, такие как [`mock`](/docs/api/browser/mock), завершаются ошибкой. Увеличьте его, если браузер, занятый при запуске (например, несколько браузеров, одновременно запускающихся на CI-раннере), принимает соединение с опозданием. Этот же таймаут ограничивает проверку сервера WebDriver Bidi в браузерной сессии Appium: если сервер не отвечает, сессия продолжается с WebDriver Classic и записывает предупреждение в лог.

Этот параметр применяется к сессиям в Node.js. В браузере, например с [браузерным раннером](/docs/runner#browser-runner), соединение ожидает, пока оно не откроется или не завершится ошибкой.

</Option>

### agent {#agent}

<Option type="Object" default={`{
    http: new http.Agent({ keepAlive: true }),
    https: new https.Agent({ keepAlive: true })
}`}>

Позволяет использовать пользовательский [агент](https://www.npmjs.com/package/got#agent)` http`/`https`/`http2` для выполнения запросов.

</Option>

### headers {#headers}

<Option type="Object" default={`{}`}>

Задаёт пользовательские заголовки `headers`, передаваемые в каждый запрос WebDriver. Если ваш Selenium Grid требует базовой аутентификации (Basic Authentication), рекомендуем передать заголовок `Authorization` через этот параметр для аутентификации запросов WebDriver, например:

```ts wdio.conf.ts
import { Buffer } from 'buffer';
// Читаем имя пользователя и пароль из переменных окружения
const username = process.env.SELENIUM_GRID_USERNAME;
const password = process.env.SELENIUM_GRID_PASSWORD;

// Объединяем имя пользователя и пароль через двоеточие
const credentials = `${username}:${password}`;
// Кодируем учётные данные в Base64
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

Функция, перехватывающая [параметры HTTP-запроса](https://github.com/sindresorhus/got#options) перед выполнением запроса WebDriver

</Option>

### transformResponse {#transformresponse}

<Option type="(Response, RequestOptions) => Response" default="none">

Функция, перехватывающая объекты HTTP-ответа после получения ответа WebDriver. Функции передаётся исходный объект ответа в качестве первого аргумента и соответствующие `RequestOptions` в качестве второго.

</Option>

### strictSSL {#strictssl}

<Option type="Boolean" default="true">

Требуется ли, чтобы SSL-сертификат был действительным.

</Option>

### enableDirectConnect {#enabledirectconnect}

<Option type="Boolean" default="true">

Включать ли [функцию прямого подключения Appium](https://appiumpro.com/editions/86-connecting-directly-to-appium-hosts-in-distributed-environments).
Если ответ не содержит нужных ключей, при включённом флаге ничего не происходит.

</Option>

### cacheDir {#cachedir}

<Option type="String" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

Путь к корню директории кэша. Эта директория используется для хранения всех драйверов, загружаемых при попытке запустить сессию.

</Option>

### maskingPatterns {#maskingpatterns}

<Option type="String" default="undefined">

Для более безопасного логирования регулярные выражения, заданные в `maskingPatterns`, могут скрывать конфиденциальную информацию в логе.
 - Формат строки — регулярное выражение с флагами или без них (например, `/.../i`); несколько регулярных выражений разделяются запятыми.
 - Подробнее о шаблонах маскирования см. в [разделе Masking Patterns в README WDIO Logger](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns).

</Option>
**Пример:**

```js
{
    maskingPatterns: '/--key=([^ ]*)/i,/RESULT (.*)/'
}
```

## WebdriverIO {#webdriverio}

Следующие параметры (включая перечисленные выше) можно использовать с WebdriverIO в автономном режиме:

### automationProtocol {#automationprotocol}

<Option type="String" default="webdriver">

Определяет протокол, который вы хотите использовать для автоматизации браузера. В настоящее время поддерживается только [`webdriver`](https://www.npmjs.com/package/webdriver), поскольку это основная технология автоматизации браузера, которую использует WebdriverIO.

Если вы хотите автоматизировать браузер с помощью другой технологии, задайте в этом свойстве путь к модулю, который соответствует следующему интерфейсу:

```ts
import type { Capabilities } from '@wdio/types';
import type { Client, AttachOptions } from 'webdriver';

export default class YourAutomationLibrary {
    /**
     * Запускает сессию автоматизации и возвращает [монаду](https://github.com/webdriverio/webdriverio/blob/940cd30939864bdbdacb2e94ee6e8ada9b1cc74c/packages/wdio-utils/src/monad.ts) WebdriverIO
     * с соответствующими командами автоматизации. См. пакет [webdriver](https://www.npmjs.com/package/webdriver)
     * как эталонную реализацию
     *
     * @param {Capabilities.RemoteConfig} options параметры WebdriverIO
     * @param {Function} hook, позволяющий изменить клиент до того, как он будет возвращён из функции
     * @param {PropertyDescriptorMap} userPrototype позволяет пользователю добавлять собственные команды протокола
     * @param {Function} customCommandWrapper позволяет изменять выполнение команд
     * @returns экземпляр клиента, совместимый с WebdriverIO
     */
    static newSession(
        options: Capabilities.RemoteConfig,
        modifier?: (...args: any[]) => any,
        userPrototype?: PropertyDescriptorMap,
        customCommandWrapper?: (...args: any[]) => any
    ): Promise<Client>;

    /**
     * позволяет пользователю подключаться к существующим сессиям
     * @optional
     */
    static attachToSession(
        options?: AttachOptions,
        modifier?: (...args: any[]) => any, userPrototype?: {},
        commandWrapper?: (...args: any[]) => any
    ): Client;

    /**
     * Изменяет id сессии экземпляра и capabilities браузера для новой сессии
     * непосредственно в переданном объекте браузера
     *
     * @optional
     * @param   {object} instance  объект, полученный из новой сессии браузера.
     * @returns {string}           новый id сессии браузера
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

Сокращает вызовы команды `url` за счёт задания базового URL.
- Если ваш параметр `url` начинается с `/`, то перед ним добавляется `baseUrl` (за исключением пути `baseUrl`, если он есть).
- Если ваш параметр `url` начинается без схемы или `/` (например, `some/path`), то перед ним добавляется полный `baseUrl`.

</Option>

### waitforTimeout {#waitfortimeout}

<Option type="Number" default="5000">

Таймаут по умолчанию для всех команд `waitFor*`. (Обратите внимание на строчную `f` в названии параметра.) Этот таймаут влияет __только__ на команды, начинающиеся с `waitFor*`, и их время ожидания по умолчанию.

Чтобы увеличить таймаут для _теста_, обратитесь к документации фреймворка.

</Option>

### waitforInterval {#waitforinterval}

<Option type="Number" default="100">

Интервал по умолчанию, с которым все команды `waitFor*` проверяют, изменилось ли ожидаемое состояние (например, видимость).

</Option>

### strictSelectors {#strictselectors}

<Option type="Boolean" default="true">

Заставляет команду [`$`](/docs/api/browser/$) выбрасывать `StrictSelectorError`, когда заданный селектор соответствует более чем одному элементу, вместо того чтобы молча использовать первое совпадение. На `$$` это не влияет.

Вы можете отключить это поведение для отдельного запроса, передав `{ strict: false }` вторым аргументом, например `$('button', { strict: false })`.

Подробнее см. в руководстве [Селекторы](/docs/selectors#strict-mode).

</Option>

### maxSpyCollectedBodySize {#maxspycollectedbodysize}

<Option type="Number" default="10485760 (10MB)">

Максимальный размер тела ответа (в байтах), который может быть возвращён при использовании команды [`mock`](/docs/api/browser/mock). Используйте `0`, чтобы отключить сбор данных отслеживаемой полезной нагрузки.

</Option>

### region {#region}

<Option type="String" default="us" values="us | eu | us-west-1 | eu-central-1 | us-east-4 | asia-south-2 | staging">

При запуске в Sauce Labs вы можете выбрать, в каком из дата-центров выполнять тесты.
Используйте короткие обозначения регионов `us` (по умолчанию, соответствует `us-west-1`) или `eu` (соответствует `eu-central-1`) либо непосредственно полные названия регионов.

__Примечание:__ Это действует, только если вы указали параметры `user` и `key`, связанные с вашим аккаунтом Sauce Labs.

</Option>
*(только для виртуальных машин и/или эмуляторов/симуляторов, за исключением `us-east-4` и `asia-south-2`, где размещены только реальные устройства)*

## Параметры тестраннера {#testrunner-options}

Следующие параметры (включая перечисленные выше) определены только для запуска WebdriverIO с тестраннером WDIO:

### specs {#specs}

<Option type="(String | String[])[]" default="[]">

Определяет спецификации для выполнения тестов. Вы можете указать glob-шаблон, чтобы выбрать сразу несколько файлов, или обернуть glob либо набор путей в массив, чтобы запустить их в одном рабочем процессе. Все пути считаются относительными от пути к файлу конфигурации.

</Option>

### exclude {#exclude}

<Option type="String[]" default="[]">

Исключает спецификации из выполнения тестов. Все пути считаются относительными от пути к файлу конфигурации.

</Option>

### suites {#suites}

<Option type="Object" default={`{}`}>

Объект, описывающий различные наборы тестов (suites), которые затем можно указать с помощью параметра `--suite` в CLI `wdio`.

</Option>

### capabilities {#capabilities-1}

<Option type="Object|Object[]" default={`[{ 'wdio:maxInstances': 5, browserName: 'firefox' }]`}>

То же, что и раздел `capabilities`, описанный выше, но с возможностью указать либо объект [multi-remote](/docs/multiremote), либо несколько сессий WebDriver в массиве для параллельного выполнения.

Вы можете применять те же специфичные для вендора и браузера capabilities, что описаны [выше](/docs/configuration#capabilities).

</Option>

### maxInstances {#maxinstances}

<Option type="Number" default="100">

Максимальное общее количество параллельно работающих воркеров.

__Примечание:__ это число может быть достаточно большим, вплоть до `100`, если тесты выполняются у внешних вендоров, например на машинах Sauce Labs. Там тесты запускаются не на одной машине, а на нескольких виртуальных машинах. Если тесты запускаются на локальной машине разработчика, используйте более разумное число, например `3`, `4` или `5`. По сути, это количество браузеров, которые будут одновременно запущены и будут выполнять ваши тесты, поэтому оно зависит от объёма оперативной памяти на вашей машине и от того, сколько других приложений на ней запущено.

Вы также можете задать `maxInstances` в объектах capabilities с помощью capability `wdio:maxInstances`. Это ограничит количество параллельных сессий для конкретной capability.

</Option>

### maxInstancesPerCapability {#maxinstancespercapability}

<Option type="Number" default="100">

Максимальное общее количество параллельно работающих воркеров для одной capability.

</Option>

### injectGlobals {#injectglobals}

<Option type="Boolean" default="true">

Добавляет глобальные переменные WebdriverIO (например, `browser`, `$` и `$$`) в глобальное окружение.
Если установить значение `false`, импортируйте их из `@wdio/globals`, например:

```ts
import { browser, $, $$, expect } from '@wdio/globals'
```

Примечание: WebdriverIO не занимается внедрением глобальных переменных, специфичных для тестового фреймворка.

</Option>

### bail {#bail}

<Option type="Number" default="0 (don't bail; run all tests)">

Если вы хотите, чтобы прогон тестов останавливался после определённого количества неудачных тестов, используйте `bail`.
(По умолчанию `0`, то есть все тесты выполняются в любом случае.) **Примечание:** Под тестом в данном контексте понимаются все тесты в одном файле спецификации (при использовании Mocha или Jasmine) или все шаги в одном feature-файле (при использовании Cucumber). Если вы хотите управлять поведением bail в пределах тестов одного файла, ознакомьтесь с доступными параметрами [фреймворка](frameworks).

</Option>

### globalTimeout {#globaltimeout}

<Option type="Number" default="0 (no limit)">

Максимальное время в миллисекундах, которое может занять прогон тестов. Время отсчитывается с момента запуска первого файла спецификации, поэтому `onPrepare` и настройка драйвера в него не засчитываются.

По истечении времени WebdriverIO больше не запускает новые файлы спецификаций, завершает сессии WebDriver у выполняющихся, останавливает их воркеры, выполняет хуки `onComplete` и завершается с кодом `1`. Остановленные файлы спецификаций отмечаются как неудачные и не перезапускаются. Установите значение на несколько минут меньше таймаута вашей CI-задачи, чтобы репортеры, формирующие отчёт в `onComplete` (например, репортер Allure), успели его записать до принудительного завершения CI-задачи. В режиме watch этот параметр игнорируется.

Остановленный воркер получает 5 секунд на завершение своих хуков и репортеров. Файл спецификации, ожидающий браузер, завершается ошибкой на следующей команде и сообщает об этой ошибке. Файл спецификации, не ожидающий браузер (например, во время длительного `browser.pause()`), прерывается как при `Ctrl+C`, и его репортеры могут не успеть записать для него отчёт. Остановка прогона может занять до 15 секунд, поэтому оставьте запас и на это.

С фреймворком, который сам запускает файлы спецификаций, например `vitest`, WebdriverIO отменяет прогон фреймворка по истечении времени. Незавершённые тесты не отмечаются как неудачные, но прогон всё равно завершается с кодом `1`.

```ts
export const config: WebdriverIO.Config = {
    // ...
    // CI-задача принудительно завершается через 60 минут, оставляем 5 минут на формирование отчётов
    globalTimeout: 55 * 60 * 1000,
}
```

Вы также можете передать его в командной строке: `npx wdio run wdio.conf.ts --globalTimeout 3300000`.

</Option>

### specFileRetries {#specfileretries}

<Option type="Number" default="0">

Количество повторных запусков всего файла спецификации, если он завершился неудачей целиком.

</Option>

### specFileRetriesDelay {#specfileretriesdelay}

<Option type="Number" default="0">

Задержка в секундах между попытками повторного запуска файла спецификации

</Option>

### specFileRetriesDeferred {#specfileretriesdeferred}

<Option type="Boolean" default="true">

Должны ли повторно запускаемые файлы спецификаций перезапускаться немедленно или откладываться в конец очереди.

</Option>

### groupLogsByTestSpec {#grouplogsbytestspec}

<Option type="Boolean" default="false">

Выбирает вид вывода логов.

Если установлено `false`, логи из разных тестовых файлов выводятся в реальном времени. Обратите внимание, что при параллельном запуске это может привести к смешиванию вывода логов из разных файлов.

Если установлено `true`, вывод логов группируется по спецификациям тестов и выводится только после завершения соответствующей спецификации.

По умолчанию установлено `false`, поэтому логи выводятся в реальном времени.

</Option>

### autoAssertOnTestEnd {#autoassertontestend}

<Option type="Boolean" default="true">

Управляет тем, проверяет ли WebdriverIO автоматически все мягкие утверждения (soft assertions) в конце каждого теста. При значении `true` все накопленные мягкие утверждения автоматически проверяются, и тест завершается неудачей, если какое-либо из них не выполнилось. При значении `false` для проверки мягких утверждений необходимо вызвать `expect.assertSoftFailures()`.

</Option>

### services {#services}

<Option type="String[]|Object[]" default="[]">

Сервисы берут на себя определённую работу, которой вы не хотите заниматься. Они расширяют вашу тестовую конфигурацию практически без усилий.

</Option>

### snapshots {#snapshots}

<Option type="(String | [String, Object] | Object)[]" default="[]">

Провайдеры селекторов, которые `wdio session` использует для построения селекторов элементов. Тестраннер этот параметр не читает. Кандидаты от провайдеров ранжируются выше встроенных. Каждая запись может быть:

- путём к файлу относительно файла конфигурации, например `'./selectors/e2e.mjs'`;
- именем пакета, из которого загружается `<package>/selector-provider` или экспорт по умолчанию пакета, если такого экспорта нет. Для простого имени, например `'e2e-tools'`, сначала пробуются `@wdio/e2e-tools-service/selector-provider` и `wdio-e2e-tools-service/selector-provider`;
- кортежем `[path, options]`, например `['./selectors/e2e.mjs', { attribute: 'data-e2e' }]`. Если экспорт по умолчанию является функцией, она вызывается с параметрами и возвращает провайдер или массив провайдеров;
- встроенным объектом провайдера `{ name, attributes?, candidates?, locator? }`.

[`services`](#services) также проверяются на наличие экспорта `<package>/selector-provider` и пропускаются, если его нет.

`candidates` и `locator` выполняются на странице, поэтому они должны быть самодостаточными: без замыканий на внешние переменные и без импортов. Методы-генераторы и методы с вычисляемыми именами отклоняются при открытии сессии. Функция `candidates` может возвращать промис; если она выполняется дольше 2 секунд, она не предоставляет кандидатов.

Селектор вида `name:arg` разрешается через `locator` провайдера с помощью `custom$`, поэтому такую форму принимает только провайдер с `locator`. Любой другой селектор, возвращаемый функцией `candidates`, должен быть CSS-селектором, соответствующим ровно одному элементу; страница проверяет его с помощью `querySelectorAll`, поэтому селекторы WebdriverIO, такие как `aria/Save`, или XPath отбрасываются. Вместо этого возвращайте их через `name:arg` и `locator`. Имена провайдеров должны быть уникальными в пределах `snapshots`, `services` и `--selector-provider`.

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

Определяет тестовый фреймворк, используемый тестраннером WDIO.

</Option>

### mochaOpts, jasmineOpts and cucumberOpts {#mochaopts-jasmineopts-and-cucumberopts}

<Option type="Object" default={`{ timeout: 10000 }`}>

Параметры, специфичные для фреймворка. Какие параметры доступны, смотрите в документации адаптера фреймворка. Подробнее читайте в разделе [Фреймворки](frameworks). Для Vitest используется ключ [`vitestOpts`](./VitestFramework.md#configuration).

</Option>

### cucumberFeaturesWithLineNumbers {#cucumberfeatureswithlinenumbers}

<Option type="String[]" default="[]">

Список feature-файлов cucumber с номерами строк (при [использовании фреймворка cucumber](./Frameworks.md#using-cucumber)).

</Option>

### reporters {#reporters}

<Option type="String[]|Object[]" default="[]">

Список используемых репортеров. Репортер может быть строкой или массивом вида
`['reporterName', { /* reporter options */}]`, где первый элемент — строка с именем репортера, а второй — объект с параметрами репортера.

</Option>
Пример:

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

Определяет интервал, с которым репортеры проверяют, синхронизированы ли они, если они передают свои логи асинхронно (например, если логи отправляются стороннему вендору).

</Option>

### reporterSyncTimeout {#reportersynctimeout}

<Option type="Number" default="5000 (ms)">

Определяет максимальное время, отведённое репортерам на завершение загрузки всех логов, по истечении которого тестраннер выбрасывает ошибку.

</Option>

### execArgv {#execargv}

<Option type="String[]" default="null">

Аргументы Node, указываемые при запуске дочерних процессов.

</Option>

### cpuProf {#cpuprof}

<Option type="Boolean" default="false">

Включает профилирование CPU для рабочего процесса. Профиль будет сгенерирован автоматически при завершении рабочего процесса.

</Option>

### heapProf {#heapprof}

<Option type="Boolean" default="false">

Включает профилирование кучи (heap) для рабочего процесса. Снимок будет сгенерирован автоматически при завершении рабочего процесса (используется сэмплирующий профилировщик кучи).

</Option>

### profileOutputDir {#profileoutputdir}

<Option type="String" default="./profiles">

Директория, в которую будут сохраняться профили CPU (`.cpuprofile`) и профили кучи (`.heapprofile`).

</Option>

### filesToWatch {#filestowatch}

<Option type="String[]" default="[]">

Список строковых шаблонов с поддержкой glob, указывающих тестраннеру дополнительно отслеживать другие файлы, например файлы приложения, при запуске с флагом `--watch`. По умолчанию тестраннер уже отслеживает все файлы спецификаций.

</Option>

### updateSnapshots {#updatesnapshots}

<Option type="'new' | 'all' | 'none'" default="'none' when the CI environment variable is nonempty, otherwise 'new'">

Этот параметр управляет тем, как утверждения обрабатывают отсутствующие или изменённые снапшоты, включая inline-снапшоты.

- `'new'` добавляет отсутствующие снапшоты. Несовпадение с существующим снапшотом приводит к неудаче утверждения.
- `'all'` добавляет отсутствующие снапшоты и обновляет несовпадающие.
- `'none'` оставляет снапшоты без изменений. Отсутствующий или несовпадающий снапшот приводит к неудаче утверждения.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    updateSnapshots: 'none'
}
```

Чтобы намеренно обновить снапшоты, выполните `wdio run wdio.conf.ts --updateSnapshots all` (или `-s all`). Передача `-s` без значения выбирает `'all'`.

</Option>

### resolveSnapshotPath {#resolvesnapshotpath}

<Option type="(testPath: string, snapExtension: string) => string" default="stores snapshot files in __snapshots__ directory next to test file">

Переопределяет путь к снапшотам по умолчанию. Например, чтобы хранить снапшоты рядом с тестовыми файлами.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    resolveSnapshotPath: (testPath, snapExtension) => testPath + snapExtension,
}
```

</Option>

### tsConfigPath {#tsconfigpath}

<Option type="String" default="null">

WDIO использует `tsx` для компиляции файлов TypeScript. Ваш TSConfig автоматически определяется из текущей рабочей директории, но вы можете указать собственный путь здесь или установив переменную окружения TSX_TSCONFIG_PATH.

См. документацию `tsx`: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path

</Option>

### displayServerEnabled {#displayserverenabled}

<Option type="Boolean" default="true">

Запускает виртуальный дисплей для прогона в Linux, если не заданы ни `DISPLAY`, ни `WAYLAND_DISPLAY`. Установите `false`, если вы запускаете тесты в headless-режиме или только в облачном сервисе либо на удалённом гриде. Параметр управляет только тем, запускается ли дисплейный сервер: если задан только `WAYLAND_DISPLAY`, тестраннер всё равно устанавливает `XDG_SESSION_TYPE`, `GDK_BACKEND` и `ELECTRON_OZONE_PLATFORM_HINT` в значение `wayland` для прогона. См. [Headless-режим и дисплейные серверы](/docs/headless-and-display-servers).

</Option>

### displayServer {#displayserver}

<Option type="String" default="auto" values="auto | wayland | xvfb">

Какой дисплейный сервер запускать. `auto` пробует Weston и переключается на Xvfb, если Weston отсутствует или не запускается. `wayland` и `xvfb` пробуют только соответствующий сервер.

</Option>

### displayServerAutoInstall {#displayserverautoinstall}

<Option type="Boolean" default="false">

Устанавливает отсутствующий дисплейный сервер с помощью системного пакетного менеджера, если ни один из установленных не запускается.

</Option>

### displayServerAutoInstallMode {#displayserverautoinstallmode}

<Option type="String" default="sudo" values="root | sudo">

Способ выполнения встроенной установки: `root` устанавливает только при запуске от имени root, `sudo` использует неинтерактивный `sudo -n`, если процесс запущен не от root, или выполняет установку без него, если `sudo` не установлен.

</Option>

### displayServerAutoInstallCommand {#displayserverautoinstallcommand}

<Option type="String | String[]">

Команда, выполняемая вместо встроенной установки — как есть и без `sudo`. Выполняется только при `displayServerAutoInstall: true`. Строка выполняется в оболочке, массив — без неё. При `auto` команда сначала выполняется для Weston и повторно для Xvfb, только если Weston по-прежнему недоступен или не запускается, а Xvfb всё ещё отсутствует. Установите в `displayServer` тот сервер, который устанавливает команда, чтобы пропустить попытку для другого сервера.

</Option>

### displayServerWidth {#displayserverwidth}

<Option type="Number" default="1920">

Ширина экрана виртуального дисплея в пикселях.

</Option>

### displayServerHeight {#displayserverheight}

<Option type="Number" default="1080">

Высота экрана виртуального дисплея в пикселях.

</Option>

### displayServerDepth {#displayserverdepth}

<Option type="Number" default="24">

Глубина цвета виртуального дисплея. Только для Xvfb.

</Option>

## Хуки {#hooks}

Тестраннер WDIO позволяет задавать хуки, срабатывающие в определённые моменты жизненного цикла теста. Это позволяет выполнять пользовательские действия (например, делать скриншот при падении теста).

Каждый хук получает в качестве параметра специфичную информацию о жизненном цикле (например, информацию о наборе тестов или тесте). Подробнее обо всех свойствах хуков читайте в [нашем примере конфигурации](https://github.com/webdriverio/webdriverio/blob/master/examples/wdio.conf.js#L183-L326).

**Примечание:** Некоторые хуки (`onPrepare`, `onWorkerStart`, `onWorkerEnd` и `onComplete`) выполняются в другом процессе и поэтому не могут разделять глобальные данные с другими хуками, которые работают в рабочем процессе.

**Ошибки, о которых не сообщает ни один тест:** в Jasmine и Cucumber промис, который отклоняется, когда не выполняется ни один тест или шаг, до завершения воркера (например, команда без `await` в последнем хуке `afterEach` или в хуке `after`), приводит к неудаче прогона, и воркер записывает его в лог как `Unhandled promise rejection that no test reports`. Воркер продолжает работу, поэтому репортеры всё равно записывают свои отчёты. Если хук ожидает этот промис, воркер завершается через 60 секунд после последней активности, также с отчётами. Ошибка, выброшенная, когда не выполняется ни один тест или шаг (например, в таймере), после начала тестов немедленно завершает воркер с отчётами. Когда воркер завершается таким образом, хуки, которые ещё не выполнились (например, `after` или `afterSession`), не выполняются. До начала тестов (в хуках `beforeSession` и `before` или во время запуска сессии) выброшенная ошибка немедленно завершает воркер без отчётов, поскольку ни один тест ещё не выполнялся, а отклонённый промис подчиняется описанным выше правилам. Во время выполнения тестов Mocha обрабатывает такие ошибки сама: она игнорирует необработанное отклонение промиса, а ошибка, выброшенная после завершения прогона, завершает воркер. Браузерный раннер (`runner: 'browser'`) эти правила не использует.

### onPrepare {#onprepare}

Выполняется один раз перед запуском всех воркеров.

Параметры:

- `config` (`object`): объект конфигурации WebdriverIO
- `param` (`object[]`): список сведений о capabilities

### onWorkerStart {#onworkerstart}

Выполняется перед созданием рабочего процесса и может использоваться для инициализации специфичного сервиса для этого воркера, а также для асинхронного изменения окружения выполнения.

Параметры:

- `cid` (`string`): id capability (например, 0-0)
- `caps` (`object`): содержит capabilities для сессии, которая будет создана в воркере
- `specs` (`string[]`): спецификации, которые будут выполнены в рабочем процессе
- `args` (`object`): объект, который будет объединён с основной конфигурацией после инициализации воркера
- `execArgv` (`string[]`): список строковых аргументов, передаваемых рабочему процессу

### onWorkerEnd {#onworkerend}

Выполняется сразу после завершения рабочего процесса.

Параметры:

- `cid` (`string`): id capability (например, 0-0)
- `exitCode` (`number`): 0 — успех, 1 — неудача. Воркер, завершённый сигналом, вместо этого сообщает `128` + номер сигнала, например `139` для `SIGSEGV`
- `specs` (`string[]`): спецификации, которые будут выполнены в рабочем процессе
- `retries` (`number`): количество использованных повторов на уровне спецификации, как определено в [_"Добавление повторов для отдельных файлов спецификаций"_](./Retry.md#add-retries-on-a-per-specfile-basis)
- `signal` (`string`): сигнал, завершивший воркер, например `SIGSEGV`, или `null`, если воркер завершился самостоятельно

### beforeSession {#beforesession}

Выполняется непосредственно перед инициализацией сессии webdriver и тестового фреймворка. Позволяет изменять конфигурацию в зависимости от capability или спецификации.

Параметры:

- `config` (`object`): объект конфигурации WebdriverIO
- `caps` (`object`): содержит capabilities для сессии, которая будет создана в воркере
- `specs` (`string[]`): спецификации, которые будут выполнены в рабочем процессе

### before {#before}

Выполняется перед началом выполнения тестов. На этом этапе у вас есть доступ ко всем глобальным переменным, таким как `browser`. Это идеальное место для определения пользовательских команд.

Параметры:

- `caps` (`object`): содержит capabilities для сессии, которая будет создана в воркере
- `specs` (`string[]`): спецификации, которые будут выполнены в рабочем процессе
- `browser` (`object`): экземпляр созданной сессии браузера/устройства

### beforeSuite {#beforesuite}

Хук, выполняемый перед началом набора тестов (только в Mocha/Jasmine)

Параметры:

- `suite` (`object`): сведения о наборе тестов

### beforeHook {#beforehook}

Хук, выполняемый *перед* началом хука внутри набора тестов (например, выполняется перед вызовом beforeEach в Mocha)

Параметры:

- `test` (`object`): сведения о тесте
- `context` (`object`): контекст теста (представляет объект World в Cucumber)

### afterHook {#afterhook}

Хук, выполняемый *после* завершения хука внутри набора тестов (например, выполняется после вызова afterEach в Mocha)

Параметры:

- `test` (`object`): сведения о тесте
- `context` (`object`): контекст теста (представляет объект World в Cucumber)
- `result` (`object`): результат хука (содержит свойства `error`, `result`, `duration`, `passed`, `retries`)

### beforeTest {#beforetest}

Функция, выполняемая перед тестом (только в Mocha, Jasmine и Vitest).

Параметры:

- `test` (`object`): сведения о тесте
- `context` (`object`): объект области видимости, с которым был выполнен тест

В Mocha и Jasmine выброс [`SevereServiceError`](./CustomServices.md#service-error-handling) в этом хуке приводит к неудаче теста: его тело не выполняется, а `afterTest` всё равно вызывается с этой ошибкой.

### beforeCommand {#beforecommand}

Выполняется перед выполнением команды WebdriverIO. Для команды элемента выполняется до того, как WebdriverIO начнёт ожидать элемент (см. [Автоматическое ожидание](./AutoWait.md)).

Параметры:

- `commandName` (`string`): имя команды
- `args` (`*`): аргументы, которые получит команда

### afterCommand {#aftercommand}

Выполняется после выполнения команды WebdriverIO. Для команды элемента выполняется после ожидания элемента. Когда WebdriverIO повторяет команду элемента (например, после устаревания элемента), хук получает результат или ошибку последней попытки.

Параметры:

- `commandName` (`string`): имя команды
- `args` (`*`): аргументы, которые получит команда
- `result` (`*`): результат команды
- `error` (`Error`): объект ошибки, если она возникла

### afterTest {#aftertest}

Функция, выполняемая после завершения теста (в Mocha, Jasmine и Vitest). Она также выполняется после того, как тест превысил таймаут. В Mocha следующий тест начинается после завершения этого хука (Mocha ожидает его ещё в течение одного таймаута теста, см. [Таймауты](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)).

Параметры:

- `test` (`object`): сведения о тесте
- `context` (`object`): объект области видимости, с которым был выполнен тест
- `result.error` (`Error`): объект ошибки, если тест не прошёл, иначе `undefined`
- `result.result` (`Any`): объект, возвращаемый тестовой функцией
- `result.duration` (`Number`): продолжительность теста
- `result.passed` (`Boolean`): true, если тест прошёл, иначе false
- `result.retries` (`Object`): информация о повторах отдельного теста, как определено для [Mocha и Jasmine](./Retry.md#rerun-single-tests-in-jasmine-or-mocha), а также для [Cucumber](./Retry.md#rerunning-in-cucumber), например `{ attempts: 0, limit: 0 }`, см.
- `result` (`object`): результат хука (содержит свойства `error`, `result`, `duration`, `passed`, `retries`)

В Mocha и Jasmine выброс [`SevereServiceError`](./CustomServices.md#service-error-handling) в этом хуке приводит к неудаче прошедшего теста, например если браузер записал ошибки в лог во время теста. Тест, который уже не прошёл, сохраняет свою собственную ошибку, а пропущенный тест остаётся пропущенным. Все хуки `afterTest` вызываются до того, как тест помечается как неудачный, поэтому они по-прежнему получают `result.passed` со значением `true`.

### afterSuite {#aftersuite}

Хук, выполняемый после завершения набора тестов (только в Mocha/Jasmine)

Параметры:

- `suite` (`object`): сведения о наборе тестов

### after {#after}

Выполняется после завершения всех тестов. У вас по-прежнему есть доступ ко всем глобальным переменным из теста.

Параметры:

- `result` (`number`): 0 — тесты прошли, 1 — тесты не прошли
- `caps` (`object`): содержит capabilities для сессии, которая будет создана в воркере
- `specs` (`string[]`): спецификации, которые будут выполнены в рабочем процессе

### afterSession {#aftersession}

Выполняется сразу после завершения сессии webdriver.

Параметры:

- `config` (`object`): объект конфигурации WebdriverIO
- `caps` (`object`): содержит capabilities для сессии, которая будет создана в воркере
- `specs` (`string[]`): спецификации, которые будут выполнены в рабочем процессе

### onComplete {#oncomplete}

Выполняется после завершения работы всех воркеров, когда процесс готовится к выходу. Ошибка, выброшенная в хуке onComplete, приведёт к неудаче прогона тестов.

Параметры:

- `exitCode` (`number`): 0 — успех, 1 — неудача
- `config` (`object`): объект конфигурации WebdriverIO
- `caps` (`object`): содержит capabilities для сессии, которая будет создана в воркере
- `result` (`object`): объект результатов, содержащий результаты тестов

### onReload {#onreload}

Выполняется при обновлении (перезагрузке) сессии.

Параметры:

- `oldSessionId` (`string`): ID старой сессии
- `newSessionId` (`string`): ID новой сессии

### beforeFeature {#beforefeature}

Выполняется перед Feature в Cucumber.

Параметры:

- `uri` (`string`): путь к feature-файлу
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): объект feature Cucumber

### afterFeature {#afterfeature}

Выполняется после Feature в Cucumber.

Параметры:

- `uri` (`string`): путь к feature-файлу
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): объект feature Cucumber

### beforeScenario {#beforescenario}

Выполняется перед Scenario в Cucumber.

Параметры:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): объект world, содержащий информацию о pickle и шаге теста
- `context` (`object`): объект World Cucumber

### afterScenario {#afterscenario}

Выполняется после Scenario в Cucumber.

Параметры:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): объект world, содержащий информацию о pickle и шаге теста
- `result` (`object`): объект результатов, содержащий результаты сценария
- `result.passed` (`boolean`): true, если сценарий прошёл
- `result.error` (`string`): стек ошибки, если сценарий не прошёл
- `result.duration` (`number`): продолжительность сценария в миллисекундах
- `context` (`object`): объект World Cucumber

### beforeStep {#beforestep}

Выполняется перед Step в Cucumber.

Параметры:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): объект шага Cucumber
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): объект сценария Cucumber
- `context` (`object`): объект World Cucumber

### afterStep {#afterstep}

Выполняется после Step в Cucumber.

Параметры:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): объект шага Cucumber
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): объект сценария Cucumber
- `result`: (`object`): объект результатов, содержащий результаты шага
- `result.passed` (`boolean`): true, если сценарий прошёл
- `result.error` (`string`): стек ошибки, если сценарий не прошёл
- `result.duration` (`number`): продолжительность сценария в миллисекундах
- `context` (`object`): объект World Cucumber

### beforeAssertion {#beforeassertion}

Хук, выполняемый перед утверждением (assertion) WebdriverIO.

Параметры:

- `params`: информация об утверждении
- `params.matcherName` (`string`): имя матчера, вызванного тестом (например, `toHaveTitle`). Для псевдонима это имя псевдонима (например, `toBeExisting`, а не `toExist`).
- `params.expectedValue`: значение, переданное в матчер
- `params.options`: параметры утверждения

### afterAssertion {#afterassertion}

Хук, выполняемый после утверждения (assertion) WebdriverIO.

Параметры:

- `params`: информация об утверждении
- `params.matcherName` (`string`): имя матчера, вызванного тестом (например, `toHaveTitle`). Для псевдонима это имя псевдонима (например, `toBeExisting`, а не `toExist`).
- `params.expectedValue`: значение, переданное в матчер
- `params.options`: параметры утверждения
- `params.result` (`object`): результат матчера с `pass` (`boolean`) и `message()`. `pass` равно `true`, когда значение соответствует ожидаемому, в том числе с `.not`: с `.not` утверждение проходит, когда `pass` равно `false`.
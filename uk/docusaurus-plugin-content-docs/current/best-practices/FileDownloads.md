---
id: file-download
title: Завантаження файлів
description: "Налаштування каталогів завантаження для Chrome, Firefox та Edge, очікування завершення завантажень і перевірка завантажених файлів у різних браузерах."
---

Під час автоматизації завантаження файлів у веб-тестуванні важливо обробляти їх однаково в різних браузерах, щоб забезпечити надійне виконання тестів.

Тут ми наводимо найкращі практики щодо завантаження файлів і показуємо, як налаштувати каталоги завантаження для **Google Chrome**, **Mozilla Firefox** та **Microsoft Edge**.

## Шляхи завантаження {#download-paths}

**Жорстке кодування** шляхів завантаження в тестових скриптах може призвести до проблем із підтримкою та переносимістю. Використовуйте **відносні шляхи** для каталогів завантаження, щоб забезпечити переносимість і сумісність у різних середовищах.

```javascript
// 👎
// Жорстко закодований шлях завантаження
const downloadPath = '/path/to/downloads';

// 👍
// Відносний шлях завантаження
const downloadPath = path.join(__dirname, 'downloads');
```

## Стратегії очікування {#wait-strategies}

Відсутність належних стратегій очікування може призвести до станів гонитви або ненадійних тестів, особливо щодо завершення завантаження. Застосовуйте **явні** стратегії очікування, щоб дочекатися завершення завантаження файлів і забезпечити синхронізацію між кроками тесту.

```javascript
// 👎
// Немає явного очікування завершення завантаження
await browser.pause(5000);

// 👍
// Очікування завершення завантаження файлу
await waitUntil(async ()=> await fs.existsSync(downloadPath), 5000);
```

## Налаштування каталогів завантаження {#configuring-download-directories}

Щоб змінити поведінку завантаження файлів для **Google Chrome**, **Mozilla Firefox** та **Microsoft Edge**, вкажіть каталог завантаження в capabilities WebDriverIO:

<Tabs
defaultValue="chrome"
values={[
{label: 'Chrome', value: 'chrome'},
{label: 'Firefox', value: 'firefox'},
{label: 'Microsoft Edge', value: 'edge'},
]
}>

<TabItem value='chrome'>

```javascript reference title="wdio.conf.js"

https://github.com/webdriverio/example-recipes/blob/84dda93011234d0b2a34ee0cfb3cdfa2a06136a5/testDownloadBehavior/wdio.conf.js#L8-L16

```

</TabItem>

<TabItem value='firefox'>

```javascript reference title="wdio.conf.js"

https://github.com/webdriverio/example-recipes/blob/84dda93011234d0b2a34ee0cfb3cdfa2a06136a5/testDownloadBehavior/wdio.conf.js#L20-L32

```

</TabItem>

<TabItem value='edge'>

```javascript reference title="wdio.conf.js"

https://github.com/webdriverio/example-recipes/blob/84dda93011234d0b2a34ee0cfb3cdfa2a06136a5/testDownloadBehavior/wdio.conf.js#L36-L44

```

</TabItem>

</Tabs>

Приклад реалізації дивіться в [рецепті WebdriverIO Test Download Behavior](https://github.com/webdriverio/example-recipes/tree/main/testDownloadBehavior).

## Налаштування завантажень у браузерах Chromium {#configuring-chromium-browser-downloads}

Шлях завантаження для браузерів __на базі Chromium__ (таких як Chrome, Edge, Brave тощо) можна змінити за допомогою методу WebDriverIO `getPuppeteer`, який надає доступ до Chrome DevTools.

```javascript
const page = await browser.getPuppeteer();
// Ініціювати сесію CDP:
const cdpSession = await page.target().createCDPSession();
// Встановити шлях завантаження:
await cdpSession.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadPath });
```

## Обробка завантаження кількох файлів {#handling-multiple-file-downloads}

У сценаріях, що передбачають завантаження кількох файлів, важливо застосовувати стратегії для ефективного керування кожним завантаженням і його перевірки. Розгляньте такі підходи:

__Послідовна обробка завантажень:__ Завантажуйте файли по одному та перевіряйте кожне завантаження, перш ніж розпочати наступне, щоб забезпечити впорядковане виконання та точну перевірку.

__Паралельна обробка завантажень:__ Використовуйте техніки асинхронного програмування, щоб запускати завантаження кількох файлів одночасно й оптимізувати час виконання тестів. Впровадьте надійні механізми перевірки всіх завантажень після їх завершення.

## Міркування щодо кросбраузерної сумісності {#cross-browser-compatibility-considerations}

Хоча WebDriverIO надає уніфікований інтерфейс для автоматизації браузерів, важливо враховувати відмінності в поведінці та можливостях браузерів. Тестуйте функціональність завантаження файлів у різних браузерах, щоб забезпечити сумісність і узгодженість.

__Налаштування для конкретних браузерів:__ Коригуйте налаштування шляху завантаження та стратегії очікування з урахуванням відмінностей у поведінці та параметрах Chrome, Firefox, Edge та інших підтримуваних браузерів.

__Сумісність версій браузерів:__ Регулярно оновлюйте версії WebDriverIO та браузерів, щоб користуватися найновішими функціями та покращеннями, водночас забезпечуючи сумісність з наявним набором тестів.
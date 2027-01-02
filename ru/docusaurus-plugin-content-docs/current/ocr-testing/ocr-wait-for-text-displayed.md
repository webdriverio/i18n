---
id: ocr-wait-for-text-displayed
title: ocrWaitForTextDisplayed
description: "Ожидание появления определённого текста на экране с помощью ocrWaitForTextDisplayed из OCR-сервиса."
---

Ожидает, пока определённый текст не отобразится на экране.

## Использование {#usage}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
});
```

## Вывод {#output}

### Логи {#logs}

```log
[0-0] 2024-05-26T04:32:52.005Z INFO webdriver: COMMAND ocrWaitForTextDisplayed(<object>)
......................
# ocrWaitForTextDisplayed под капотом использует ocrGetElementPositionByText, поэтому в логах вы видите команду ocrGetElementPositionByText
[0-0] 2024-05-26T04:32:52.735Z INFO @wdio/ocr-service:ocrGetElementPositionByText: Multiple matches were found based on the word "specFileRetries". The match "specFileRetries" with score "100%" will be used.
```

## Параметры {#options}

### `text` {#text}

<Option type="string" required="yes">

Текст, который вы хотите найти, чтобы кликнуть по нему.

</Option>
#### Пример {#example}

```js
await browser.ocrWaitForTextDisplayed({ text: "specFileRetries" });
```

### `timeout` {#timeout}

<Option type="number" default="18000 (18 seconds)" required="no">

Время в миллисекундах. Учтите, что процесс OCR может занимать некоторое время, поэтому не устанавливайте слишком маленькое значение.

</Option>
#### Пример {#example-1}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries"
    timeout: 25000 // ожидание 25 секунд
});
```

### `timeoutMsg` {#timeoutmsg}

<Option type="string" default={`Could not find the text "{selector}" within the requested time.`} required="no">

Переопределяет сообщение об ошибке по умолчанию.

</Option>
#### Пример {#example-2}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries"
    timeoutMsg: "My new timeout message."
});
```

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

Чем выше контрастность, тем темнее изображение, и наоборот. Это может помочь найти текст на изображении. Принимает значения от `-1` до `1`.

</Option>
#### Пример {#example-3}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    contrast: 0.5,
});
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

Область поиска на экране, в которой OCR должен искать текст. Это может быть элемент или прямоугольник, содержащий `x`, `y`, `width` и `height`

</Option>
#### Пример {#example-4}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    haystack: $("elementSelector"),
});

// ИЛИ
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    haystack: await $("elementSelector"),
});

// ИЛИ
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    haystack: {
        x: 10,
        y: 50,
        width: 300,
        height: 75,
    },
});
```

### `language` {#language}

<Option type="string" default="eng" required="No">

Язык, который будет распознавать Tesseract. Подробнее можно узнать [здесь](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions), а список поддерживаемых языков находится [здесь](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts).

</Option>
#### Пример {#example-5}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    // Использовать нидерландский язык
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```

### `fuzzyFindOptions` {#fuzzyfindoptions}

С помощью следующих параметров можно изменить нечёткую логику поиска текста. Это может помочь найти более точное совпадение

#### `fuzzyFindOptions.distance` {#fuzzyfindoptionsdistance}

<Option type="number" default="100" required="no">

Определяет, насколько близко совпадение должно находиться к нечёткой позиции (заданной параметром location). Точное совпадение букв, находящееся на расстоянии distance символов от нечёткой позиции, будет оценено как полное несовпадение. Значение distance, равное 0, требует, чтобы совпадение находилось точно в указанной позиции. Значение distance, равное 1000, потребует, чтобы идеальное совпадение находилось в пределах 800 символов от позиции, чтобы быть найденным при пороге (threshold) 0.8.

</Option>
##### Пример {#example-6}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        distance: 20,
    },
});
```

#### `fuzzyFindOptions.location` {#fuzzyfindoptionslocation}

<Option type="number" default="0" required="no">

Определяет, где примерно в тексте ожидается найти шаблон.

</Option>
##### Пример {#example-7}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        location: 20,
    },
});
```

#### `fuzzyFindOptions.threshold` {#fuzzyfindoptionsthreshold}

<Option type="number" default="0.6" required="no">

Определяет, в какой момент алгоритм сопоставления прекращает поиск. Порог 0 требует идеального совпадения (как букв, так и позиции), порог 1.0 соответствует чему угодно.

</Option>
##### Пример {#example-8}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        threshold: 0.8,
    },
});
```

#### `fuzzyFindOptions.isCaseSensitive` {#fuzzyfindoptionsiscasesensitive}

<Option type="boolean" default="false" required="no">

Должен ли поиск учитывать регистр.

</Option>
##### Пример {#example-9}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        isCaseSensitive: true,
    },
});
```

#### `fuzzyFindOptions.minMatchCharLength` {#fuzzyfindoptionsminmatchcharlength}

<Option type="number" default="2" required="no">

Будут возвращены только те совпадения, длина которых превышает это значение. (Например, если вы хотите игнорировать в результатах совпадения из одного символа, установите значение 2)

</Option>
##### Пример {#example-10}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        minMatchCharLength: 5,
    },
});
```

#### `fuzzyFindOptions.findAllMatches` {#fuzzyfindoptionsfindallmatches}

<Option type="number" default="false" required="no">

Если `true`, функция сопоставления продолжит работу до конца шаблона поиска, даже если идеальное совпадение в строке уже найдено.

</Option>
##### Пример {#example-11}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        findAllMatches: 100,
    },
});
```
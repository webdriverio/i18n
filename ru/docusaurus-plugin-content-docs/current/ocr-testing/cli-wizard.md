---
id: cli-wizard
title: CLI-мастер
description: "Проверьте, какой текст сервис OCR может найти на изображении, не запуская тест, с помощью CLI-мастера OCR."
---

С помощью CLI-мастера OCR можно проверить, какой текст может быть найден на изображении, не запуская тест. Для этого нужно только следующее:

-   у вас установлен `@wdio/ocr-service` в качестве зависимости, см. [Начало работы](./getting-started)
-   изображение, которое вы хотите обработать

Затем выполните следующую команду, чтобы запустить мастер

```sh
npx ocr-service
```

Запустится мастер, который проведёт вас через шаги выбора изображения и использования haystack, а также расширенного режима. Задаются следующие вопросы

## How would you like to specify the file? {#how-would-you-like-to-specify-the-file}

Можно выбрать один из следующих вариантов

-   Use a "file explorer"
-   Type the file path manually

### Use a "file explorer" {#use-a-file-explorer}

CLI-мастер позволяет использовать «проводник» для поиска файлов в вашей системе. Поиск начинается с папки, из которой вы вызываете команду. После выбора изображения (используйте клавиши со стрелками и клавишу ENTER) вы перейдёте к следующему вопросу

### Type the file path manually {#type-the-file-path-manually}

Это прямой путь к файлу где-либо на вашем локальном компьютере

### Would you like to use a haystack? {#would-you-like-to-use-a-haystack}

Здесь вы можете выбрать область, которую необходимо обработать. Это может ускорить процесс или сократить/сузить объём текста, который может найти движок OCR. Вам нужно указать данные `x`, `y`, `width`, `height`, отвечая на следующие вопросы:

-   Enter the x coordinate:
-   Enter the y coordinate:
-   Enter the width:
-   Enter the height:

## Do you want to use the advanced mode? {#do-you-want-to-use-the-advanced-mode}

Расширенный режим включает дополнительные возможности, такие как:

-   настройка контраста
-   другие возможности появятся в будущем

## Демонстрация {#demo}

Вот демонстрация

<video controls width="100%">
  <source src="/img/ocr/ocr-service-cli.mp4" />
</video>
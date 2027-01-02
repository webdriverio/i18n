---
id: cli-wizard
title: CLI-майстер
description: "Перевірте, який текст сервіс OCR може знайти на зображенні, без запуску тесту, за допомогою CLI-майстра OCR."
---

Ви можете перевірити, який текст можна знайти на зображенні, без запуску тесту, використовуючи CLI-майстер OCR. Для цього потрібно лише:

-   встановити `@wdio/ocr-service` як залежність, див. [Початок роботи](./getting-started)
-   зображення, яке ви хочете обробити

Потім виконайте таку команду, щоб запустити майстер

```sh
npx ocr-service
```

Це запустить майстер, який проведе вас через кроки вибору зображення та використання haystack, а також розширеного режиму. Ставляться такі запитання

## How would you like to specify the file? {#how-would-you-like-to-specify-the-file}

Можна вибрати один із таких варіантів

-   Use a "file explorer"
-   Type the file path manually

### Use a "file explorer" {#use-a-file-explorer}

CLI-майстер надає можливість використовувати "файловий провідник" для пошуку файлів у вашій системі. Він починає з папки, з якої ви викликали команду. Після вибору зображення (використовуйте клавіші зі стрілками та клавішу ENTER) ви перейдете до наступного запитання

### Type the file path manually {#type-the-file-path-manually}

Це прямий шлях до файлу десь на вашому локальному комп'ютері

### Would you like to use a haystack? {#would-you-like-to-use-a-haystack}

Тут ви можете вибрати область, яку потрібно обробити. Це може пришвидшити процес або зменшити/звузити обсяг тексту, який може знайти рушій OCR. Вам потрібно надати дані `x`, `y`, `width`, `height`, відповівши на такі запитання:

-   Enter the x coordinate:
-   Enter the y coordinate:
-   Enter the width:
-   Enter the height:

## Do you want to use the advanced mode? {#do-you-want-to-use-the-advanced-mode}

Розширений режим міститиме додаткові функції, як-от:

-   налаштування контрастності
-   інші функції з'являться в майбутньому

## Демонстрація {#demo}

Ось демонстрація

<video controls width="100%">
  <source src="/img/ocr/ocr-service-cli.mp4" />
</video>
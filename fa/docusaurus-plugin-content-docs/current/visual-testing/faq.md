---
id: faq
title: سوالات متداول
description: "پاسخ سوالات رایج درباره تست بصری، مانند به‌روزرسانی تصاویر مبنا، رفع خطاهای نصب canvas و ارتقا به نسخه 10 را بیابید."
---

### آیا وقتی می‌خواهم `check(Screen/Element/FullPageScreen)` را اجرا کنم، باید از متدهای `save(Screen/Element/FullPageScreen)` استفاده کنم؟ {#do-i-need-to-use-a-savescreenelementfullpagescreen-methods-when-i-want-to-run-checkscreenelementfullpagescreen}

خیر، نیازی به این کار نیست. `check(Screen/Element/FullPageScreen)` این کار را به‌طور خودکار برای شما انجام می‌دهد.

### تست‌های بصری من به دلیل وجود تفاوت شکست می‌خورند، چگونه می‌توانم تصویر مبنا (baseline) را به‌روزرسانی کنم؟ {#my-visual-tests-fail-with-a-difference-how-can-i-update-my-baseline}

می‌توانید تصاویر مبنا را از طریق خط فرمان و با افزودن آرگومان `--update-visual-baseline` به‌روزرسانی کنید. این کار

-   به‌طور خودکار اسکرین‌شات واقعی گرفته‌شده را کپی کرده و در پوشه baseline قرار می‌دهد
-   اگر تفاوت‌هایی وجود داشته باشد، اجازه می‌دهد تست موفق شود زیرا تصویر مبنا به‌روزرسانی شده است

**نحوه استفاده:**

```sh
npm run test.local.desktop  --update-visual-baseline
```

هنگام اجرا در حالت لاگ info/debug، لاگ‌های زیر را مشاهده خواهید کرد

```logs
[0-0] ..............
[0-0] #####################################################################################
[0-0]  INFO:
[0-0]  Updated the actual image to
[0-0]  /Users/wswebcreation/Git/wdio/visual-testing/localBaseline/chromel/demo-chrome-1366x768.png
[0-0] #####################################################################################
[0-0] ..........
```

### عرض و ارتفاع نمی‌توانند منفی باشند {#width-and-height-cannot-be-negative}

ممکن است خطای `Width and height cannot be negative` رخ دهد. در ۹ مورد از ۱۰ مورد، این خطا مربوط به ایجاد تصویر از عنصری است که در محدوده دید نیست. لطفاً همیشه پیش از تلاش برای گرفتن تصویر از یک عنصر، مطمئن شوید که آن عنصر در محدوده دید قرار دارد.

### نصب Canvas در ویندوز با لاگ‌های Node-Gyp ناموفق بود {#installation-of-canvas-on-windows-failed-with-node-gyp-logs}

اگر به دلیل خطاهای Node-Gyp با مشکلاتی در نصب Canvas در ویندوز مواجه شدید، لطفاً توجه داشته باشید که این موضوع فقط مربوط به نسخه 4 و پایین‌تر است. برای جلوگیری از این مشکلات، ارتقا به نسخه 5 یا بالاتر را در نظر بگیرید که این وابستگی‌ها را ندارد. نسخه‌های 5 تا 9 از [Jimp](https://github.com/jimp-dev/jimp) برای پردازش تصویر استفاده می‌کردند؛ نسخه 10 به بعد از [fast-png](https://github.com/image-js/fast-png) و [Pixelmatch](https://github.com/mapbox/pixelmatch) بدون هیچ وابستگی بومی (native) استفاده می‌کنند.

اگر همچنان نیاز به حل مشکلات نسخه 4 دارید، لطفاً موارد زیر را بررسی کنید:

-   بخش Node Canvas در راهنمای [شروع به کار](/docs/visual-testing#system-requirements)
-   [این پست](https://spin.atomicobject.com/2019/03/27/node-gyp-windows/) برای رفع مشکلات Node-Gyp در ویندوز. (با تشکر از [IgorSasovets](https://github.com/IgorSasovets))

### به نسخه 11 ارتقا دادم، چرا درصد عدم تطابق تغییر کرد؟ {#i-upgraded-to-v11-why-did-a-mismatch-percentage-change}

در نسخه 11، موتور مقایسه pixelmatch 8 است که تفاوت‌های رنگی را در فضای رنگی OKLab و با فاصله HyAB به‌جای YIQ اندازه‌گیری می‌کند. مقیاس آستانه (`0` تا `1`) و پیش‌تنظیم‌های `ignore*` تغییری نکرده‌اند، اما تعداد پیکسل‌های متفاوت برای همان تصاویر ممکن است کمی تغییر کند (حدود ‎−3٪ تا ‎+3٪ در اسکرین‌شات‌های واقعی). اگر یک بررسی به درصد عدم تطابق دقیق یا تلورانس سخت‌گیرانه وابسته است، آن را دوباره بررسی کنید و تنها زمانی که نتیجه جدید درست است، تصویر مبنا را با `--update-visual-baseline` به‌روزرسانی کنید. برخی اصلاحات نیز ممکن است یک بار تصویر مبنا را تغییر دهند، برای مثال اسکرین‌شات‌های عنصر در iOS از عناصری که بزرگ‌تر از viewport هستند و دیگر ناحیه سیاه ندارند. [راهنمای مهاجرت به نسخه 11](https://github.com/webdriverio/visual-testing/blob/main/docs/v11-migration.md) را ببینید.

### به نسخه 10 ارتقا دادم، چرا تست‌های بصری من شکست می‌خورند؟ {#i-upgraded-to-v10-why-are-my-visual-tests-failing}

موتور مقایسه در نسخه 10 از ResembleJS به [Pixelmatch](https://github.com/mapbox/pixelmatch) تغییر کرد. Pixelmatch به‌جای RGB خام از یک مدل رنگی ادراکی (YIQ) استفاده می‌کند، بنابراین درصدهای عدم تطابق با نسخه 9 متفاوت هستند. تست‌های شما خراب نشده‌اند؛ فقط لازم است تصاویر مبنا یک بار دوباره تولید شوند. تست‌های خود را با `--update-visual-baseline` اجرا کنید تا مقادیر جدید پذیرفته شوند، یا پوشه baseline خود را حذف کنید و اجازه دهید `autoSaveBaseline` آن را دوباره ایجاد کند.
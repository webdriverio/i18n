---
id: export
title: خروجی گرفتن از یک نشست به‌صورت تست
description: مراحلی را که در wdio session اجرا کرده‌اید به یک spec، page objectها و دستورات سفارشی تبدیل کنید.
---

`export` از مراحل ضبط‌شده یک spec می‌نویسد. Refها با selectorهای پایدار جایگزین می‌شوند. برای یک صفحهٔ وب، نخستین مورد از موارد زیر که دقیقاً با یک عنصر مطابقت داشته باشد استفاده می‌شود: یک test id (`data-testid`، `data-test`، `data-qa`)، یک [role selector](/docs/selectors#role-selector) مانند `role/button[name="Add to cart"]`، یک نام دسترس‌پذیر (`aria/Add to cart`)، یک id، متن یک دکمه یا لینک، نام یک فیلد فرم، و در نهایت یک مسیر CSS.

یک role selector یا نام دسترس‌پذیر زمانی نادیده گرفته می‌شود که نامی که snapshot محاسبه کرده ممکن است با نامی که driver محاسبه می‌کند یکسان نباشد، برای مثال نامی که کنار یک آیکون قرار دارد، دارای فاصلهٔ نشکن (non-breaking space) است یا در چند عنصر بلوکی پخش شده است. این موضوع در WebDriver BiDi و در نشست‌های کلاسیک رخ می‌دهد و به‌جای آن از متن یا مسیر CSS استفاده می‌شود. وقتی عنصر هیچ selectorی نداشته باشد، مانند یکی از چند دکمهٔ بی‌نام درون shadow rootها، عمل همچنان روی ref اجرا می‌شود. این مرحله به‌صورت `ref('e12')` همراه با یک توضیح ضبط می‌شود: در نشست دوباره اجرا می‌شود، اما `export` با پیام `Step N still contains ref()` متوقف می‌شود تا زمانی که آن مرحله حذف شود یا با یک selector بازنویسی شود.

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

`history` مراحل را پیش از خروجی گرفتن چاپ می‌کند. `history clear` آن‌ها را پاک می‌کند.

## Page objectها {#page-objects}

`--page-objects` یک page object در کنار spec می‌نویسد. Selectorها بر اساس مسیری که روی آن اجرا شده‌اند گروه‌بندی می‌شوند. یک `$('…')` لفظی در یک مرحلهٔ ضبط‌شده به یک getter تبدیل می‌شود. `$$`، رشته‌هایی که به‌طور اتفاقی شامل `$('…')` هستند، و یک `$(selector)` پویا همان‌طور که هستند باقی می‌مانند.

```sh
npx wdio session export --page-objects --out test/specs/cart.e2e.ts
```

این دستور از بازنویسی page objectی که از قبل در پوشهٔ خروجی وجود دارد خودداری می‌کند. ابتدا `--out` را تغییر دهید یا آن فایل را حذف کنید. خود فایل spec دوباره نوشته می‌شود.

یک `import` در ابتدای یک مرحلهٔ `exec` به بالای spec، بیرون از تابع تست، منتقل می‌شود.

## Helperها {#helpers}

وقتی یک مرحله برای `exec` بیش از حد طولانی است، فایلی در `.wdio/helpers/` اضافه کنید. هر فایل به‌صورت default یک تابع export می‌کند که browser را دریافت می‌کند و با `addCommand` دستورات را ثبت می‌کند. importهای نسبی نسبت به همان فایل باقی می‌مانند. importهای مستقیم پکیج‌ها از پروژه resolve می‌شوند.

```js title=".wdio/helpers/login.js"
import { mark } from './util.js'

export default function login (browser) {
    browser.addCommand('fillLogin', async (email) => {
        await browser.$('#email').setValue(email + mark)
    })
}
```

Helperها هنگام باز شدن نشست و همچنین با `npx wdio session helpers --reload` بارگذاری می‌شوند. اگر `.wdio/helpers` هنوز وجود نداشته باشد، نشست منتظر ایجاد آن می‌ماند و آن را زیر نظر می‌گیرد. Helperها در تست خروجی به دستورات سفارشی تبدیل می‌شوند.

## گام‌های بعدی {#next-steps}

- [اجرای کد](/docs/session/exec) — مراحلی که `export` ضبط می‌کند
- [دستورات](/docs/session-commands) — فلگ‌های `export`، `history` و `helpers`
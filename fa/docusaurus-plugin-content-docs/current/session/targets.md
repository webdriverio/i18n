---
id: targets
title: اهداف جلسه
description: با wdio session یک مرورگر، اپلیکیشن موبایل، اپلیکیشن دسکتاپ، اپلیکیشن Electron یا یک دستگاه ابری را باز کنید.
---

`wdio session open` جلسه را شروع می‌کند. آرگومان اول، هدف است. از جلسه‌ی `default` دوباره استفاده کنید. فقط زمانی `-s <name>` را ارسال کنید که همزمان به دو جلسه نیاز دارید. وقتی هدف به Appium، یک درایور دسکتاپ یا اعتبارنامه‌های ابری نیاز دارد، ابتدا `npx wdio session doctor <target>` را اجرا کنید.

پخش‌کننده‌های Chrome، Android و Electron همگی [اپلیکیشن دمو WebdriverIO](https://github.com/webdriverio/native-demo-app) را هدایت می‌کنند (اپلیکیشن آزمایشی Expo، تگ `v2.2.0`). Chrome و Electron از یک وب‌سرور محلی Expo در یک پنجره‌ی معمولی دسکتاپ استفاده می‌کنند. Android فایل [apk نسخه‌ی v2.2.0](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk) (`com.wdiodemoapp`) را نصب می‌کند. iOS اپلیکیشن شبیه‌ساز v2.2.0 (`org.wdiodemoapp`) را نصب می‌کند و از `touchId` استفاده می‌کند. هر پخش‌کننده فرمان را تایپ می‌کند، سپس پنجره نتیجه را نشان می‌دهد. مکث کنید، یا به فرمان قبلی یا بعدی بروید تا خطی را که پنجره را تغییر داده بخوانید.

مسیر مشترک این است: اپلیکیشن را باز کنید، با `alice@webdriver.io` / `supersecret` وارد شوید، به لوگوی ربات برسید ("You found me!!!")، سپس پازل ۹ قطعه‌ای را کامل کنید. Chrome و Electron همچنین یک موقعیت مکانی و یک ساعت شبانه را در نمای Weather تنظیم می‌کنند، WebView درون‌برنامه‌ای صفحه‌ی اصلی WebdriverIO را باز می‌کنند و کاروسل را می‌کشند. پخش‌کننده‌ی Android صفحه‌ی swipe بومی را تا آن ربات اسکرول می‌کند. `export` یک spec از نوع Mocha از هر جلسه‌ای که همین الان هدایت کردید می‌نویسد.

<a id="postcard"></a>

## مرورگرها

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session open firefox http://localhost:3000
npx wdio session open edge http://localhost:3000
npx wdio session open safari http://localhost:3000
```

Chrome به‌صورت headless باز می‌شود. برای نمایش پنجره `--headed` را اضافه کنید. Chrome، Firefox و Edge اگر نصب نباشند، در اولین استفاده دانلود می‌شوند. Safari به macOS نیاز دارد.

### User agent در حالت headless

Chrome و Edge در حالت headless خود را در user agent با `HeadlessChrome/<version>` معرفی می‌کنند. یک پنجره‌ی قابل مشاهده از همان مرورگر `Chrome/<version>` را ارسال می‌کند. بسیاری از سایت‌ها درخواست‌هایی با توکن headless را رد می‌کنند: Akamai پاسخ "Access Denied" می‌دهد و Cloudflare پیام "Just a moment..." را نشان می‌دهد. آن‌ها بر اساس خود درخواست تصمیم می‌گیرند، پیش از اینکه هیچ اسکریپتی از صفحه اجرا شود. در این صورت یک agent صفحه‌ی مسدودسازی‌ای را می‌بیند که فردی که همان سایت را باز می‌کند هرگز با آن مواجه نمی‌شود.

بنابراین یک جلسه‌ی headless در Chrome یا Edge همان user agentی را ارسال می‌کند که یک پنجره‌ی قابل مشاهده از همان مرورگر ارسال می‌کرد. این فقط توکن را تغییر می‌دهد. خودکارسازی را پنهان نمی‌کند:

- `navigator.webdriver` همچنان `true` می‌ماند.
- نشانگرهای خود chromedriver همچنان روی صفحه هستند.
- سایت‌هایی که خودکارسازی را بررسی می‌کنند همچنان آن را می‌بینند.

تا زمانی که user agent بازنویسی شده است، Chrome هیچ user agent client hintی ارسال نمی‌کند، بنابراین `navigator.userAgentData.brands` خالی است. این بازنویسی به WebDriver BiDi نیاز دارد، بنابراین جلسه‌ای که با `--no-bidi` باز شود user agent حالت headless را حفظ می‌کند.

برای ارسال یک user agent مشخص، آن را به‌عنوان آرگومان مرورگر ارسال کنید. در این صورت جلسه به user agent دست نمی‌زند:

```sh
npx wdio session open chrome https://example.com --arg=--user-agent="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/154.0.0.0 Safari/537.36"
```

اگر سایتی همچنان بررسی ربات را نشان می‌دهد، یک پنجره‌ی قابل مشاهده با `--headed` را امتحان کنید. اگر آن هم مسدود شد، سایت به مرورگرهای خودکار اجازه‌ی ورود نمی‌دهد. به‌جای تلاش برای عبور از این بررسی، آن را گزارش دهید.

یک پنجره‌ی headed در Chrome نوار تب‌ها و نوار آدرس خود را حفظ می‌کند و همین‌طور آن را از یک پنجره‌ی Electron تشخیص می‌دهید. `--viewport 1280x800` یک صفحه‌ی معمولی مرورگر است. در وب، اپلیکیشن از یک نوار کناری سمت چپ استفاده می‌کند. لوگوی WebdriverIO در بالای آن نوار کناری قرار دارد. آیتم‌ها عبارت‌اند از Home، Weather، Web، Login، Forms، Swipe، Drag، Perms و Data. صفحه‌ی اصلی، مرورگر و دسکتاپ را در کنار iOS و Android فهرست می‌کند.

Weather مقادیر `navigator.geolocation` و `Date` را می‌خواند. `geolocation 35.6762 139.6503` توکیو است. این در بارگذاری بعدی اعمال می‌شود، بنابراین پیش از `click "aria/Weather"` فرمان `reload` را اجرا کنید. سپس ویجت توکیو، ۲۱ درجه و باران را نشان می‌دهد. `emulate clock 2026-06-21T23:30:00Z` همان کارت را از آسمان روز به آسمان شب تغییر می‌دهد و ساعت را روی 11:30 PM تنظیم می‌کند. یک `emulate clock` دوم جایگزین اولی می‌شود.

تب WebView آدرس `https://webdriver.io/` را درون اپلیکیشن بارگذاری می‌کند. Login حدود ۱.۵ ثانیه صبر می‌کند، سپس دیالوگی باز می‌کند که متن آن `Success` و `You are logged in!` است. دکمه‌ی LOGIN تا زمانی که این انتظار روی صفحه است، یک کنترل نارنجی ۲۰۰×۵۰ باقی می‌ماند. `dialog accept` دیالوگ را می‌بندد. `swipe` فقط مخصوص موبایل است. برای ورق زدن کاروسل، `[data-testid=Carousel]` را دو بار روی `aria/Next card` بکشید. بیلد وب ضبط‌شده به `pointerup` روی `document` گوش می‌دهد، بنابراین کشیدن می‌تواند روی کاروسل شروع شود و اشاره‌گر می‌تواند روی `Next card` رها شود که بیرون از کاروسل قرار دارد. `scroll down --px 560` ربات WebdriverIO را به دید می‌آورد. عنوان زیر آن "You found me!!!" است. قطعات پازل `aria/drag-l2` تا `aria/drag-l3` هستند که روی هدف متناظر `aria/drop-…` رها می‌شوند. ترتیب سینی `l2`، `r3`، `r1`، `c1`، `c3`، `r2`، `c2`، `l1`، `l3` است.

```sh
npx wdio session open chrome http://127.0.0.1:8081 --headed --viewport 1280x800
npx wdio session geolocation 35.6762 139.6503
npx wdio session reload
npx wdio session click "aria/Weather"
npx wdio session emulate clock 2026-06-21T23:30:00Z
npx wdio session click "aria/Webview"
npx wdio session click "aria/Login"
npx wdio session fill "aria/input-email" "alice@webdriver.io"
npx wdio session fill "aria/input-password" "supersecret"
npx wdio session click "aria/button-LOGIN"
npx wdio session dialog accept
npx wdio session click "aria/Swipe"
npx wdio session drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session scroll down --px 560
npx wdio session click "aria/Drag"
npx wdio session drag "aria/drag-l2" "aria/drop-l2"
```

`drag` را برای `r3`، `r1`، `c1`، `c3`، `r2`، `c2`، `l1` و `l3` تکرار کنید.

<SessionTarget id="browser" />

`--viewport 1280x720` اندازه‌ی اولیه را تنظیم می‌کند. `--arg` یک آرگومان مرورگر اضافه می‌کند و می‌تواند تکرار شود. `--profile <dir>` یک پروفایل را بین دفعات باز کردن حفظ می‌کند.

<a id="boarding-pass"></a>
<a id="on-your-laptop"></a>
<a id="on-a-phone"></a>

## Android و iOS

Android و iOS از طریق Appium 3 اجرا می‌شوند. `doctor android` نبود سرور یا درایور را همراه با فرمان نصب گزارش می‌دهد.

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`. یک پکیج Android نصب‌شده از `--package` و `--activity` استفاده می‌کند. وب موبایل به‌جای اپلیکیشن از `--browser chrome` یا `--browser safari` استفاده می‌کند. `--appium-url http://127.0.0.1:4723/` به سروری که از قبل در حال اجراست متصل می‌شود. یک URL اپلیکیشن ابری مانند `bs://…` به‌صورت `--app` عبور داده می‌شود و به‌عنوان فایل محلی در نظر گرفته نمی‌شود.

<a id="native-boarding-pass"></a>

### اپلیکیشن دمو بومی

روی یک شبیه‌ساز یا دستگاه، همان اپلیکیشن آزمایشی apk نسخه‌ی v2.2.0 است:

```sh
curl -fsSL -o android.wdio.native.app.v2.2.0.apk \
    https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk
adb install -r android.wdio.native.app.v2.2.0.apk
```

`open` تا هشت دقیقه صبر می‌کند. UiAutomator2 پیش از اینکه اپلیکیشن قابل استفاده شود یک سرور نصب می‌کند و instrumentation را شروع می‌کند، و این کندتر از اجرای یک مرورگر است. درخواست اول دوباره تلاش نمی‌شود: یک تلاش مجدد، جلسه‌ی دوم Appium را روی همان دستگاه شروع می‌کند در حالی که اولی هنوز در حال نصب است. `tap "~Login"`، `fill`، سپس `tap "~button-LOGIN"` با همان ایمیل و رمز عبور وارد می‌شود. روی صفحه‌های کوتاه، دکمه‌ی LOGIN پایین‌تر از ناحیه‌ی قابل مشاهده قرار دارد، بنابراین پیش از آن tap، `~Login-screen` را اسکرول کنید. `dialog accept` هشدار موفقیت را می‌بندد و باید پس از نمایش آن هشدار روی صفحه اجرا شود. متن هشدار `Success` / `You are logged in!` است.

دکمه‌ی اثر انگشت `~button-biometric` است. این دکمه فقط پس از ثبت یک اثر انگشت روی فرم ورود قرار می‌گیرد، بنابراین این پخش‌کننده روی آن tap نمی‌کند. `exec -e "await browser.fingerPrint(1)"` به درخواست سیستم پاسخ می‌دهد (`fingerPrint` فقط مخصوص Android است؛ هیچ زیرفرمان `wdio session` برای آن وجود ندارد).

`tap "~Webview"` همان WebView درون‌برنامه‌ای `https://webdriver.io/` است. روی یک شبیه‌ساز نرم‌افزاری تک‌CPU، رندرکننده‌ی WebView پس از برچسب LOADING با `SIGTRAP` در `libmonochrome` از کار می‌افتد و صفحه هرگز رسم نمی‌شود. پخش‌کننده به آن تب دست نمی‌زند.

`tap "~Swipe"` کاروسل را باز می‌کند. `swipe left` آن را ورق نمی‌زند: کاروسل از نوع `react-native-reanimated-carousel` است و یک swipe از UIAutomator به کارت اول برمی‌گردد. یک `exec` از `mobile: swipeGesture` روی scroll view، به‌صورت تکراری، چیزی است که ربات و عنوان "You found me!!!" را نمایان می‌کند. یک `swipe up` تمام‌صفحه از لبه‌ی پایین به‌جای آن رابط اسکرین‌شات Android را باز می‌کند. `drag "~drag-l2" "~drop-l2"` (و هشت جفت دیگر، به ترتیب سینی) پازل را کامل می‌کند. فریم آخر ربات سرهم‌شده و کنترل تلاش مجدد است.

`-s android` این جلسه را در کنار جلسه‌ی مرورگر نگه می‌دارد. وقتی این تنها جلسه است، `-s android` را حذف کنید. `open` از پکیج و activityای استفاده می‌کند که apk از قبل نصب کرده است، همراه با `--no-reset` تا اثر انگشت ثبت‌شده باقی بماند. `"~Login"` برچسب دسترس‌پذیری تب است. `wait` برای جلسه‌ی بومی کاربرد ندارد.

```sh
npx wdio session -s android open android --package com.wdiodemoapp --activity com.wdiodemoapp.MainActivity --no-reset
npx wdio session -s android tap "~Login"
npx wdio session -s android fill "~input-email" "alice@webdriver.io"
npx wdio session -s android fill "~input-password" "supersecret"
npx wdio session -s android exec -e 'await browser.execute("mobile: scrollGesture", { elementId: (await $("~Login-screen")).elementId, direction: "down", percent: 0.75 }); return "scrolled the login form"'
npx wdio session -s android tap "~button-LOGIN"
npx wdio session -s android dialog accept
npx wdio session -s android tap "~Swipe"
npx wdio session -s android exec -e 'for (let i = 0; i < 6; i++) { await browser.execute("mobile: swipeGesture", { left: 80, top: 180, width: 560, height: 320, direction: "up", percent: 0.95 }) } for (let i = 0; i < 4; i++) { await browser.execute("mobile: swipeGesture", { left: 40, top: 700, width: 640, height: 280, direction: "up", percent: 0.9 }) } return "revealed the robot"'
npx wdio session -s android tap "~Drag"
npx wdio session -s android drag "~drag-l2" "~drop-l2"
```

`drag` را برای `r3`، `r1`، `c1`، `c3`، `r2`، `c2`، `l1` و `l3` تکرار کنید.

<SessionTarget id="android" />

### شبیه‌ساز iOS

همان صفحه‌ها در بیلد شبیه‌ساز v2.2.0 وجود دارند، [ios.simulator.wdio.native.app.v2.2.0.zip](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/ios.simulator.wdio.native.app.v2.2.0.zip). آن را از حالت فشرده خارج کنید و `wdiodemoapp.app` را روی یک شبیه‌ساز راه‌اندازی‌شده نصب کنید (`xcrun simctl install booted`). شناسه‌ی bundle برابر `org.wdiodemoapp` است. آن فایل باینری یک اپلیکیشن iPhone Simulator است (arm64، iOS 15.1 یا جدیدتر). به macOS و Xcode نیاز دارد. در این صفحه هیچ پخش‌کننده‌ی iOSی وجود ندارد.

Login، swipe و drag از همان برچسب‌های دسترس‌پذیری Android استفاده می‌کنند. `swipe left` روی شبیه‌ساز اجرا نشد. روی apk اندروید، این فرمان این کاروسل را ورق نمی‌زند. فراخوانی بیومتریک `browser.touchId(true)` است، نه `fingerPrint`. `touchId` نیاز دارد که capability `appium:allowTouchIdEnroll` روی `true` تنظیم شده باشد (آن را با `--capabilities` ارسال کنید). پیش از باز کردن فرم ورود، Touch ID را روی شبیه‌ساز ثبت کنید، وگرنه دکمه‌ی بیومتریک پنهان می‌ماند.

```sh
npx wdio session -s ios open ios --bundle-id org.wdiodemoapp --capabilities '{"appium:allowTouchIdEnroll":true}'
npx wdio session -s ios tap "~Webview"
npx wdio session -s ios tap "~Login"
npx wdio session -s ios fill "~input-email" "alice@webdriver.io"
npx wdio session -s ios fill "~input-password" "supersecret"
npx wdio session -s ios tap "~button-LOGIN"
npx wdio session -s ios dialog accept
npx wdio session -s ios tap "~button-biometric"
npx wdio session -s ios exec -e "await browser.touchId(true)"
npx wdio session -s ios dialog accept
npx wdio session -s ios tap "~Swipe"
npx wdio session -s ios swipe left
npx wdio session -s ios swipe left
npx wdio session -s ios swipe up
npx wdio session -s ios tap "~Drag"
npx wdio session -s ios drag "~drag-l2" "~drop-l2"
```

`drag` را برای هشت قطعه‌ی دیگر، به همان ترتیب سینی Android، تکرار کنید.

## اپلیکیشن‌های دسکتاپ

```sh
npx wdio session open macos --bundle-id com.example.shop
npx wdio session open windows --app Root
```

`macos` به macOS نیاز دارد. `windows` به Windows نیاز دارد. `--app Root` به دسکتاپ متصل می‌شود. یک اپلیکیشن نصب‌شده‌ی Windows با شناسه‌ی اپلیکیشن آن نام‌گذاری می‌شود، برای مثال `--app Microsoft.WindowsCalculator`. یک مسیر یا یک `.exe` به‌عنوان فایل تفسیر می‌شود.

<a id="launch-console"></a>

## Electron، Tauri و Dioxus

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

`open tauri ./my-app` و `open dioxus ./my-app` به درایور خود روی `PATH` نیاز دارند، مگر اینکه پکیج سرویس خودش جلسه را شروع کند. روی Linux بدون `DISPLAY` یا `WAYLAND_DISPLAY`، Xvfb یا weston را نصب کنید. Electron روی پروتکل کلاسیک WebDriver باقی می‌ماند. برای ارسال یک فلگ به اپلیکیشن `--app-arg` را ارسال کنید، از جمله `--app-arg=--no-sandbox` زمانی که محیط آن را الزام می‌کند. مقداری که با `-` شروع می‌شود باید از `=` استفاده کند، زیرا در غیر این صورت parser سخت‌گیر آن را به‌عنوان یک گزینه‌ی مستقل در نظر می‌گیرد.

`electron` و `@wdio/electron-service` را در پوشه‌ای که باز می‌کنید نصب کنید. `main.js` از `import` استفاده می‌کند، بنابراین `package.json` آن پوشه به `"type": "module"` نیاز دارد (یا نام فایل را `main.mjs` بگذارید). اندازه‌ی پنجره را متناسب با ناحیه‌ی کاری تنظیم کنید تا یک نمایشگر کوچک‌تر نوار عنوان را خارج از صفحه قرار ندهد:

```json
{ "type": "module" }
```

```js
import { app, BrowserWindow, screen } from 'electron'

app.whenReady().then(() => {
    const area = screen.getPrimaryDisplay().workArea
    const width = Math.min(1280, area.width)
    const height = Math.min(800, area.height)
    const win = new BrowserWindow({
        width,
        height,
        x: area.x + Math.max(0, Math.round((area.width - width) / 2)),
        y: area.y + Math.max(0, Math.round((area.height - height) / 2)),
        autoHideMenuBar: true,
        webPreferences: { contextIsolation: true, sandbox: true }
    })
    win.loadURL('http://127.0.0.1:8081/')
})
```

فرمان open زیر sandbox رندرکننده را غیرفعال نمی‌کند. `--app-arg=--no-sandbox` را فقط زمانی اضافه کنید که محیط نمی‌تواند Electron را با sandbox اجرا کند، مانند برخی کانتینرهای Linux. پخش‌کننده‌ی Electron همان URL اکسپو را در یک پنجره‌ی ۱۲۸۰×۸۰۰ بدون نوار آدرس بارگذاری می‌کند. لوگو، نوار کناری، کارت آب‌وهوا، کارت ورود، کاروسل و پازل با مرورگر یکسان هستند. `-s electron` نام جلسه‌ای است که در کنار دموی مرورگر استفاده می‌شود. Electron روی پروتکل کلاسیک باقی می‌ماند، بنابراین `geolocation` و `emulate clock` به‌جای BiDi از طریق Chromedriver انجام می‌شوند. فرمان‌ها با Chrome یکسان هستند، از جمله `reload` پیش از Weather، به‌جز دیالوگ موفقیت. روی Linux، `dialog accept` هشدار بومی را می‌پذیرد و حباب آن همچنان رسم‌شده باقی می‌ماند. آن حباب بخشی از صفحه نیست، بنابراین یک کلیک بعدی نمی‌تواند به آن برسد. ضبط، `window.alert` را با یک دیالوگ درون‌صفحه‌ای جایگزین می‌کند و `click "aria/OK"` را اجرا می‌کند. دکمه‌ی LOGIN در حین انتظار یک کنترل نارنجی ۲۰۰×۵۰ باقی می‌ماند. کاروسل، اسکرول و پازل از همان فرمان‌های Chrome استفاده می‌کنند.

```sh
npx wdio session -s electron open electron ./main.js
npx wdio session -s electron geolocation 35.6762 139.6503
npx wdio session -s electron reload
npx wdio session -s electron click "aria/Weather"
npx wdio session -s electron emulate clock 2026-06-21T23:30:00Z
npx wdio session -s electron click "aria/Webview"
npx wdio session -s electron click "aria/Login"
npx wdio session -s electron fill "aria/input-email" "alice@webdriver.io"
npx wdio session -s electron fill "aria/input-password" "supersecret"
npx wdio session -s electron click "aria/button-LOGIN"
npx wdio session -s electron click "aria/OK"
npx wdio session -s electron click "aria/Swipe"
npx wdio session -s electron drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session -s electron drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session -s electron scroll down --px 560
npx wdio session -s electron click "aria/Drag"
npx wdio session -s electron drag "aria/drag-l2" "aria/drop-l2"
```

`drag` را برای `r3`، `r1`، `c1`، `c3`، `r2`، `c2`، `l1` و `l3` تکرار کنید.

<SessionTarget id="electron" />

## دستگاه‌های ابری

```sh
npx wdio session open chrome https://webdriver.io --provider browserstack
```

`--provider` یکی از `browserstack`، `saucelabs`، `testingbot` یا `testmu` است. نام کاربری و کلید دسترسی ارائه‌دهنده را export کنید. `doctor <provider>` بررسی می‌کند که آن‌ها تنظیم شده باشند و مقادیرشان را چاپ نمی‌کند. `--tunnel true` زمانی که اپلیکیشن تحت آزمون روی دستگاه شماست، تونل ارائه‌دهنده را به‌طور خودکار شروع می‌کند: BrowserStack Local، Sauce Connect، TestingBot Tunnel یا LambdaTest Tunnel. هر کدام به پکیج مربوط به خود در پروژه‌ی شما نیاز دارند (`browserstack-local`، `saucelabs`، `testingbot-tunnel-launcher`، `@lambdatest/node-tunnel`) و تونل TestingBot به Java هم نیاز دارد. `--tunnel <name>` تونل را با آن نام شروع می‌کند. `--tunnel external` هیچ چیزی را شروع نمی‌کند: زمانی از آن استفاده کنید که خودتان تونل را اجرا می‌کنید، و برای ارسال نامی که تونل شما با آن اجرا می‌شود `--tunnel-name <name>` را ارسال کنید.

`--tunnel true` بدون نام، یک نام تولیدشده (`wdio-session-<id>`) به تونل می‌دهد، بنابراین دو جلسه به‌طور تصادفی یک تونل را به اشتراک نمی‌گذارند. جلسه‌هایی در یک فرایند که نام یک تونل یکسان را می‌دهند، آن را به اشتراک می‌گذارند و تونل پس از بسته شدن آخرین آن‌ها متوقف می‌شود. هر جلسه‌ی CLI در فرایند daemon مخصوص به خود اجرا می‌شود و تونل خود را شروع می‌کند، بنابراین به جلسه‌های همزمان CLI نام‌های تونل متفاوتی بدهید. BrowserStack Local با یک نام تولیدشده بدون `force` شروع می‌شود، بنابراین جلسه‌های همزمان بدون نام هر کدام تونل خود را حفظ می‌کنند. یک تونل نام‌دار BrowserStack (`--tunnel <name>` یا `--tunnel-name <name>`) با `force` شروع می‌شود، که باعث می‌شود BrowserStack پیش از شروع، سایر نمونه‌های Local در حال اجرا روی همان کلید را متوقف کند؛ فقط زمانی از تونل نام‌دار استفاده کنید که آن نمونه‌ها کهنه و بلااستفاده هستند.

## یک پیکربندی WebdriverIO

`open` می‌تواند به‌جای نام هدف، یک فایل پیکربندی و یک اندیس capability دریافت کند:

```sh
npx wdio session open ./wdio.conf.ts 0
```

یک پیکربندی TypeScript زمانی که پروژه‌ی شما `tsx` را دارد، با آن بارگذاری می‌شود. `tsx` اختیاری است: بدون آن، پیکربندی از طریق type stripping در Node یا jiti بارگذاری می‌شود و پیکربندی‌ای که بارگذاری آن ناموفق باشد `MISSING_DEPENDENCY` را همراه با یک خط نصب گزارش می‌دهد.

`--hostname`، `--port`، `--path` و `--protocol` جلسه را به یک endpoint از WebDriver که از قبل در حال اجراست هدایت می‌کنند. بستن جلسه آن endpoint را متوقف نمی‌کند.

## عیب‌یابی

| پیام | چه باید کرد |
| --- | --- |
| `MISSING_DEPENDENCY` | پکیجی را که در خطا نام برده شده نصب کنید. `doctor <target>` همان خط نصب را چاپ می‌کند. Electron به `@wdio/electron-service` و `electron` در پوشه‌ای که باز می‌کنید نیاز دارد. |
| `MISSING_APPIUM_DRIVER` | خط `npx appium driver install …` را از خطا اجرا کنید. |
| `MISSING_BINARY` | درایور نام‌برده‌شده (`tauri-driver` یا `wdio-dioxus-driver`) را روی `PATH` قرار دهید. |
| `MISSING_CREDENTIALS` | متغیرهایی را که در خطا نام برده شده‌اند export کنید. |
| `NOT_SUPPORTED` | `macos` فقط مخصوص macOS و `windows` فقط مخصوص Windows است. `swipe` فقط مخصوص موبایل است. در Chrome و Electron، `[data-testid=Carousel]` را روی `aria/Next card` بکشید. |
| `No dialog open.` | هشدار باز نیست. در Android، پیش از `dialog accept` صبر کنید تا هشدار موفقیت نمایان شود. در Electron روی Linux، حباب بومی ممکن است پس از `acceptAlert` رسم‌شده باقی بماند و همچنان گزارش دهد که دیالوگی وجود ندارد. پخش‌کننده به‌جای آن از یک دیالوگ درون‌صفحه‌ای و `click "aria/OK"` استفاده می‌کند. |
| `The instrumentation process cannot be initialized` | UiAutomator2 به‌موقع شروع به گوش دادن نکرد. جلسه پس از حداکثر ۱۸۰ ثانیه برای نصب سرور، ۲۴۰ ثانیه برای آن راه‌اندازی زمان می‌دهد. روی یک شبیه‌ساز نرم‌افزاری، یک CPU و یک skin با ابعاد ۷۲۰×۱۲۸۰ اپلیکیشن apk نسخه‌ی v2.2.0 را به صفحه‌ی اصلی می‌رساند. یک ایمیج ۱۰۸۰×۲۴۰۰ با دو CPU باعث ANR در `system_server` می‌شود و سرور هرگز گوش نمی‌دهد. |
| `Request timed out! Consider increasing the "connectionRetryTimeout" option.` | کلاینت در حالی که Appium هنوز در حال ایجاد جلسه بود منصرف شد. Android و iOS برای آن درخواست اول ۴۸۰ ثانیه صبر می‌کنند و آن را دوباره ارسال نمی‌کنند. |
| `"wait" is not supported for android (UiAutomator2) sessions.` | `wait` برای جلسه‌های مرورگر است. |
| `The fingerPrint command is only available for Android.` | `browser.fingerPrint` فراخوانی مخصوص Android است. iOS از `browser.touchId` استفاده می‌کند. |
| `App not found:` | مسیر apkای را ارسال کنید که وجود دارد، یا برای اپلیکیشنی که از قبل نصب شده از `--package` و `--activity` استفاده کنید. |
| `Pass --package <id>.` | `deeplink` در Android به `--package` نیاز دارد. |

## گام‌های بعدی

- [Snapshotها و refها](/docs/session/snapshots) — صفحه را پس از `open` بخوانید
- [فرمان‌ها](/docs/session-commands) — همه‌ی فلگ‌های `open`
- [wdio session](/docs/session) — حلقه‌ی پیش‌فرض
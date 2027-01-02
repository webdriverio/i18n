---
id: targets
title: أهداف الجلسة
description: افتح متصفحًا أو تطبيق هاتف محمول أو تطبيق سطح مكتب أو تطبيق Electron أو جهازًا سحابيًا باستخدام wdio session.
---

يبدأ الأمر `wdio session open` الجلسة. الوسيط الأول هو الهدف. أعد استخدام الجلسة `default`. مرِّر `-s <name>` فقط عندما تحتاج إلى جلستين في آنٍ واحد. شغِّل `npx wdio session doctor <target>` أولًا عندما يحتاج الهدف إلى Appium أو برنامج تشغيل لسطح المكتب أو بيانات اعتماد سحابية.

تتحكم مشغِّلات Chrome وAndroid وElectron في [تطبيق WebdriverIO التجريبي](https://github.com/webdriverio/native-demo-app) نفسه (تطبيق Expo التجريبي، الوسم `v2.2.0`). يستخدم Chrome وElectron خادم ويب Expo محليًا في نافذة سطح مكتب عادية. يثبّت Android [ملف apk للإصدار v2.2.0](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk) (`com.wdiodemoapp`). يثبّت iOS تطبيق المحاكي للإصدار v2.2.0 (`org.wdiodemoapp`) ويستخدم `touchId`. يكتب كل مشغِّل الأمر، ثم تعرض النافذة النتيجة. أوقف التشغيل مؤقتًا، أو انتقل إلى الأمر السابق أو التالي، لقراءة السطر الذي غيّر النافذة.

المسار المشترك هو: افتح التطبيق، وسجّل الدخول باسم `alice@webdriver.io` / `supersecret`، ثم اصل إلى شعار الروبوت ("You found me!!!")، ثم أكمل أحجية القطع التسع. يضبط Chrome وElectron أيضًا موقعًا وساعة ليلية في عرض Weather، ويفتحان WebView داخل التطبيق للصفحة الرئيسية لـ WebdriverIO، ويسحبان الشريط الدوّار. يمرّر مشغِّل Android شاشة السحب الأصلية حتى ذلك الروبوت. يكتب `export` مواصفة Mocha لأي جلسة تحكمت فيها للتو.

<a id="postcard"></a>

## المتصفحات

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session open firefox http://localhost:3000
npx wdio session open edge http://localhost:3000
npx wdio session open safari http://localhost:3000
```

يُفتح Chrome في الوضع بدون واجهة (headless). أضف `--headed` لإظهار النافذة. يُنزَّل Chrome وFirefox وEdge عند أول استخدام إذا لم تكن مثبّتة. يتطلب Safari نظام macOS.

### وكيل المستخدم في الوضع بدون واجهة

يعرّف Chrome وEdge في الوضع بدون واجهة نفسيهما بـ `HeadlessChrome/<version>` في وكيل المستخدم. أما النافذة المرئية للمتصفح نفسه فترسل `Chrome/<version>`. ترفض مواقع كثيرة الطلبات التي تحمل رمز الوضع بدون واجهة: يجيب Akamai بـ "Access Denied" ويعرض Cloudflare "Just a moment...". تتخذ هذه المواقع قرارها بناءً على الطلب، قبل تشغيل أي نص برمجي في الصفحة. وعندها سيرى الوكيل صفحة حظر لا يراها أبدًا شخص يفتح الموقع نفسه.

لذلك ترسل جلسة Chrome أو Edge بدون واجهة وكيلَ المستخدم الذي كانت سترسله نافذة مرئية للمتصفح نفسه. هذا يغيّر الرمز فقط، ولا يخفي الأتمتة:

- تبقى قيمة `navigator.webdriver` هي `true`.
- تظل العلامات الخاصة بـ chromedriver موجودة في الصفحة.
- لا تزال المواقع التي تتحقق من الأتمتة تكتشفها.

أثناء تجاوز وكيل المستخدم، لا يرسل Chrome أي تلميحات عميل لوكيل المستخدم، لذا تكون `navigator.userAgentData.brands` فارغة. يحتاج التجاوز إلى WebDriver BiDi، لذا تحتفظ الجلسة المفتوحة باستخدام `--no-bidi` بوكيل المستخدم الخاص بالوضع بدون واجهة.

لإرسال وكيل مستخدم محدد، مرّره كوسيط للمتصفح. عندها تترك الجلسة وكيل المستخدم كما هو:

```sh
npx wdio session open chrome https://example.com --arg=--user-agent="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/154.0.0.0 Safari/537.36"
```

إذا استمر موقع في عرض فحص الروبوتات، فجرّب نافذة مرئية باستخدام `--headed`. وإذا حُظرت هي أيضًا، فهذا يعني أن الموقع لا يسمح بدخول المتصفحات المؤتمتة. أبلغ عن ذلك بدلًا من محاولة تجاوز الفحص.

تحتفظ نافذة Chrome المرئية بشريط علامات التبويب وشريط العناوين، وبهذا تميّزها عن نافذة Electron. يمثّل `--viewport 1280x800` صفحة متصفح عادية. على الويب يستخدم التطبيق شريطًا جانبيًا على اليسار. يوجد شعار WebdriverIO في أعلى ذلك الشريط الجانبي. العناصر هي Home وWeather وWeb وLogin وForms وSwipe وDrag وPerms وData. تعرض الشاشة الرئيسية المتصفح وسطح المكتب إلى جانب iOS وAndroid.

يقرأ Weather كلًا من `navigator.geolocation` و`Date`. يمثّل `geolocation 35.6762 139.6503` طوكيو. يُطبَّق ذلك عند التحميل التالي، لذا شغّل `reload` قبل `click "aria/Weather"`. تعرض الأداة بعد ذلك طوكيو و21° ومطرًا. يبدّل `emulate clock 2026-06-21T23:30:00Z` البطاقة نفسها من سماء نهارية إلى سماء ليلية ويضبط الساعة على 11:30 PM. يحل أمر `emulate clock` الثاني محل الأول.

تحمّل علامة التبويب WebView الصفحة `https://webdriver.io/` داخل التطبيق. ينتظر تسجيل الدخول نحو 1.5 ثانية، ثم يفتح مربع حوار نصه `Success` و`You are logged in!`. يبقى زر LOGIN عنصر تحكم برتقاليًا بحجم 200×50 طوال فترة الانتظار هذه على الشاشة. يغلق `dialog accept` مربع الحوار. الأمر `swipe` خاص بالهاتف المحمول فقط. اسحب `[data-testid=Carousel]` إلى `aria/Next card` مرتين للتنقل بين صفحات الشريط الدوّار. يستمع إصدار الويب المسجَّل إلى `pointerup` على `document`، لذا يمكن أن يبدأ السحب على الشريط الدوّار ويُحرَّر المؤشر على `Next card`، الموجود خارج الشريط الدوّار. يُظهر `scroll down --px 560` روبوت WebdriverIO. التعليق أسفله هو "You found me!!!". قطع الأحجية هي من `aria/drag-l2` حتى `aria/drag-l3`، وتُفلَت على الهدف المطابق `aria/drop-…`. ترتيب الصينية هو `l2` و`r3` و`r1` و`c1` و`c3` و`r2` و`c2` و`l1` و`l3`.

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

كرّر `drag` لكل من `r3` و`r1` و`c1` و`c3` و`r2` و`c2` و`l1` و`l3`.

<SessionTarget id="browser" />

يضبط `--viewport 1280x720` الحجم الأولي. يضيف `--arg` وسيطًا للمتصفح ويمكن تكراره. يحتفظ `--profile <dir>` بملف تعريف بين مرات الفتح.

<a id="boarding-pass"></a>
<a id="on-your-laptop"></a>
<a id="on-a-phone"></a>

## Android وiOS

يعمل Android وiOS عبر Appium 3. يُبلغ `doctor android` عن الخادم أو برنامج التشغيل المفقود مع أمر التثبيت.

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`. تستخدم حزمة Android المثبّتة `--package` و`--activity`. يستخدم الويب على الهاتف المحمول `--browser chrome` أو `--browser safari` بدلًا من تطبيق. يتصل `--appium-url http://127.0.0.1:4723/` بخادم يعمل بالفعل. يُمرَّر عنوان URL لتطبيق سحابي مثل `bs://…` كما هو عبر `--app` ولا يُعامل كملف محلي.

<a id="native-boarding-pass"></a>

### التطبيق التجريبي الأصلي

على المحاكي أو الجهاز، يكون التطبيق التجريبي نفسه هو ملف apk للإصدار v2.2.0:

```sh
curl -fsSL -o android.wdio.native.app.v2.2.0.apk \
    https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk
adb install -r android.wdio.native.app.v2.2.0.apk
```

ينتظر `open` حتى ثماني دقائق. يثبّت UiAutomator2 خادمًا ويبدأ الأجهزة (instrumentation) قبل أن يصبح التطبيق قابلًا للاستخدام، وهذا أبطأ من تشغيل متصفح. لا يُعاد إرسال الطلب الأول: إذ تبدأ إعادة المحاولة جلسة Appium ثانية على الجهاز نفسه بينما لا تزال الأولى قيد التثبيت. يؤدي `tap "~Login"` ثم `fill` ثم `tap "~button-LOGIN"` إلى تسجيل الدخول بالبريد الإلكتروني وكلمة المرور نفسيهما. على شاشة قصيرة يقع زر LOGIN أسفل الجزء المرئي، لذا مرّر `~Login-screen` قبل ذلك النقر. يغلق `dialog accept` تنبيه النجاح، ويجب تشغيله بعد ظهور ذلك التنبيه على الشاشة. نص التنبيه هو `Success` / `You are logged in!`.

زر البصمة هو `~button-biometric`. لا يظهر في نموذج تسجيل الدخول إلا بعد تسجيل بصمة، لذا لا ينقر هذا المشغِّل عليه. يجيب `exec -e "await browser.fingerPrint(1)"` على مطالبة النظام (`fingerPrint` خاص بـ Android فقط؛ ولا يوجد أمر فرعي في `wdio session` له).

`tap "~Webview"` هو WebView داخل التطبيق للصفحة `https://webdriver.io/`. على محاكي برمجي بمعالج واحد، يتعطل عارض WebView مع `SIGTRAP` في `libmonochrome` بعد تسمية LOADING، ولا تُرسم الصفحة أبدًا. يترك المشغِّل علامة التبويب تلك دون لمس.

يفتح `tap "~Swipe"` الشريط الدوّار. لا يقلّب `swipe left` صفحاته: فالشريط الدوّار هو `react-native-reanimated-carousel`، والسحب عبر UIAutomator يرتد إلى البطاقة الأولى. ما يُظهر الروبوت والتعليق "You found me!!!" هو تنفيذ `exec` لـ `mobile: swipeGesture` على عرض التمرير، بشكل متكرر. أما `swipe up` على كامل الشاشة من الحافة السفلية فيفتح بدلًا من ذلك واجهة لقطة الشاشة في Android. يُكمل `drag "~drag-l2" "~drop-l2"` (والأزواج الثمانية الأخرى، بترتيب الصينية) الأحجية. الإطار الأخير هو الروبوت المجمَّع وعنصر التحكم لإعادة المحاولة.

يُبقي `-s android` هذه الجلسة إلى جانب جلسة المتصفح. احذف `-s android` عندما تكون الجلسة الوحيدة. يستخدم `open` الحزمة والنشاط المثبّتين مسبقًا بواسطة ملف apk، مع `--no-reset` حتى تبقى البصمة المسجّلة. `"~Login"` هي تسمية إمكانية الوصول لعلامة التبويب. لا ينطبق `wait` على الجلسة الأصلية.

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

كرّر `drag` لكل من `r3` و`r1` و`c1` و`c3` و`r2` و`c2` و`l1` و`l3`.

<SessionTarget id="android" />

### محاكي iOS

الشاشات نفسها موجودة في إصدار المحاكي v2.2.0، [ios.simulator.wdio.native.app.v2.2.0.zip](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/ios.simulator.wdio.native.app.v2.2.0.zip). فك ضغطه وثبّت `wdiodemoapp.app` على محاكٍ قيد التشغيل (`xcrun simctl install booted`). معرّف الحزمة هو `org.wdiodemoapp`. هذا الملف الثنائي تطبيق لمحاكي iPhone (arm64، iOS 15.1 أو أحدث). يحتاج إلى macOS وXcode. لا يوجد مشغِّل iOS في هذه الصفحة.

يستخدم تسجيل الدخول والسحب والجر تسميات إمكانية الوصول نفسها المستخدمة في Android. لم يُشغَّل `swipe left` على المحاكي. وعلى ملف apk الخاص بـ Android لا يقلّب صفحات هذا الشريط الدوّار. استدعاء المصادقة البيومترية هو `browser.touchId(true)`، وليس `fingerPrint`. يحتاج `touchId` إلى ضبط الإمكانية `appium:allowTouchIdEnroll` على `true` (مرّرها باستخدام `--capabilities`). سجّل Touch ID على المحاكي قبل فتح نموذج تسجيل الدخول، وإلا يبقى زر المصادقة البيومترية مخفيًا.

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

كرّر `drag` للقطع الثماني الأخرى، بترتيب الصينية نفسه المستخدم في Android.

## تطبيقات سطح المكتب

```sh
npx wdio session open macos --bundle-id com.example.shop
npx wdio session open windows --app Root
```

يتطلب `macos` نظام macOS. ويتطلب `windows` نظام Windows. يتصل `--app Root` بسطح المكتب. يُسمّى تطبيق Windows المثبّت بمعرّف التطبيق الخاص به، على سبيل المثال `--app Microsoft.WindowsCalculator`. يُحلَّل المسار أو ملف `.exe` كملف.

<a id="launch-console"></a>

## Electron وTauri وDioxus

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

يحتاج `open tauri ./my-app` و`open dioxus ./my-app` إلى وجود برنامج التشغيل الخاص بهما على `PATH` ما لم تبدأ حزمة الخدمة الجلسة بنفسها. على Linux بدون `DISPLAY` أو `WAYLAND_DISPLAY`، ثبّت Xvfb أو weston. يبقى Electron على بروتوكول WebDriver الكلاسيكي. مرّر `--app-arg` لتمرير علم إلى التطبيق، بما في ذلك `--app-arg=--no-sandbox` عندما تتطلب البيئة ذلك. يجب أن تستخدم القيمة التي تبدأ بـ `-` علامة `=`، لأن المحلّل الصارم يعاملها بخلاف ذلك كخيار مستقل.

ثبّت `electron` و`@wdio/electron-service` في الدليل الذي تفتحه. يستخدم `main.js` عبارة `import`، لذا يحتاج ملف `package.json` في ذلك الدليل إلى `"type": "module"` (أو سمِّ الملف `main.mjs`). اضبط حجم النافذة على مساحة العمل حتى لا تضع شاشة أصغر شريط العنوان خارج الشاشة:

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

لا يعطّل أمر الفتح أدناه وضع الحماية (sandbox) للعارض. أضف `--app-arg=--no-sandbox` فقط عندما يتعذر على البيئة تشغيل Electron مع وضع الحماية، كما في بعض حاويات Linux. يحمّل مشغِّل Electron عنوان URL نفسه لـ Expo في نافذة بحجم 1280×800 بدون شريط عناوين. يطابق الشعار والشريط الجانبي وبطاقة الطقس وبطاقة تسجيل الدخول والشريط الدوّار والأحجية ما في المتصفح. `-s electron` هو اسم الجلسة المستخدم إلى جانب العرض التجريبي للمتصفح. يبقى Electron على البروتوكول الكلاسيكي، لذا يمر `geolocation` و`emulate clock` عبر Chromedriver بدلًا من BiDi. تطابق الأوامر ما في Chrome، بما في ذلك `reload` قبل Weather، باستثناء مربع حوار النجاح. على Linux يقبل `dialog accept` التنبيه الأصلي بينما تبقى الفقاعة مرسومة. تلك الفقاعة ليست جزءًا من الصفحة، لذا لا يمكن لنقرة لاحقة الوصول إليها. يستبدل التسجيل `window.alert` بمربع حوار داخل الصفحة ويشغّل `click "aria/OK"`. يبقى زر LOGIN عنصر تحكم برتقاليًا بحجم 200×50 أثناء الانتظار. يستخدم الشريط الدوّار والتمرير والأحجية الأوامر نفسها المستخدمة في Chrome.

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

كرّر `drag` لكل من `r3` و`r1` و`c1` و`c3` و`r2` و`c2` و`l1` و`l3`.

<SessionTarget id="electron" />

## الأجهزة السحابية

```sh
npx wdio session open chrome https://webdriver.io --provider browserstack
```

قيمة `--provider` هي `browserstack` أو `saucelabs` أو `testingbot` أو `testmu`. صدِّر اسم المستخدم ومفتاح الوصول الخاصين بالمزوّد. يتحقق `doctor <provider>` من ضبطهما ولا يطبع القيم. يبدأ `--tunnel true` نفق المزوّد تلقائيًا عندما يكون التطبيق قيد الاختبار على جهازك: BrowserStack Local أو Sauce Connect أو TestingBot Tunnel أو LambdaTest Tunnel. يحتاج كلٌّ منها إلى حزمته في مشروعك (`browserstack-local` و`saucelabs` و`testingbot-tunnel-launcher` و`@lambdatest/node-tunnel`)، ويحتاج نفق TestingBot أيضًا إلى Java. يبدأ `--tunnel <name>` النفق بذلك الاسم. لا يبدأ `--tunnel external` أي شيء: استخدمه عندما تشغّل النفق بنفسك، ومرّر `--tunnel-name <name>` لإرسال الاسم الذي يعمل به نفقك.

يمنح `--tunnel true` بدون اسم النفقَ اسمًا مُولَّدًا (`wdio-session-<id>`)، حتى لا تتشارك جلستان نفقًا عن طريق الخطأ. تتشارك الجلسات في العملية نفسها التي تسمّي النفق نفسه ذلك النفق، ويتوقف بعد إغلاق آخرها. تعمل كل جلسة CLI في عملية خفية (daemon) خاصة بها وتبدأ نفقها الخاص، لذا امنح جلسات CLI المتزامنة أسماء أنفاق مختلفة. يبدأ BrowserStack Local بدون `force` تحت اسم مُولَّد، لذا تحتفظ كل جلسة متزامنة غير مسمّاة بنفقها الخاص. يبدأ نفق BrowserStack المسمّى (`--tunnel <name>` أو `--tunnel-name <name>`) مع `force`، مما يجعل BrowserStack ينهي مثيلات Local الأخرى العاملة على المفتاح نفسه قبل أن يبدأ؛ لذا استخدم نفقًا مسمّى فقط عندما تكون تلك المثيلات قديمة.

## ملف إعداد WebdriverIO

يمكن أن يأخذ `open` ملف إعداد وفهرس إمكانية بدلًا من اسم الهدف:

```sh
npx wdio session open ./wdio.conf.ts 0
```

يُحمَّل ملف إعداد TypeScript باستخدام `tsx` عندما يتوفر في مشروعك. `tsx` اختياري: بدونه يُحمَّل ملف الإعداد عبر إزالة الأنواع في Node أو عبر jiti، ويُبلغ ملف الإعداد الذي يفشل تحميله عن `MISSING_DEPENDENCY` مع سطر التثبيت.

توجّه `--hostname` و`--port` و`--path` و`--protocol` الجلسةَ إلى نقطة نهاية WebDriver تعمل بالفعل. لا يؤدي إغلاق الجلسة إلى إيقاف نقطة النهاية تلك.

## استكشاف الأخطاء وإصلاحها

| الرسالة | ما يجب فعله |
| --- | --- |
| `MISSING_DEPENDENCY` | ثبّت الحزمة المذكورة في الخطأ. يطبع `doctor <target>` سطر التثبيت نفسه. يحتاج Electron إلى `@wdio/electron-service` و`electron` في الدليل الذي تفتحه. |
| `MISSING_APPIUM_DRIVER` | شغّل سطر `npx appium driver install …` الوارد في الخطأ. |
| `MISSING_BINARY` | ضع برنامج التشغيل المذكور (`tauri-driver` أو `wdio-dioxus-driver`) على `PATH`. |
| `MISSING_CREDENTIALS` | صدِّر المتغيرات المذكورة في الخطأ. |
| `NOT_SUPPORTED` | `macos` خاص بـ macOS فقط و`windows` خاص بـ Windows فقط. `swipe` خاص بالهاتف المحمول فقط. في Chrome وElectron، اسحب `[data-testid=Carousel]` إلى `aria/Next card`. |
| `No dialog open.` | التنبيه غير مفتوح. على Android، انتظر حتى يظهر تنبيه النجاح قبل `dialog accept`. على Electron في Linux قد تبقى الفقاعة الأصلية مرسومة بعد `acceptAlert` مع الإبلاغ بعدم وجود مربع حوار. يستخدم المشغِّل بدلًا من ذلك مربع حوار داخل الصفحة و`click "aria/OK"`. |
| `The instrumentation process cannot be initialized` | لم يبدأ UiAutomator2 الاستماع في الوقت المحدد. تسمح الجلسة بـ 240 ثانية لذلك التشغيل، بعد ما يصل إلى 180 ثانية لتثبيت الخادم. على محاكٍ برمجي، يوصل معالج واحد وواجهة بحجم 720×1280 ملف apk للإصدار v2.2.0 إلى الشاشة الرئيسية. أما صورة بحجم 1080×2400 بمعالجين فتتسبب في ANR لـ `system_server` ولا يستمع الخادم أبدًا. |
| `Request timed out! Consider increasing the "connectionRetryTimeout" option.` | استسلم العميل بينما كان Appium لا يزال ينشئ الجلسة. ينتظر Android وiOS مدة 480 ثانية لذلك الطلب الأول ولا يرسلانه مرة أخرى. |
| `"wait" is not supported for android (UiAutomator2) sessions.` | `wait` مخصص لجلسات المتصفح. |
| `The fingerPrint command is only available for Android.` | `browser.fingerPrint` هو استدعاء Android. يستخدم iOS ‏`browser.touchId`. |
| `App not found:` | مرّر مسار apk موجودًا، أو استخدم `--package` و`--activity` لتطبيق مثبّت بالفعل. |
| `Pass --package <id>.` | يحتاج `deeplink` إلى `--package` على Android. |

## الخطوات التالية

- [اللقطات والمراجع](/docs/session/snapshots) — اقرأ الشاشة بعد `open`
- [الأوامر](/docs/session-commands) — جميع أعلام `open`
- [wdio session](/docs/session) — الحلقة الافتراضية
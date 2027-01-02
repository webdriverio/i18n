---
id: session
title: wdio session
description: تحكّم في متصفح أو تطبيق جوّال أو تطبيق سطح مكتب من سطر الأوامر باستخدام أوامر wdio session القصيرة، ثم صدّر الخطوات على هيئة اختبار.
---

يُبقي `wdio session` جلسة WebdriverIO واحدة نشطة عبر العديد من أوامر الطرفية القصيرة. استخدمه لاستكشاف واجهة مستخدم، والتحقق من تغيير ما، وتحويل الخطوات الناجحة إلى اختبار. وهو جزء من `@wdio/cli` (WebdriverIO v10).

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session snapshot --interactive
npx wdio session click e3
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio session close
```

اسم الجلسة هو `default`. مرّر `-s <name>` فقط عندما تحتاج إلى جلستين في الوقت نفسه. تقود صفحة [الأهداف](/docs/session/targets) تطبيق Expo التجريبي (guinea pig) نفسه في نافذة Chrome مرئية وفي نافذة Electron، وكلتاهما بحجم سطح المكتب. وتوجد أوامر Android وiOS للتطبيق نفسه في تلك الصفحة.

## التثبيت {#install}

يُعدّ `wdio session` جزءًا من واجهة سطر أوامر WebdriverIO. يقوم `npx wdio` بتثبيت الحزمة غير المقيّدة بنطاق [`wdio`](https://www.npmjs.com/package/wdio) ويشغّل واجهة سطر الأوامر تلك. لا تحتاج إلى تثبيت `@wdio/session` بنفسك.

```sh
npx wdio session --help
npx wdio session click --help
```

يطبع `--help` سير العمل، والإجراءات مصنّفة حسب المجموعة، والخيارات العامة، ورموز الخروج. ويطبع `<action> --help` وسائط ذلك الإجراء، وخياراته، والمنصات المدعومة، وأمثلة، والإجراءات ذات الصلة. والنص نفسه موجود في صفحة [الأوامر](/docs/session-commands). تحتفظ مهارة الوكيل (agent skill) بالحلقة الأساسية فقط وتحيل الوكلاء إلى `--help` لما تبقّى، حتى لا تصبح قديمة عند تغيّر واجهة سطر الأوامر.

أنشئ هيكل مشروع باستخدام:

```sh
npm init wdio@latest
```

وافق على خيار "Set up coding agent support" لكتابة `.agents/skills/wdio-session/SKILL.md`، وقسم في `AGENTS.md`، وإدخال `.wdio/session/` في gitignore. ثبّت المهارة لاحقًا باستخدام:

```sh
npx wdio session skill --install .
```

يتحقق `npx wdio session doctor` من Node.js والمتصفح وAppium وحزم SDK وبيانات اعتماد الخدمات السحابية. ويتحقق `doctor <target>` فقط مما يحتاجه ذلك الهدف. وتنتهي العملية برمز الخروج 1 عند فشل أي فحص.

## فتح صفحة والتفاعل معها {#open-a-page-and-act-on-it}

افتح Chrome في الوضع الخفي (headless) (أضف `--headed` لإظهار النافذة). يطبع `open` العناصر التفاعلية في الصفحة:

```sh
npx wdio session open chrome http://localhost:3000
```

يبدو العنصر هكذا `button "Add to cart" [ref=e3]`. استخدم ذلك المرجع (ref). يُبلغ كل إجراء عمّا غيّره في الصفحة، مع مراجع للعناصر الجديدة، لذا نادرًا ما تحتاج إلى `snapshot` منفصل:

```sh
npx wdio session click e3
npx wdio session exec -e "await expect($('aria/Cart (1)')).toBeDisplayed()"
```

تقبل الأوامر `open firefox` و`open edge` و`open safari` عنوان URL نفسه. يتم تنزيل Chrome وFirefox وEdge عند أول استخدام إذا لم تكن مثبّتة. يتطلب Safari المحلي نظام macOS. أما Safari السحابي أو البعيد فيعمل من أي مضيف.

### Android {#android}

يعمل Android وiOS عبر Appium 3. يُبلغ `doctor android` عن الخادم أو المشغّل المفقود مع أمر التثبيت.

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: ‏`open ios --bundle-id com.example.shop`. سطح المكتب الأصلي: `open macos --bundle-id com.example.shop` و`open windows --app Root`.

### Electron {#electron}

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

يحتاج `open tauri ./my-app` و`open dioxus ./my-app` إلى وجود المشغّل الخاص بهما في `PATH`. على Linux بدون `DISPLAY` أو `WAYLAND_DISPLAY`، ثبّت Xvfb أو weston.

## الملاحظة والمراجع {#observation-and-refs}

| الأمر | استخدمه لـ |
| --- | --- |
| `snapshot --interactive` | العناصر التي يمكنك التفاعل معها، ولكل منها مرجع |
| `snapshot --compact` | الشجرة نفسها مع إزالة الأغلفة الفارغة غير المسمّاة |
| `snapshot --urls` | عناوين الروابط على كل رابط |
| `find "Add to cart"` | سطر من لقطة جديدة |
| `diff`، `snapshot --diff` | ما الذي تغيّر منذ اللقطة السابقة |
| `screenshot` | التخطيط. تجاوزه عندما تجيب اللقطة عن السؤال |
| `pdf` | ملف PDF للصفحة الحالية (`pdf report.pdf`). تطبع جلسات BiDi في الوضعين المرئي والخفي |
| `source` | HTML الصفحة أو XML الأصلي |

تأتي المراجع من أحدث لقطة. بعد التنقل، التقط لقطة مجددًا. يفشل المرجع القديم بالخطأ `REF_STALE`. ويفشل المرجع غير المعروف بالخطأ `REF_NOT_FOUND`.

## `exec` {#exec}

يشغّل `exec` شيفرة WebdriverIO. استخدم `await` دائمًا مع الأوامر. يُرجع `$` عنصرًا واحدًا ويرمي استثناءً عندما يكون مفقودًا. لا يوجد وضع متزامن (sync) ولا `browser.element`.

```sh
npx wdio session exec -e "await browser.getTitle()"
npx wdio session <<'JS'
await $('aria/Cart (1)').waitForDisplayed()
JS
```

ضع التأكيدات (assertions) في `exec` باستخدام `expect-webdriverio`. استخدم `visual check <tag>` (يتطلب `@wdio/visual-service`) عندما يتعلق السؤال بمظهر الشاشة.

## التصدير {#export}

يكتب `export` ملف مواصفات (spec) من الخطوات المسجّلة. وتُستبدل المراجع بمحددات (selectors) مستقرة.

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
npx wdio session close
```

تقبل الأوامر `open firefox` و`open edge` و`open safari` عنوان URL نفسه. أما الأهداف الأخرى، واللقطات، و`exec`، والتصدير، وتشغيل اختبار متوقف مؤقتًا، فلكل منها صفحة منفصلة في هذا القسم.

## هذا القسم {#this-section}

| الصفحة | استخدمها لـ |
| --- | --- |
| [الأهداف](/docs/session/targets) | المتصفحات، وAndroid، وiOS، وسطح المكتب، وElectron، وTauri، وDioxus، والأجهزة السحابية، بما في ذلك التطبيق التجريبي في Chrome وAndroid وElectron |
| [اللقطات والمراجع](/docs/session/snapshots) | ما يظهر على الشاشة، والمراجع التي تنقر عليها |
| [تشغيل الشيفرة](/docs/session/exec) | `exec`، والتأكيدات، والفحوصات المرئية |
| [تصدير اختبار](/docs/session/export) | ملفات المواصفات، وكائنات الصفحات (page objects)، و`.wdio/helpers` |
| [تصحيح اختبار](/docs/session/debug) | `wdio run --debug=agent` و`wdio repl --session` |
| [الأوامر](/docs/session-commands) | كل إجراء وخيار |

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

| الرسالة | ما يجب فعله |
| --- | --- |
| `SESSION_EXISTS` | الاسم قيد التشغيل بالفعل. استخدم `-s` مع اسم آخر، أو `open --replace`. |
| `REF_STALE` / `REF_NOT_FOUND` | شغّل `snapshot` مجددًا واستخدم مرجعًا من ذلك الناتج. |
| `NOT_EDITABLE` | هدف `fill` ليس حقلًا قابلًا للتحرير ولا يحتوي على حقل واحد قابل للتحرير بداخله (أو خلف `aria-controls`/`aria-owns`/label). شغّل `snapshot --scope <target>` واملأ مرجع الحقل. |
| `MISSING_DEPENDENCY` | ثبّت الحزمة المذكورة في الخطأ، أو شغّل `wdio session doctor <target>`. |
| `MISSING_APPIUM_DRIVER` | شغّل سطر `npx appium driver install …` الوارد في الخطأ. |
| `MISSING_CREDENTIALS` | صدّر المتغيرات المذكورة. لا يطبع doctor قيمها أبدًا. |
| `Session closed from wdio session` | تم إغلاق جلسة التصحيح. استأنف بدلًا من الإغلاق عندما يجب أن يستمر الاختبار. |

رموز الخروج: 0 نجاح، 1 فشل الإجراء، 2 خطأ في الاستخدام، 3 تبعية أو بيانات اعتماد مفقودة، 4 لا توجد جلسة بهذا الاسم.

## الخطوات التالية {#next-steps}

- [الأهداف](/docs/session/targets) — افتح متصفحًا، أو تطبيق Android أو iOS، أو نافذة Electron
- [WebdriverIO لوكلاء البرمجة](/docs/ai-agents) — المهارة، والتوثيق، وقواعد المشروع
- [أوامر wdio session](/docs/session-commands) — كل إجراء وخيار
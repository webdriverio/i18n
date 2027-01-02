---
id: session-commands
title: أوامر wdio session
description: جميع إجراءات وعلامات wdio session، من open إلى doctor وskill.
slug: /session-commands
---

<!-- Generated from packages/wdio-session/src/actions/specs.ts by `pnpm run docs:session-commands`. Do not edit by hand. -->

جميع إجراءات `wdio session`. تنطبق العلامات العامة عليها جميعًا. يطبع الأمر `npx wdio session <action> --help` النص نفسه. يغطي باقي قسم [WebdriverIO Session](/docs/session) [الأهداف](/docs/session/targets) و[اللقطات](/docs/session/snapshots) و[`exec`](/docs/session/exec) و[التصدير](/docs/session/export) و[تصحيح الأخطاء](/docs/session/debug).

```sh
npx wdio session <action> [arguments] [flags]
```

## العلامات العامة

| العلامة | الوصف |
| --- | --- |
| `-s, --session` | اسم الجلسة (متغير البيئة WDIO_SESSION، الافتراضي "default") |
| `--json` | طباعة كائن JSON واحد (متغير البيئة WDIO_SESSION_JSON=1) |
| `--timeout` | مهلة الطلب بالمللي ثانية (بحد أقصى 60000 باستثناء wait) |
| `-q, --quiet` | عدم طباعة أي شيء عند النجاح باستثناء البيانات المطلوبة |
| `--color` | استخدم --no-color لتعطيل الألوان |

رموز الخروج: 0 نجاح، 1 فشل الإجراء أو الكود الخاص بك، 2 خطأ في الاستخدام، 3 تبعية أو بيانات اعتماد مفقودة، 4 لا توجد جلسة بهذا الاسم.

## `open`

بدء جلسة: متصفح، أو android، أو ios، أو macos، أو windows، أو electron، أو tauri، أو dioxus، أو ملف إعدادات wdio.

يبدأ عملية خلفية (daemon) تُبقي الجلسة حية حتى `close`، أو حتى تبقى خاملة لمدة --idle-timeout (الافتراضي 30m). تعمل المتصفحات بدون واجهة (headless) ما لم تمرر --headed. يطبع اسم الجلسة، والهدف، ومجلد المخرجات (artifacts) الذي تُحفظ فيه اللقطات ولقطات الشاشة والتصديرات، وبالنسبة لمتصفح فُتح على عنوان URL، اللقطة التفاعلية لتلك الصفحة.

جلسة واحدة لكل اسم. يفشل فتح اسم قيد التشغيل بالفعل؛ استخدمه، أو أغلقه، أو مرر --replace. مرر `-s <name>` فقط عندما تحتاج إلى جلستين في الوقت نفسه.

```sh
npx wdio session open <target> [url]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | chrome \| firefox \| edge \| safari \| android \| ios \| macos \| windows \| electron `<app>` \| tauri `<app>` \| dioxus `<app>` \| `<wdio.conf>` |
| `url` | لا | عنوان URL المراد فتحه (المتصفحات)، أو مسار التطبيق (تطبيقات سطح المكتب)، أو capability (ملف الإعدادات) |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--replace` | إغلاق الجلسة قيد التشغيل التي تحمل الاسم نفسه أولًا |
| `--launch-timeout <n>` | عدد المللي ثواني لانتظار جاهزية الجلسة |
| `--idle-timeout <value>` | الإيقاف بعد هذه المدة دون طلبات (مثل 30m، والقيمة 0 تعطّله) |
| `--capabilities <value>` | capabilities إضافية بصيغة JSON أو مسار إلى ملف JSON |
| `--hostname <value>` | مضيف WebDriver البعيد |
| `--port <n>` | منفذ WebDriver البعيد |
| `--path <value>` | مسار WebDriver البعيد |
| `--protocol <value>` | بروتوكول WebDriver البعيد |
| `--log-level <value>` | مستوى سجلات WebdriverIO المكتوبة في daemon.log |
| `--bidi` | طلب WebDriver BiDi (استخدم --no-bidi لتعطيله) |
| `--headed` | إظهار نافذة المتصفح |
| `--headless` | التشغيل بدون نافذة (الافتراضي للمتصفحات؛ يتجاوز --headed) |
| `--snapshot` | طباعة اللقطة التفاعلية للصفحة المفتوحة (استخدم --no-snapshot لتخطيها) |
| `--selector-provider <value>` | وحدة تُصدّر مزوّد محددات للقطات (قابلة للتكرار) |
| `--viewport <value>` | منفذ العرض الأولي، مثل 1280x720 |
| `--browser-version <value>` | إصدار المتصفح |
| `--binary <value>` | الملف التنفيذي للمتصفح |
| `--arg <value>` | وسيط إضافي للمتصفح. القيمة التي تبدأ بـ `-` تحتاج إلى `=`، مثل `--arg=--disable-gpu` (قابلة للتكرار) |
| `--profile <value>` | مجلد ملف تعريف دائم |
| `--attach <value>` | الاتصال بمتصفح Chrome/Edge قيد التشغيل (منفذ التصحيح أو عنوان URL) |
| `--app <value>` | ملف التطبيق أو عنوان URL لتطبيق سحابي |
| `--package <value>` | حزمة تطبيق Android |
| `--activity <value>` | نشاط (activity) تطبيق Android |
| `--bundle-id <value>` | معرّف الحزمة (bundle id) في iOS/macOS |
| `--browser <value>` | متصفح الويب على الجوال (chrome، safari) |
| `--device <value>` | اسم الجهاز |
| `--platform-version <value>` | إصدار المنصة |
| `--udid <value>` | UDID الجهاز |
| `--reset` | استخدم --no-reset للاحتفاظ بحالة التطبيق (appium:noReset) |
| `--full-reset` | appium:fullReset |
| `--orientation <portrait\|landscape>` | الاتجاه الأولي |
| `--appium-url <value>` | استخدام خادم Appium قيد التشغيل |
| `--app-arg <value>` | وسيط يُمرَّر إلى تطبيق سطح مكتب. القيمة التي تبدأ بـ `-` تحتاج إلى `=`، مثل `--app-arg=--no-sandbox` (قابلة للتكرار) |
| `--chromedriver <value>` | Electron: الملف التنفيذي لـ Chromedriver |
| `--electron-version <value>` | Electron: تجاوز اكتشاف الإصدار |
| `--provider <browserstack\|saucelabs\|testingbot\|testmu>` | المزوّد السحابي |
| `--os <value>` | السحابة: نظام تشغيل سطح المكتب |
| `--os-version <value>` | السحابة: إصدار نظام تشغيل سطح المكتب |
| `--region <value>` | السحابة: منطقة Sauce Labs |
| `--tunnel <value>` | السحابة: بدء نفق المزوّد (أو "external") |
| `--tunnel-name <value>` | السحابة: معرّف النفق |
| `--project <value>` | السحابة: تسمية المشروع |
| `--build <value>` | السحابة: تسمية البناء |
| `--name <value>` | السحابة: تسمية اسم الجلسة |

**أمثلة**

```sh
# فتح Chrome بدون واجهة على تطبيق محلي
npx wdio session open chrome http://localhost:3000

# فتح Firefox بنافذة مرئية
npx wdio session open firefox http://localhost:3000 --headed

# فتح تطبيق Android عبر Appium
npx wdio session open android --app ./app.apk

# فتح تطبيق iOS مثبّت
npx wdio session open ios --bundle-id com.example.shop

# فتح تطبيق Electron
npx wdio session open electron ./main.js

# فتح أول capability في ملف الإعدادات
npx wdio session open ./wdio.conf.ts 0

# فتح Chrome في شبكة سحابية
npx wdio session open chrome https://example.com --provider browserstack
```

انظر أيضًا: [`snapshot`](#snapshot)، [`close`](#close)، [`doctor`](#doctor).

## `close`

إنهاء الجلسة وإيقاف عمليتها الخلفية (daemon).

في جلسة فُتحت بواسطة `wdio run --debug=agent` يؤدي هذا إلى فشل الاختبار المتوقف مؤقتًا؛ استخدم `resume` للسماح له بالمتابعة.

```sh
npx wdio session close
```

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--all` | إغلاق جميع الجلسات |
| `--clean` | حذف مجلد المخرجات أيضًا |

**أمثلة**

```sh
# إغلاق الجلسة الافتراضية
npx wdio session close

# إغلاق جميع الجلسات وحذف مخرجاتها
npx wdio session close --all --clean
```

انظر أيضًا: [`open`](#open)، [`list`](#list).

## `list`

عرض الجلسات قيد التشغيل.

يطبع سطرًا واحدًا لكل جلسة: الاسم، والهدف، وعنوان URL، والعمر. يزيل الحالة المتبقية من الجلسات التي توقفت.

```sh
npx wdio session list
```

**أمثلة**

```sh
# عرض جميع الجلسات قيد التشغيل
npx wdio session list
```

انظر أيضًا: [`info`](#info)، [`status`](#status).

## `info`

عرض تفاصيل الجلسة.

يطبع الهدف، والمتصفح وإصداره، ودعم BiDi، ومجلد المخرجات، وعنوان URL الحالي، والعنوان، وحجم النافذة والإطار (الويب) أو السياق والنشاط (الجوال).

```sh
npx wdio session info
```

**أمثلة**

```sh
# عرض مكان الجلسة وما تشغّله
npx wdio session info
```

انظر أيضًا: [`list`](#list)، [`get`](#get).

## `restart`

الإغلاق وإعادة الفتح بالهدف والعلامات نفسها.

يحتفظ بالسجل المسجَّل، لذا يظل `export` يغطي الخطوات التي سبقت إعادة التشغيل.

```sh
npx wdio session restart
```

**أمثلة**

```sh
# البدء من جديد بمتصفح جديد
npx wdio session restart
```

انظر أيضًا: [`open`](#open)، [`close`](#close).

## `status`

الخروج بالرمز 0 إذا كانت الجلسة قيد التشغيل، و4 إذا لم تكن كذلك.

```sh
npx wdio session status
```

**أمثلة**

```sh
# فتح جلسة فقط عندما لا تكون هناك جلسة قيد التشغيل
npx wdio session status || npx wdio session open chrome http://localhost:3000
```

انظر أيضًا: [`list`](#list)، [`open`](#open).

## `exec`

تشغيل كود WebdriverIO من stdin أو -e أو ملف.

يعمل كدالة async تتوفر فيها `browser` و`$` و`$$` و`expect` و`ref('e3')`. تستمر المتغيرات ذات المستوى الأعلى بين الاستدعاءات. يشغّل `wdio session` بدون إجراء الأمر `exec` عندما يُمرَّر الكود عبر stdin.

استخدم `await` دائمًا مع الأوامر. يُرجع `$` عنصرًا واحدًا بالضبط ويرمي StrictSelectorError عندما يتطابق أكثر من عنصر. فضّل إجراءً واحدًا (click، fill، …) عندما يؤدي المهمة؛ واستخدم `exec` للحلقات والشروط والتأكيدات.

مع الوسائط، يكون `args` مصفوفة من قيم JSON؛ ويحتوي الكود المسجَّل على القيم مضمّنة.

```sh
npx wdio session exec [file]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `file` | لا | ملف السكربت (.js، .ts، .mjs) |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `-e, --eval <value>` | الكود المراد تشغيله |
| `--history` | تسجيل الكود في السجل (استخدم --no-history لتخطيه) |
| `--args <value>` | مصفوفة JSON يقرؤها الكود بوصفها args، مثل --args '["a@b.c", 3]' |

**أمثلة**

```sh
# تشغيل سطر واحد
npx wdio session exec -e "await browser.getTitle()"

# التأكيد على الصفحة (علامات الاقتباس المفردة تُبعد الصدفة عن $)
npx wdio session exec -e 'await expect($("h1")).toHaveText("Cart")'

# تمرير عدة خطوات عبر stdin
npx wdio session <<'JS'
await $('aria/Sign in').click()
await expect(browser).toHaveUrl(expect.stringContaining('/dashboard'))
JS

# تمرير القيم في args
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'

# تشغيل ملف سكربت
npx wdio session exec ./scripts/login.ts
```

انظر أيضًا: [`helpers`](#helpers)، [`history`](#history)، [`export`](#export).

## `helpers`

عرض المساعدات (helpers) الخاصة بالمشروع من .wdio/helpers.

كل ملف ضمن .wdio/helpers يُصدّر افتراضيًا دالة تستقبل browser وتسجّل أوامر مخصصة باستخدام addCommand. تُحمَّل المساعدات عند فتح الجلسة، وتصبح أوامر مخصصة في الاختبار المُصدَّر.

```sh
npx wdio session helpers
```

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--reload` | إعادة استيراد المساعدات |

**أمثلة**

```sh
# عرض المساعدات والأوامر التي تضيفها
npx wdio session helpers

# تحميل التعديلات على أحد المساعدات
npx wdio session helpers --reload
```

انظر أيضًا: [`exec`](#exec)، [`export`](#export).

## `snapshot`

لقطة إمكانية الوصول مع المراجع (refs). تنطبق على الويب، والجوال الأصلي، وسطح المكتب الأصلي.

يطبع شجرة إمكانية الوصول، عقدة واحدة في كل سطر، مثل `button "Add to cart" [ref=e3]`. مرّر مرجعًا إلى click وfill وget وبقية الإجراءات. تظل المراجع صالحة ما دام العنصر موجودًا؛ ويفشل أي إجراء على عنصر محذوف مع REF_STALE.

تُكتب كل لقطة في مجلد المخرجات. يُطبع الناتج الأطول من --max-chars على أجزاء: الجزء الأول، ثم `--offset <line>` للجزء التالي. يبحث `find` في الناتج كاملًا.

تنسيق النص وشكل --json تجريبيان وقد يتغيران في إصدار ثانوي. أما صيغة المرجع والإجراءات التي تأخذ مرجعًا فتظل مستقرة.

يطبع `--diff` فرقًا موحّدًا (unified diff) مقارنةً باللقطة السابقة، وهي خط الأساس الذي يستخدمه `diff`، بدلًا من الشجرة كاملة. ويحتاج إلى قيم --scope و-i و--all و--urls نفسها المستخدمة في تلك اللقطة، وإلا تُطبع الشجرة كاملة. تُعد قيمة --offset أكبر من 1 و--viewport على الويب أخطاء في الاستخدام. يُقطع الفرق الأطول من --max-chars عند سطر ويُذكر اسم ملف اللقطة. وبدون لقطة سابقة تُطبع الشجرة كاملة. ويظل الملف يحتوي على اللقطة كاملة.

```sh
npx wdio session snapshot
```

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--depth <n>` | أقصى عمق |
| `--scope <value>` | التقاط ما تحت هذا المرجع أو المحدد فقط |
| `-i, --interactive` | العناصر التفاعلية فقط |
| `--all` | تضمين العناصر المخفية |
| `--boxes` | إلحاق المربعات المحيطة |
| `--viewport` | ما يظهر في منفذ العرض فقط (الويب: لا يحدّث خط أساس الفرق) |
| `--selectors` | إنهاء كل سطر مرجع بأفضل محدد له |
| `--diff` | طباعة ما تغيّر فقط منذ اللقطة السابقة، كفرق موحّد |
| `--compact` | حذف العقد غير المسمّاة التي لا تحتوي على محتوى |
| `-u, --urls` | تضمين قيم href للروابط |
| `--file-only` | كتابة الملف فقط |
| `--max-chars <n>` | طباعة هذا العدد من الأحرف كحد أقصى في كل مرة (الافتراضي 8000) |
| `--offset <n>` | الطباعة بدءًا من هذا السطر، للجزء التالي من لقطة طويلة |

**أمثلة**

```sh
# العناصر التفاعلية فقط، وهي النظرة الأولى المعتادة
npx wdio session snapshot -i

# الصفحة كاملة مع وجهات الروابط
npx wdio session snapshot --compact --urls

# جزء من الصفحة فقط
npx wdio session snapshot --scope "#checkout" --depth 4

# ما يظهر على الشاشة الآن
npx wdio session snapshot --viewport -i

# كل مرجع مع محدد لوضعه في اختبار
npx wdio session snapshot --selectors -i

# نفّذ إجراءً، ثم انظر مجددًا
npx wdio session click e3 && npx wdio session snapshot -i

# نفّذ إجراءً، ثم اطّلع على ما تغيّر فقط
npx wdio session click e3 && npx wdio session snapshot -i --diff
```

انظر أيضًا: [`find`](#find)، [`diff`](#diff)، [`screenshot`](#screenshot).

## `read`

قراءة نص الصفحة بصيغة Markdown. ينطبق على الويب.

العناوين والفقرات وعناصر القوائم وصفوف الجداول والروابط مع عناوين URL الخاصة بها، من المحتوى الرئيسي عندما تحدده الصفحة (main، article)، وإلا من الصفحة كاملة؛ ويُستبعد التنقل والتذييلات والنص المخفي. يُقطع عند --max-chars (الافتراضي 6000)؛ ويوضح موضع القطع قيمة --offset التي تقرأ الجزء التالي. مع --scope، يُمرَّر القسم إلى منطقة العرض. استخدمه للإجابة عن سؤال "ماذا تقول الصفحة"؛ واستخدم snapshot أو find للحصول على مراجع لتنفيذ إجراءات عليها.

```sh
npx wdio session read
```

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--scope <value>` | القراءة تحت هذا المرجع أو المحدد فقط |
| `--max-chars <n>` | طباعة هذا العدد من الأحرف كحد أقصى (الافتراضي 6000) |
| `--offset <n>` | البدء من هذا الحرف في النص، للجزء التالي من صفحة طويلة |

**أمثلة**

```sh
# قراءة المحتوى الرئيسي
npx wdio session read

# قراءة قسم واحد
npx wdio session read --scope e12
```

انظر أيضًا: [`find`](#find)، [`snapshot`](#snapshot)، [`get`](#get).

## `find`

البحث عن نص في لقطة جديدة. ينطبق على الويب، والجوال الأصلي، وسطح المكتب الأصلي.

يلتقط لقطة جديدة ويطبع كل تطابق مع العقدة المحيطة به (مثل عنصر القائمة كاملًا، بحيث تُضمَّن القيمة المجاورة للتطابق)، مع أرقام الأسطر والمراجع، ويمرّر أول تطابق إلى منطقة العرض. تتجاهل المطابقة حالة الأحرف، ثم المسافات ("SO2" يجد "SO 2")، ثم تبحث عن جميع الكلمات وعن الكلمات المشابهة لها. يُدرج النص الموجود فقط في الأجزاء المخفية من الصفحة (القوائم المغلقة، وعلامات التبويب، و"Show more") على هذا النحو. أقل تكلفة من قراءة لقطة كاملة لصفحة كبيرة. تطبع -A/-B/-C سياق أسطر عاديًا بدلًا من ذلك، مثل grep.

```sh
npx wdio session find <text>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `text` | نعم | النص المراد البحث عنه |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--regex` | معاملة النص كتعبير نمطي |
| `--scope <value>` | البحث تحت هذا المرجع أو المحدد فقط |
| `-C, --context <n>` | أسطر السياق قبل التطابق وبعده بدلًا من العقدة المحيطة |
| `-A, --after-context <n>` | أسطر السياق بعد كل تطابق |
| `-B, --before-context <n>` | أسطر السياق قبل كل تطابق |
| `--offset <n>` | تخطي هذا العدد من التطابقات، للحصول على التطابقات التالية عندما يُقطع الناتج |

**أمثلة**

```sh
# العثور على مرجع زر
npx wdio session find "Add to cart"

# عرض جميع الروابط
npx wdio session find "^\s*link" --regex --context 0
```

انظر أيضًا: [`snapshot`](#snapshot)، [`wait`](#wait).

## `diff`

مقارنة لقطة جديدة باللقطة السابقة. ينطبق على الويب، والجوال الأصلي، وسطح المكتب الأصلي.

يطبع فرقًا موحّدًا لما تغيّر منذ آخر لقطة، أو "No changes". يخزّن الاستدعاء الأول خط أساس. استخدمه بعد إجراء ما لمعرفة ما فعله الإجراء دون قراءة الصفحة كاملة مرة أخرى. على الويب، يكون خط الأساس هو آخر لقطة التُقطت بدون `--viewport`.

```sh
npx wdio session diff
```

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--baseline <value>` | ملف اللقطة المراد المقارنة به |
| `--scope <value>` | الالتقاط ضمن هذا المرجع أو المحدد فقط، مثل `snapshot --scope` |
| `--interactive` | العناصر التفاعلية فقط، مثل `snapshot -i` |

**أمثلة**

```sh
# معرفة ما غيّرته نقرة
npx wdio session click e7 && npx wdio session diff

# المقارنة بلقطة محفوظة
npx wdio session diff --baseline before.yml
```

انظر أيضًا: [`snapshot`](#snapshot)، [`find`](#find).

## `screenshot`

حفظ صورة PNG لمنفذ العرض أو عنصر أو الصفحة كاملة. ينطبق على الويب، والجوال الأصلي، وسطح المكتب الأصلي.

يطبع مسار الملف وحجم الصورة. التقط لقطة شاشة عندما يتعلق السؤال بالتخطيط أو المظهر؛ واقرأ النص والحالة باستخدام `snapshot` و`get`.

```sh
npx wdio session screenshot [target]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | لا | مرجع العنصر المراد التقاطه أو محدده |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--full` | الصفحة كاملة (الويب) |
| `--path <value>` | ملف الإخراج |

**أمثلة**

```sh
# التقاط منفذ العرض
npx wdio session screenshot

# التقاط عنصر واحد
npx wdio session screenshot e5 --path card.png

# التقاط الصفحة كاملة
npx wdio session screenshot --full
```

انظر أيضًا: [`visual`](#visual)، [`pdf`](#pdf)، [`snapshot`](#snapshot).

## `pdf`

حفظ الصفحة الحالية كملف PDF. ينطبق على الويب.

يستدعي `browser.savePDF`. تطبع جلسة BiDi باستخدام `browsingContext.print`، بواجهة أو بدونها، في Chrome وEdge وFirefox. تستخدم الجلسة الكلاسيكية `printPage`، الذي لا تدعمه إصدارات Chrome القديمة إلا بدون واجهة.

```sh
npx wdio session pdf [file]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `file` | لا | ملف الإخراج (يجب أن ينتهي بـ .pdf) |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--path <value>` | ملف الإخراج (يجب أن ينتهي بـ .pdf) |

**أمثلة**

```sh
# كتابة report.pdf في المجلد الحالي
npx wdio session pdf report.pdf
```

انظر أيضًا: [`screenshot`](#screenshot).

## `source`

حفظ HTML الصفحة أو XML التطبيق. ينطبق على الويب، والجوال الأصلي، وسطح المكتب الأصلي.

يكتب الملف ويطبع مساره وحجمه. استخدمه عندما تُخفي اللقطة ما تحتاجه، مثل السمات اللازمة لمحدد.

```sh
npx wdio session source
```

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--path <value>` | ملف الإخراج |

**أمثلة**

```sh
# حفظ HTML في المجلد الحالي
npx wdio session source --path page.html
```

انظر أيضًا: [`snapshot`](#snapshot)، [`get`](#get).

## `get`

قراءة النص، أو html، أو القيمة، أو سمة، أو العنوان، أو عنوان URL، أو العدد، أو المربع. ينطبق على الويب.

يطبع القيمة، ثم كود WebdriverIO الذي شغّله (`→ …`). مرّر -q لطباعة القيمة فقط، مثلًا لالتقاطها في متغير صدفة. اقرأ القيمة قبل أن تكتب تأكيدًا لها.

```sh
npx wdio session get <sub> [target] [name]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | نعم | text \| html \| value \| attr \| title \| url \| count \| box |
| `target` | لا | مرجع أو محدد (لا يُستخدم مع title وurl) |
| `name` | لا | اسم السمة (مع attr فقط) |

**أمثلة**

```sh
# نص مرجع
npx wdio session get text e1

# عنوان URL الحالي
npx wdio session get url

# القيمة فقط، لمتغير صدفة
url=$(npx wdio session get url -q)

# href لرابط
npx wdio session get attr e3 href

# عدد العناصر المتطابقة
npx wdio session get count "aria/Remove"
```

انظر أيضًا: [`is`](#is)، [`wait`](#wait)، [`exec`](#exec).

## `is`

التحقق مما إذا كان العنصر مرئيًا أو مفعّلًا أو محددًا. ينطبق على الويب.

يطبع true أو false، ثم كود WebdriverIO الذي شغّله؛ مرّر -q لطباعة القيمة فقط. يكون رمز الخروج 0 في الحالتين.

```sh
npx wdio session is <sub> <target>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | نعم | visible \| enabled \| checked |
| `target` | نعم | مرجع أو محدد |

**أمثلة**

```sh
# طباعة true أو false
npx wdio session is visible e1

# التحقق من زر بواسطة تسميته
npx wdio session is enabled "aria/Place order"
```

انظر أيضًا: [`get`](#get)، [`wait`](#wait).

## `logs`

طباعة سجلات وحدة التحكم وأخطاء الصفحة والشبكة والجهاز منذ آخر استدعاء. ينطبق على الويب والجوال الأصلي.

يُقدّم كل استدعاء مؤشر القراءة، لذا لا يعرض الاستدعاء التالي إلا الإدخالات الجديدة. شغّله بعد إجراء ما لرؤية الأخطاء التي تسبّب بها ذلك الإجراء.

```sh
npx wdio session logs
```

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--errors` | الأخطاء فقط |
| `--network` | إدخالات الشبكة فقط |
| `--since <value>` | الإدخالات الأحدث من هذه المدة فقط (مثل 30s) |
| `--peek` | عدم تقديم مؤشر القراءة |
| `--source <browser\|driver\|logcat\|syslog\|main>` | مصدر السجلات |

**أمثلة**

```sh
# الأخطاء الناتجة عن نقرة
npx wdio session click e4 && npx wdio session logs --errors

# الإدخالات الحديثة، مع الاحتفاظ بها للاستدعاء التالي
npx wdio session logs --since 30s --peek
```

انظر أيضًا: [`requests`](#requests).

## `navigate`

فتح عنوان URL. ينطبق على الويب.

يقبل `example.com` وعناوين URL الكاملة والمسارات النسبية إلى baseUrl. يغادر أي إطار أولًا. يطبع عنوان URL الجديد والعنوان.

```sh
npx wdio session navigate <url>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `url` | نعم | عنوان URL (تستخدم العناوين النسبية baseUrl) |

**أمثلة**

```sh
# الانتقال إلى صفحة والنظر إليها
npx wdio session navigate /cart && npx wdio session snapshot -i

# فتح موقع آخر
npx wdio session navigate example.com
```

انظر أيضًا: [`back`](#back)، [`reload`](#reload)، [`wait`](#wait).

## `back`

الرجوع للخلف. ينطبق على الويب.

```sh
npx wdio session back
```

**أمثلة**

```sh
# الرجوع صفحة واحدة
npx wdio session back
```

انظر أيضًا: [`forward`](#forward)، [`navigate`](#navigate).

## `forward`

التقدّم للأمام. ينطبق على الويب.

```sh
npx wdio session forward
```

**أمثلة**

```sh
# التقدّم صفحة واحدة
npx wdio session forward
```

انظر أيضًا: [`back`](#back)، [`navigate`](#navigate).

## `reload`

إعادة تحميل الصفحة. ينطبق على الويب.

```sh
npx wdio session reload
```

**أمثلة**

```sh
# إعادة التحميل والانتظار حتى تهدأ الشبكة
npx wdio session reload && npx wdio session wait --load networkidle
```

انظر أيضًا: [`navigate`](#navigate)، [`wait`](#wait).

## `wait`

انتظار عنصر، أو نص، أو عنوان URL، أو حالة تحميل، أو شرط، أو بضع مللي ثوانٍ. ينطبق على الويب.

مرّر واحدًا بالضبط مما يلي: مرجع أو محدد، أو --text، أو --url، أو --load، أو --fn، أو عدد مللي ثوانٍ. يفشل برمز الخروج 1 بعد --limit.

فضّل الشرط على التوقف المؤقت، سواء هنا أو بدلًا من `sleep` في سلسلة أوامر. يُرفض التوقف المؤقت الأطول من 30 ثانية.

```sh
npx wdio session wait [target]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | لا | مرجع، أو محدد، أو عدد مللي ثوانٍ |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--text <value>` | الانتظار حتى تحتوي الصفحة على هذا النص |
| `--url <value>` | الانتظار حتى يتطابق عنوان URL (سلسلة فرعية، أو أنماط * و**) |
| `--load <value>` | domcontentloaded أو load أو networkidle |
| `--fn <value>` | الانتظار حتى يصبح تعبير JavaScript هذا صحيحًا |
| `--state <value>` | مع هدف: visible (الافتراضي)، أو hidden، أو enabled، أو disabled |
| `--limit <n>` | عدد مللي ثواني الانتظار (الافتراضي 10000) |

**أمثلة**

```sh
# الانتظار حتى يصبح مرجع مرئيًا
npx wdio session wait e1

# الانتظار حتى يختفي مؤشر التحميل
npx wdio session wait "aria/Loading" --state hidden

# نفّذ إجراءً، وانتظر النتيجة، ثم انظر مجددًا
npx wdio session click e3 && npx wdio session wait --text "Cart (1)" && npx wdio session snapshot -i

# انتظار عنوان URL
npx wdio session wait --url "**/dashboard"

# الانتظار حتى لا يبقى أي طلب قيد التنفيذ
npx wdio session wait --load networkidle

# التوقف مؤقتًا 500ms
npx wdio session wait 500
```

انظر أيضًا: [`find`](#find)، [`is`](#is)، [`get`](#get).

## `click`

النقر على عنصر. ينطبق على الويب، والجوال الأصلي، وسطح المكتب الأصلي.

يطبع ما تم النقر عليه، وعنوان URL الجديد عندما تؤدي النقرة إلى التنقل. التقط لقطة جديدة قبل استخدام المراجع في الصفحة التالية. يفشل العنصر المخفي أو المغطّى فورًا مع بيان ما يعترضه. ينقر `x,y` على نقطة في منفذ العرض (بالبكسل من أعلى اليسار، كما في لقطة الشاشة) لما ليس له مرجع، مثل canvas أو خريطة.

```sh
npx wdio session click <target>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | مرجع (e12)، أو محدد WebdriverIO، أو إحداثيات x,y في منفذ العرض |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--double` | نقر مزدوج |
| `--right` | نقر بالزر الأيمن |
| `--new-tab` | فتح الرابط في علامة تبويب جديدة والانتقال إليها |

**أمثلة**

```sh
# النقر على مرجع من أحدث لقطة
npx wdio session click e3

# النقر بواسطة الاسم القابل للوصول
npx wdio session click "aria/Add to cart"

# انقر، وانتظر، ثم انظر مجددًا
npx wdio session click e3 && npx wdio session wait --load networkidle && npx wdio session snapshot -i

# فتح رابط في علامة تبويب جديدة
npx wdio session click e8 --new-tab

# النقر على نقطة في منفذ العرض، مثلًا على خريطة
npx wdio session click 320,480
```

انظر أيضًا: [`tap`](#tap)، [`fill`](#fill)، [`wait`](#wait)، [`snapshot`](#snapshot).

## `tap`

النقر اللمسي على عنصر (الجوال). ينطبق على الجوال الأصلي.

```sh
npx wdio session tap <target>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | مرجع (e12) أو محدد WebdriverIO |

**أمثلة**

```sh
# النقر اللمسي على مرجع من أحدث لقطة
npx wdio session tap e2
```

انظر أيضًا: [`click`](#click)، [`long-press`](#long-press)، [`swipe`](#swipe).

## `fill`

استبدال قيمة حقل إدخال. ينطبق على الويب، والجوال الأصلي، وسطح المكتب الأصلي.

يمسح الحقل أولًا. للكتابة في العنصر الذي عليه التركيز، استخدم `type`؛ ولإرسال مفاتيح مثل Enter، استخدم `press`.

```sh
npx wdio session fill <target> <text..>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | مرجع (e12) أو محدد WebdriverIO |
| `text` | نعم | النص (تُضمّ الكلمات التي تلي الهدف بمسافات) |

**أمثلة**

```sh
# ملء حقل
npx wdio session fill e2 ada@example.com

# ملء نموذج وإرساله
npx wdio session fill e2 ada@example.com && npx wdio session fill e4 secret && npx wdio session press Enter
```

انظر أيضًا: [`type`](#type)، [`press`](#press)، [`select`](#select)، [`check`](#check).

## `type`

الكتابة في عنصر أو في العنصر الذي عليه التركيز. ينطبق على الويب، والجوال الأصلي، وسطح المكتب الأصلي.

يرسل النص كضغطات مفاتيح دون مسح أي شيء: `type e2 Ada` يكتب في e2، و`type Ada` في العنصر الذي عليه التركيز. لاستبدال قيمة، استخدم `fill`.

```sh
npx wdio session type <text..>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `text` | نعم | النص (تُضمّ الكلمات بمسافات). ابدأ بمرجع، مثل `type e2 Ada`، للكتابة في ذلك العنصر بدلًا من العنصر الذي عليه التركيز |

**أمثلة**

```sh
# الكتابة في حقل
npx wdio session type e5 hello

# الكتابة في العنصر الذي عليه التركيز
npx wdio session focus e5 && npx wdio session type "hello"
```

انظر أيضًا: [`fill`](#fill)، [`press`](#press)، [`focus`](#focus).

## `press`

الضغط على مفاتيح، مثل Enter وControl+a. ينطبق على الويب وسطح المكتب الأصلي.

اجمع المفاتيح باستخدام +. لا تُراعى حالة الأحرف في الأسماء؛ وتُقبل ctrl وcmd وesc وup وdown وleft وright كصيغ مختصرة.

```sh
npx wdio session press <keys>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `keys` | نعم | تركيبة المفاتيح |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--times <n>` | الضغط هذا العدد من المرات (حتى 100)، مثلًا لتحريك شريط تمرير |

**أمثلة**

```sh
# إرسال نموذج
npx wdio session press Enter

# تحريك شريط تمرير عليه التركيز خمس خطوات
npx wdio session press ArrowRight --times 5

# تحديد الكل
npx wdio session press Control+a

# إعادة التركيز للخلف
npx wdio session press Shift+Tab
```

انظر أيضًا: [`type`](#type)، [`fill`](#fill).

## `select`

تحديد خيار من `<select>`. ينطبق على الويب.

```sh
npx wdio session select <target> <value>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | مرجع (e12) أو محدد WebdriverIO |
| `value` | نعم | نص الخيار أو قيمته أو فهرسه |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--by <text\|value\|index>` | طريقة مطابقة الخيار (الافتراضي text) |

**أمثلة**

```sh
# التحديد بواسطة النص المرئي
npx wdio session select e6 Germany

# التحديد بواسطة القيمة
npx wdio session select e6 de --by value
```

انظر أيضًا: [`fill`](#fill)، [`check`](#check).

## `upload`

تعيين حقل إدخال ملف. ينطبق على الويب.

يكون المسار نسبيًا إلى مجلد العمل الخاص بك. استهدف عنصر `<input type="file">` نفسه، وليس الزر الذي يفتح أداة اختيار الملفات.

```sh
npx wdio session upload <target> <file>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | مرجع (e12) أو محدد WebdriverIO |
| `file` | نعم | الملف المراد رفعه |

**أمثلة**

```sh
# إرفاق ملف
npx wdio session upload e9 ./fixtures/avatar.png
```

انظر أيضًا: [`fill`](#fill).

## `hover`

تحريك المؤشر فوق عنصر. ينطبق على الويب وسطح المكتب الأصلي.

```sh
npx wdio session hover <target>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | مرجع (e12) أو محدد WebdriverIO |

**أمثلة**

```sh
# فتح قائمة تظهر عند التمرير والنظر إليها
npx wdio session hover e4 && npx wdio session snapshot -i
```

انظر أيضًا: [`click`](#click).

## `focus`

وضع التركيز على عنصر. ينطبق على الويب.

```sh
npx wdio session focus <target>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | مرجع (e12) أو محدد WebdriverIO |

**أمثلة**

```sh
# وضع التركيز على حقل قبل `type`
npx wdio session focus e5
```

انظر أيضًا: [`type`](#type)، [`press`](#press).

## `check`

تحديد مربع اختيار أو زر اختيار. ينطبق على الويب.

لا يفعل شيئًا إذا كان محددًا بالفعل، ويفشل إذا لم يصبح محددًا في النهاية.

```sh
npx wdio session check <target>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | مرجع (e12) أو محدد WebdriverIO |

**أمثلة**

```sh
# قبول الشروط
npx wdio session check e7
```

انظر أيضًا: [`uncheck`](#uncheck)، [`is`](#is).

## `uncheck`

إلغاء تحديد مربع اختيار. ينطبق على الويب.

لا يفعل شيئًا إذا كان غير محدد بالفعل. لا يمكن إلغاء تحديد زر اختيار محدد.

```sh
npx wdio session uncheck <target>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | مرجع (e12) أو محدد WebdriverIO |

**أمثلة**

```sh
# إلغاء الاشتراك في النشرة الإخبارية
npx wdio session uncheck e7
```

انظر أيضًا: [`check`](#check)، [`is`](#is).

## `drag`

سحب عنصر وإفلاته على عنصر آخر. ينطبق على الويب، والجوال الأصلي، وسطح المكتب الأصلي.

```sh
npx wdio session drag <from> <to>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `from` | نعم | المرجع أو المحدد المراد سحبه |
| `to` | نعم | المرجع أو المحدد المراد الإفلات عليه |

**أمثلة**

```sh
# نقل بطاقة إلى عمود آخر
npx wdio session drag e3 e9
```

انظر أيضًا: [`scroll`](#scroll).

## `scroll`

تمرير عنصر إلى منطقة العرض أو تمرير الصفحة. ينطبق على الويب.

بدون هدف، يمرّر للأسفل 600px. يظهر المحتوى المحمّل بشكل كسول في اللقطة التالية.

```sh
npx wdio session scroll [target]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | لا | مرجع، أو محدد، أو up، أو down، أو top، أو bottom |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--px <n>` | عدد البكسلات لـ up/down (الافتراضي 600) |

**أمثلة**

```sh
# إظهار عنصر في منطقة العرض
npx wdio session scroll e40

# تحميل المزيد من النتائج والنظر إليها
npx wdio session scroll bottom && npx wdio session snapshot -i

# التمرير بمقدار شاشتين
npx wdio session scroll down --px 1200
```

انظر أيضًا: [`swipe`](#swipe)، [`snapshot`](#snapshot).

## `swipe`

السحب على الشاشة (الجوال). ينطبق على الجوال الأصلي.

```sh
npx wdio session swipe <direction>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `direction` | نعم | up \| down \| left \| right |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--percent <n>` | طول السحب 0..1 |

**أمثلة**

```sh
# تمرير قائمة والنظر إليها
npx wdio session swipe up && npx wdio session snapshot
```

انظر أيضًا: [`scroll`](#scroll)، [`tap`](#tap).

## `long-press`

الضغط المطوّل على عنصر (الجوال). ينطبق على الجوال الأصلي.

```sh
npx wdio session long-press <target>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | مرجع (e12) أو محدد WebdriverIO |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--duration <n>` | بالمللي ثانية |

**أمثلة**

```sh
# فتح قائمة سياقية
npx wdio session long-press e4 --duration 1500
```

انظر أيضًا: [`tap`](#tap).

## `tabs`

عرض علامات التبويب أو فتحها أو التبديل بينها أو إغلاقها. ينطبق على الويب.

بدون أمر فرعي، يعرض علامات التبويب مع فهارسها؛ مع تمييز العلامة الحالية. يفتح `new` علامة تبويب وينتقل إليها. يأخذ `switch` و`close` فهرسًا أو مُعرّفًا (handle).

```sh
npx wdio session tabs [sub] [arg]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | لا | switch \| new \| close |
| `arg` | لا | فهرس، أو مُعرّف (handle)، أو عنوان URL |

**أمثلة**

```sh
# عرض علامات التبويب
npx wdio session tabs

# فتح علامة تبويب
npx wdio session tabs new http://localhost:3000/help

# العودة إلى علامة التبويب الأولى
npx wdio session tabs switch 0

# إغلاق علامة التبويب الثانية
npx wdio session tabs close 1
```

انظر أيضًا: [`windows`](#windows)، [`frame`](#frame).

## `windows`

عرض النوافذ أو التبديل بينها. ينطبق على الويب وسطح المكتب الأصلي.

```sh
npx wdio session windows [sub] [arg]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | لا | switch |
| `arg` | لا | فهرس أو مُعرّف (handle) |

**أمثلة**

```sh
# عرض النوافذ
npx wdio session windows

# التبديل إلى النافذة الثانية
npx wdio session windows switch 1
```

انظر أيضًا: [`tabs`](#tabs).

## `frame`

الانتقال إلى داخل iframe، أو إلى الإطار الأب، أو إلى المستوى الأعلى. ينطبق على الويب.

تعرض لقطة الصفحة بالفعل محتوى إطارات iframe الخاصة بها، مع مراجع تستخدمها الإجراءات مباشرة، لذا لا حاجة إلى `frame` إلا للعمل داخل إطار واحد لفترة أو لرؤية إطار اقتطعته اللقطة. تنطبق اللقطات والإجراءات على الإطار الحالي حتى تعود. يعود `navigate` إلى المستند الأعلى.

```sh
npx wdio session frame <target>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | مرجع، أو محدد، أو parent، أو top |

**أمثلة**

```sh
# الدخول إلى iframe والنظر بداخله
npx wdio session frame e12 && npx wdio session snapshot -i

# العودة إلى الصفحة
npx wdio session frame top
```

انظر أيضًا: [`tabs`](#tabs)، [`snapshot`](#snapshot).

## `contexts`

عرض سياقات native/webview أو التبديل بينها. ينطبق على الجوال الأصلي.

```sh
npx wdio session contexts [sub] [name]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | لا | switch |
| `name` | لا | اسم السياق |

**أمثلة**

```sh
# عرض سياقات NATIVE_APP وWEBVIEW
npx wdio session contexts

# التحكم في الـ webview
npx wdio session contexts switch WEBVIEW_com.example.shop
```

انظر أيضًا: [`snapshot`](#snapshot).

## `dialog`

قبول مربع حوار مفتوح أو رفضه أو الإبلاغ عنه. ينطبق على الويب والجوال الأصلي.

يمنع مربع alert أو confirm أو prompt المفتوح الإجراءات الأخرى، التي تفشل مع تلميح لتشغيل هذا الأمر.

```sh
npx wdio session dialog <sub>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | نعم | accept \| dismiss \| status |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--text <value>` | نص الـ prompt (مع accept فقط) |

**أمثلة**

```sh
# عرض مربع الحوار المفتوح
npx wdio session dialog status

# التأكيد
npx wdio session dialog accept

# الإجابة على prompt
npx wdio session dialog accept --text "Ada"
```

انظر أيضًا: [`click`](#click).

## `app`

تشغيل تطبيق أو إنهاؤه أو تثبيته أو الاستعلام عنه. ينطبق على الجوال الأصلي وسطح المكتب الأصلي.

```sh
npx wdio session app <sub> <id>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | نعم | launch \| terminate \| install \| state |
| `id` | نعم | معرّف التطبيق، أو معرّف الحزمة (bundle id)، أو ملف |

**أمثلة**

```sh
# إعادة تشغيل التطبيق
npx wdio session app terminate com.example.shop && npx wdio session app launch com.example.shop

# هل هو قيد التشغيل؟
npx wdio session app state com.example.shop
```

انظر أيضًا: [`deeplink`](#deeplink)، [`background`](#background).

## `deeplink`

فتح رابط عميق (deep link). ينطبق على الجوال الأصلي.

```sh
npx wdio session deeplink <url>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `url` | نعم | عنوان URL |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--package <value>` | حزمة Android أو معرّف حزمة iOS (bundle id) |

**أمثلة**

```sh
# فتح شاشة منتج
npx wdio session deeplink shop://product/42 --package com.example.shop
```

انظر أيضًا: [`app`](#app).

## `rotate`

تدوير الجهاز. ينطبق على الجوال الأصلي.

```sh
npx wdio session rotate <orientation>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `orientation` | نعم | portrait \| landscape |

**أمثلة**

```sh
# تدوير الجهاز إلى الوضع الأفقي
npx wdio session rotate landscape
```

## `keyboard`

إخفاء لوحة المفاتيح على الشاشة. ينطبق على الجوال الأصلي.

```sh
npx wdio session keyboard <sub>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | نعم | hide |

**أمثلة**

```sh
# كشف العناصر الموجودة تحت لوحة المفاتيح
npx wdio session keyboard hide
```

## `background`

إرسال التطبيق إلى الخلفية. ينطبق على الجوال الأصلي.

```sh
npx wdio session background <seconds>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `seconds` | نعم | عدد الثواني (القيمة -1 تُبقيه هناك) |

**أمثلة**

```sh
# إرسال التطبيق إلى الخلفية لمدة 3 ثوانٍ
npx wdio session background 3
```

انظر أيضًا: [`app`](#app).

## `lock`

قفل الجهاز. ينطبق على الجوال الأصلي.

```sh
npx wdio session lock
```

**أمثلة**

```sh
# قفل الشاشة
npx wdio session lock
```

انظر أيضًا: [`unlock`](#unlock).

## `unlock`

إلغاء قفل الجهاز. ينطبق على الجوال الأصلي.

```sh
npx wdio session unlock
```

**أمثلة**

```sh
# إلغاء قفل الشاشة
npx wdio session unlock
```

انظر أيضًا: [`lock`](#lock).

## `geolocation`

تعيين الموقع الجغرافي. ينطبق على الويب والجوال الأصلي.

```sh
npx wdio session geolocation <lat> <lon>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `lat` | نعم | خط العرض |
| `lon` | نعم | خط الطول |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--accuracy <n>` | الدقة بالأمتار |

**أمثلة**

```sh
# التظاهر بالوجود في برلين
npx wdio session geolocation 52.52 13.405
```

انظر أيضًا: [`emulate`](#emulate).

## `emulate`

محاكاة جهاز، أو منفذ عرض، أو شبكة، أو cpu، أو ساعة، أو نطاق محاكاة BiDi. ينطبق على الويب.

تبقى المحاكاة حتى `emulate reset` أو انتهاء الجلسة؛ ويؤدي تعيين النوع نفسه مرة أخرى إلى استبدالها. يعرض `emulate device` بدون قيمة أسماء الأجهزة. تحتاج إعدادات الشبكة المسبقة وتقييد cpu إلى متصفح Chromium.

```sh
npx wdio session emulate <sub> [value]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | نعم | device \| viewport \| network \| cpu \| clock \| color-scheme \| user-agent \| media \| locale \| timezone \| touch \| orientation \| screen \| viewport-meta \| text-layout \| scripting \| scrollbar \| forced-colors \| reset |
| `value` | لا | قيمة المحاكاة |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--dpr <n>` | نسبة بكسلات الجهاز (viewport) |
| `--tick <n>` | تقديم الساعة المحاكاة بعدد من المللي ثواني (clock) |

**أمثلة**

```sh
# محاكاة هاتف
npx wdio session emulate device "iPhone 15"

# تعيين منفذ عرض
npx wdio session emulate viewport 375x812 --dpr 3

# قطع الاتصال بالشبكة
npx wdio session emulate network offline

# الوضع الداكن
npx wdio session emulate color-scheme dark

# تثبيت التاريخ
npx wdio session emulate clock 2030-01-01T00:00:00Z

# تقليل الحركة
npx wdio session emulate media prefersReducedMotion=reduce

# التراجع عن جميع عمليات المحاكاة
npx wdio session emulate reset
```

انظر أيضًا: [`geolocation`](#geolocation)، [`screenshot`](#screenshot).

## `requests`

عرض طلبات الشبكة الملتقطة (BiDi). ينطبق على الويب.

```sh
npx wdio session requests
```

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--filter <value>` | سلسلة فرعية أو نمط glob |
| `--failed` | الطلبات الفاشلة فقط |
| `--since <value>` | الطلبات الأحدث من هذه المدة فقط |
| `--limit <n>` | أقصى عدد من الأسطر (الافتراضي 50) |

**أمثلة**

```sh
# استدعاءات API فقط
npx wdio session requests --filter "**/api/**"

# الطلبات التي أفسدتها نقرة
npx wdio session click e3 && npx wdio session requests --failed --since 10s
```

انظر أيضًا: [`mock`](#mock)، [`logs`](#logs).

## `mock`

محاكاة الاستجابات لنمط عنوان URL (BiDi). ينطبق على الويب.

يطبع معرّف المحاكاة (m1، m2، …). تؤدي محاكاة النمط نفسه مرة أخرى إلى استبدال المحاكاة السابقة.

```sh
npx wdio session mock <pattern>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `pattern` | نعم | نمط عنوان URL |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--status <n>` | رمز الحالة |
| `--body <value>` | المحتوى بصيغة JSON/نص أو مسار ملف |
| `--header <value>` | ترويسة k:v (قابلة للتكرار) |
| `--abort` | إلغاء الطلبات المتطابقة |
| `--method <value>` | هذه الطريقة فقط |
| `--once` | الطلب التالي فقط |

**أمثلة**

```sh
# إرجاع JSON ثابت
npx wdio session mock "**/api/user" --body '{"name":"Mocked"}'

# إفشال الطلب التالي
npx wdio session mock "**/api/cart" --status 500 --once

# حظر الصور
npx wdio session mock "**/*.png" --abort
```

انظر أيضًا: [`unmock`](#unmock)، [`requests`](#requests).

## `unmock`

إزالة المحاكاة. ينطبق على الويب.

```sh
npx wdio session unmock [pattern]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `pattern` | لا | النمط أو معرّف المحاكاة |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--all` | إزالة جميع عمليات المحاكاة |

**أمثلة**

```sh
# إزالة محاكاة واحدة
npx wdio session unmock m1

# إزالة جميع عمليات المحاكاة
npx wdio session unmock --all
```

انظر أيضًا: [`mock`](#mock).

## `cookies`

الحصول على ملفات تعريف الارتباط أو تعيينها أو مسحها. ينطبق على الويب.

بدون أمر فرعي، يطبع كل ملف تعريف ارتباط بصيغة name=value. يحذف `clear` بدون اسم جميع ملفات تعريف الارتباط.

```sh
npx wdio session cookies [sub] [name] [value]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | لا | get \| set \| clear |
| `name` | لا | اسم ملف تعريف الارتباط |
| `value` | لا | قيمة ملف تعريف الارتباط |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--domain <value>` | نطاق ملف تعريف الارتباط (set) |
| `--path <value>` | مسار ملف تعريف الارتباط (set) |
| `--http-only` | ملف تعريف ارتباط HttpOnly (set) |
| `--secure` | ملف تعريف ارتباط Secure (set) |
| `--same-site <value>` | lax أو strict أو none أو default (set) |
| `--expiry <n>` | تاريخ الانتهاء كطابع زمني Unix بالثواني (set) |

**أمثلة**

```sh
# عرض ملفات تعريف الارتباط
npx wdio session cookies

# قيمة ملف تعريف ارتباط واحد
npx wdio session cookies get session

# تعيين ملف تعريف ارتباط وإعادة التحميل
npx wdio session cookies set session abc && npx wdio session reload

# حذف جميع ملفات تعريف الارتباط
npx wdio session cookies clear
```

انظر أيضًا: [`storage`](#storage)، [`state`](#state).

## `storage`

الحصول على localStorage (أو sessionStorage) أو تعيينه أو مسحه. ينطبق على الويب.

بدون أمر فرعي، يطبع جميع الإدخالات. يُفرغ `clear` بدون مفتاح المخزن.

```sh
npx wdio session storage [sub] [key] [value]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | لا | get \| set \| clear |
| `key` | لا | المفتاح |
| `value` | لا | القيمة |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--session-storage` | استخدام sessionStorage |

**أمثلة**

```sh
# عرض localStorage
npx wdio session storage

# تعيين مفتاح
npx wdio session storage set token abc

# إفراغ sessionStorage
npx wdio session storage clear --session-storage
```

انظر أيضًا: [`cookies`](#cookies)، [`state`](#state).

## `state`

حفظ ملفات تعريف الارتباط والتخزين أو تحميلها. ينطبق على الويب.

يكتب `save` ملفات تعريف الارتباط وlocalStorage وsessionStorage للأصل (origin) الحالي في ملف JSON. يفتح `load` ذلك الأصل ويستعيدها، مثلًا لتخطي تسجيل الدخول.

```sh
npx wdio session state <sub> <file>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | نعم | save \| load |
| `file` | نعم | ملف الحالة |

**أمثلة**

```sh
# حفظ حالة تسجيل الدخول
npx wdio session state save .wdio/logged-in.json

# البدء مسجّل الدخول
npx wdio session state load .wdio/logged-in.json && npx wdio session reload
```

انظر أيضًا: [`cookies`](#cookies)، [`storage`](#storage).

## `visual`

لقطات مرئية عبر @wdio/visual-service. ينطبق على الويب، والجوال الأصلي، وسطح المكتب الأصلي.

يخزّن `save` خط أساس ضمن .wdio/visual/baseline، ويقارن `check` به ويطبع نسبة عدم التطابق، ويحوّل `accept` آخر صورة فعلية إلى خط الأساس، ويعرض `list` الوسوم. يتطلب وجود @wdio/visual-service في المشروع.

```sh
npx wdio session visual <sub> [tag]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | نعم | save \| check \| accept \| list |
| `tag` | لا | وسم الصورة |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--element <value>` | هذا العنصر فقط |
| `--full` | الصفحة كاملة |
| `--tabbable` | الصفحة القابلة للتنقل بمفتاح Tab |
| `--threshold <n>` | نسبة عدم التطابق المسموح بها بالمئة (الافتراضي 0) |
| `--all` | accept: جميع الوسوم |

**أمثلة**

```sh
# تخزين خط أساس
npx wdio session visual save cart

# المقارنة به
npx wdio session visual check cart --threshold 0.5

# قبول تغيير مقصود
npx wdio session visual accept cart
```

انظر أيضًا: [`screenshot`](#screenshot).

## `trace`

تسجيل كل خطوة مع لقطات الشاشة واللقطات.

يطبع `stop` مجلد التتبع ونصًا مدوّنًا للخطوات.

```sh
npx wdio session trace <sub>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | نعم | start \| stop |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--screenshots` | لقطة شاشة بعد كل خطوة (استخدم --no-screenshots لتخطيها) |
| `--snapshots` | لقطة بعد كل خطوة (استخدم --no-snapshots لتخطيها) |

**أمثلة**

```sh
# بدء التتبع
npx wdio session trace start

# الإيقاف وطباعة النص المدوّن
npx wdio session trace stop
```

انظر أيضًا: [`record`](#record)، [`history`](#history).

## `record`

تسجيل فيديو. ينطبق على الويب والجوال الأصلي.

```sh
npx wdio session record <sub>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | نعم | start \| stop |

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--fps <n>` | عدد الإطارات في الثانية (الافتراضي 5) |
| `--path <value>` | ملف الإخراج |

**أمثلة**

```sh
# بدء التسجيل
npx wdio session record start

# الإيقاف وحفظ الفيديو
npx wdio session record stop --path checkout.mp4
```

انظر أيضًا: [`trace`](#trace)، [`screenshot`](#screenshot).

## `history`

طباعة الخطوات المسجّلة.

كل إجراء يغيّر الصفحة يسجّل كود WebdriverIO الذي شغّله. يحوّل `export` هذا السجل إلى ملف اختبار (spec).

```sh
npx wdio session history
```

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--clear` | مسح السجل |

**أمثلة**

```sh
# عرض الخطوات حتى الآن
npx wdio session history

# بدء التسجيل من جديد قبل الخطوات التي تريد الاحتفاظ بها
npx wdio session history --clear
```

انظر أيضًا: [`export`](#export)، [`exec`](#exec).

## `export`

إنشاء ملف اختبار (spec) من السجل.

يكتب ملف اختبار بصيغة describe/it يتضمن الخطوات المسجّلة. تتحول المراجع إلى محددات مستقرة وتتحول المساعدات إلى أوامر مخصصة. بدون --out يُحفظ الملف في مجلد المخرجات. شغّله باستخدام `wdio run` للتأكد من نجاحه.

```sh
npx wdio session export
```

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--out <value>` | ملف الإخراج |
| `--title <value>` | عنوان مجموعة الاختبارات |
| `--page-objects` | إنشاء كائنات الصفحات (page objects) |
| `--framework <mocha\|jasmine>` | إطار العمل (الافتراضي mocha) |

**أمثلة**

```sh
# كتابة ملف الاختبار
npx wdio session export --out test/specs/cart.e2e.ts

# كتابة ملف الاختبار وتشغيله
npx wdio session export --out test/specs/cart.e2e.ts && npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

انظر أيضًا: [`history`](#history)، [`helpers`](#helpers).

## `resume`

متابعة اختبار أوقفه wdio run --debug=agent مؤقتًا.

يوقف `wdio run --debug=agent` الاختبار الفاشل مؤقتًا ويعرضه كجلسة debug-`<worker>`. افحصه بأي إجراء، ثم تابع. أما `close` على تلك الجلسة فيؤدي إلى فشل الاختبار بدلًا من ذلك.

```sh
npx wdio session resume
```

**أمثلة**

```sh
# النظر إلى الاختبار المتوقف مؤقتًا، ثم السماح له بالمتابعة
npx wdio session -s debug-0-0 snapshot -i && npx wdio session -s debug-0-0 resume
```

انظر أيضًا: [`close`](#close)، [`list`](#list).

## `doctor`

فحص بيئتك.

يطبع سطرًا واحدًا لكل فحص مع حل لكل إخفاق. يخرج بالرمز 1 عند فشل أي فحص.

```sh
npx wdio session doctor [target]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | لا | فحص ما يحتاجه هذا الهدف فقط |

**أمثلة**

```sh
# فحص كل شيء
npx wdio session doctor

# فحص ما تحتاجه جلسة Android
npx wdio session doctor android
```

انظر أيضًا: [`open`](#open).

## `skill`

طباعة مهارة الوكيل (agent skill).

```sh
npx wdio session skill
```

**العلامات**

| العلامة | الوصف |
| --- | --- |
| `--install <value>` | كتابتها في .agents/skills/wdio-session/SKILL.md (أو في هذا المجلد) |

**أمثلة**

```sh
# طباعة المهارة
npx wdio session skill

# إضافتها إلى هذا المشروع
npx wdio session skill --install .
```
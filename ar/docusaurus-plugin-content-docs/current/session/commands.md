---
id: session-commands
title: أوامر wdio session
description: جميع إجراءات وخيارات wdio session، من open إلى doctor وskill.
slug: /session-commands
---

<!-- Generated from packages/wdio-session/src/actions/specs.ts by `pnpm run docs:session-commands`. Do not edit by hand. -->

فيما يلي جميع إجراءات `wdio session`. تنطبق الخيارات العامة عليها كلها. ويطبع الأمر `npx wdio session <action> --help` النص نفسه. أما بقية قسم [جلسة WebdriverIO](/docs/session) فتتناول [الأهداف](/docs/session/targets) و[اللقطات](/docs/session/snapshots) و[`exec`](/docs/session/exec) و[التصدير](/docs/session/export) و[تصحيح الأخطاء](/docs/session/debug).

```sh
npx wdio session <action> [arguments] [flags]
```

## الخيارات العامة {#global-flags}

| الخيار | الوصف |
| --- | --- |
| `-s, --session` | اسم الجلسة (متغير البيئة WDIO_SESSION، والقيمة الافتراضية "default") |
| `--json` | طباعة كائن JSON واحد (متغير البيئة WDIO_SESSION_JSON=1) |
| `--timeout` | مهلة الطلب بالمللي ثانية (حدها الأقصى 60000 باستثناء wait) |
| `-q, --quiet` | عدم طباعة أي شيء عند النجاح سوى البيانات المطلوبة |
| `--color` | استخدم --no-color لتعطيل الألوان |

رموز الخروج: 0 نجاح، و1 فشل الإجراء أو فشل الكود الخاص بك، و2 خطأ في الاستخدام، و3 تبعية أو بيانات اعتماد مفقودة، و4 لا توجد جلسة بهذا الاسم.

## `open` {#open}

بدء جلسة: browser أو android أو ios أو macos أو windows أو electron أو tauri أو dioxus أو ملف إعدادات wdio.

يبدأ عملية خلفية (daemon) تُبقي الجلسة قائمة حتى تنفيذ `close`، أو حتى تبقى خاملة طوال المدة المحددة في --idle-timeout (الافتراضي 30m). تعمل المتصفحات في وضع headless ما لم تمرر --headed. يطبع الأمر اسم الجلسة والهدف ومجلد المخرجات (artifacts) الذي تُحفظ فيه اللقطات ولقطات الشاشة والتصديرات، كما يطبع اللقطة التفاعلية للصفحة إذا فُتح متصفح على عنوان URL.

جلسة واحدة لكل اسم. يفشل فتح جلسة باسم قيد التشغيل بالفعل؛ فإما أن تستخدمها أو تغلقها أو تمرر --replace. لا تمرر `-s <name>` إلا عندما تحتاج إلى جلستين في الوقت نفسه.

```sh
npx wdio session open <target> [url]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | chrome \| firefox \| edge \| safari \| android \| ios \| macos \| windows \| electron [app\|dir] \| tauri `<app>` \| dioxus `<app>` \| `<wdio.conf>` |
| `url` | لا | عنوان URL المراد فتحه (للمتصفحات)، أو مسار التطبيق أو مجلد المشروع (لتطبيقات سطح المكتب)، أو الـ capability (لملف الإعدادات) |

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--replace` | إغلاق الجلسة العاملة التي تحمل الاسم نفسه أولًا |
| `--launch-timeout <n>` | عدد المللي ثانية لانتظار جاهزية الجلسة |
| `--idle-timeout <value>` | الإيقاف بعد هذه المدة دون طلبات (مثل 30m، والقيمة 0 تعطّل ذلك) |
| `--capabilities <value>` | capabilities إضافية بصيغة JSON أو مسار لملف JSON |
| `--hostname <value>` | مضيف WebDriver البعيد |
| `--port <n>` | منفذ WebDriver البعيد |
| `--path <value>` | مسار WebDriver البعيد |
| `--protocol <value>` | بروتوكول WebDriver البعيد |
| `--log-level <value>` | مستوى سجل WebdriverIO المكتوب في daemon.log |
| `--bidi` | طلب WebDriver BiDi (استخدم --no-bidi لتعطيله) |
| `--headed` | إظهار نافذة المتصفح |
| `--headless` | التشغيل دون نافذة (الوضع الافتراضي للمتصفحات؛ ويتجاوز --headed) |
| `--snapshot` | طباعة اللقطة التفاعلية للصفحة المفتوحة (استخدم --no-snapshot لتخطيها) |
| `--selector-provider <value>` | وحدة (module) تصدّر موفّر محددات للقطات (قابل للتكرار) |
| `--viewport <value>` | منفذ العرض الأولي، مثل 1280x720 |
| `--browser-version <value>` | إصدار المتصفح |
| `--binary <value>` | الملف التنفيذي للمتصفح |
| `--arg <value>` | وسيط إضافي للمتصفح. القيمة التي تبدأ بـ `-` تحتاج إلى `=`، مثل `--arg=--disable-gpu` (قابل للتكرار) |
| `--profile <value>` | مجلد ملف تعريف دائم |
| `--attach <value>` | الاتصال بمتصفح Chrome/Edge قيد التشغيل (منفذ تصحيح الأخطاء أو عنوان URL) |
| `--app <value>` | ملف التطبيق أو عنوان URL للتطبيق السحابي |
| `--package <value>` | حزمة تطبيق Android |
| `--activity <value>` | نشاط (activity) تطبيق Android |
| `--bundle-id <value>` | معرّف الحزمة (bundle id) في iOS/macOS |
| `--browser <value>` | متصفح الويب على الجوال (chrome، safari) |
| `--device <value>` | اسم الجهاز |
| `--platform-version <value>` | إصدار المنصة |
| `--udid <value>` | معرّف UDID للجهاز |
| `--reset` | استخدم --no-reset للاحتفاظ بحالة التطبيق (appium:noReset) |
| `--full-reset` | appium:fullReset |
| `--orientation <portrait\|landscape>` | الاتجاه الأولي |
| `--appium-url <value>` | استخدام خادم Appium قيد التشغيل |
| `--app-arg <value>` | وسيط يُمرَّر إلى تطبيق سطح المكتب. القيمة التي تبدأ بـ `-` تحتاج إلى `=`، مثل `--app-arg=--no-sandbox` (قابل للتكرار) |
| `--chromedriver <value>` | Electron: الملف التنفيذي لـ Chromedriver |
| `--electron-version <value>` | Electron: تجاوز اكتشاف الإصدار |
| `--root-dir <value>` | Electron: جذر المشروع الذي يقرأ منه @wdio/electron-service ملف package.json وإعدادات Forge أو electron-builder (الافتراضي: مجلد العمل الحالي) |
| `--provider <browserstack\|saucelabs\|testingbot\|testmu>` | مزوّد الخدمة السحابية |
| `--os <value>` | السحابة: نظام تشغيل سطح المكتب |
| `--os-version <value>` | السحابة: إصدار نظام تشغيل سطح المكتب |
| `--region <value>` | السحابة: منطقة Sauce Labs |
| `--tunnel <value>` | السحابة: تشغيل نفق المزوّد (أو "external") |
| `--tunnel-name <value>` | السحابة: معرّف النفق |
| `--project <value>` | السحابة: تسمية المشروع |
| `--build <value>` | السحابة: تسمية البناء |
| `--name <value>` | السحابة: تسمية الجلسة |

**أمثلة**

```sh
# فتح Chrome في وضع headless على تطبيق محلي
npx wdio session open chrome http://localhost:3000

# فتح Firefox بنافذة مرئية
npx wdio session open firefox http://localhost:3000 --headed

# فتح تطبيق Android عبر Appium
npx wdio session open android --app ./app.apk

# فتح تطبيق iOS مثبّت
npx wdio session open ios --bundle-id com.example.shop

# فتح تطبيق Electron
npx wdio session open electron ./main.js

# فتح تطبيق Forge أو electron-builder المبني من هذا المشروع
npx wdio session open electron .

# فتح أول capability في ملف الإعدادات
npx wdio session open ./wdio.conf.ts 0

# فتح Chrome على شبكة سحابية
npx wdio session open chrome https://example.com --provider browserstack
```

انظر أيضًا: [`snapshot`](#snapshot)، [`close`](#close)، [`doctor`](#doctor).

## `close` {#close}

إنهاء الجلسة وإيقاف العملية الخلفية الخاصة بها.

في جلسة فُتحت بواسطة `wdio run --debug=agent`، يؤدي هذا الأمر إلى إفشال الاختبار المتوقف مؤقتًا؛ استخدم `resume` للسماح له بالمتابعة.

```sh
npx wdio session close
```

**الخيارات**

| الخيار | الوصف |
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

## `list` {#list}

عرض الجلسات قيد التشغيل.

يطبع سطرًا واحدًا لكل جلسة: الاسم والهدف وعنوان URL والعمر. ويزيل الحالة المتبقية من الجلسات التي توقفت.

```sh
npx wdio session list
```

**أمثلة**

```sh
# عرض جميع الجلسات قيد التشغيل
npx wdio session list
```

انظر أيضًا: [`info`](#info)، [`status`](#status).

## `info` {#info}

عرض تفاصيل الجلسة.

يطبع الهدف والمتصفح وإصداره ودعم BiDi ومجلد المخرجات، بالإضافة إلى عنوان URL الحالي والعنوان وحجم النافذة والإطار (للويب) أو السياق والنشاط (للجوال).

```sh
npx wdio session info
```

**أمثلة**

```sh
# عرض موقع الجلسة وما تشغّله
npx wdio session info
```

انظر أيضًا: [`list`](#list)، [`get`](#get).

## `restart` {#restart}

الإغلاق ثم إعادة الفتح بالهدف والخيارات نفسها.

يحتفظ بالسجل المسجَّل، لذا يظل `export` يشمل الخطوات التي سبقت إعادة التشغيل.

```sh
npx wdio session restart
```

**أمثلة**

```sh
# البدء من جديد بمتصفح جديد
npx wdio session restart
```

انظر أيضًا: [`open`](#open)، [`close`](#close).

## `status` {#status}

الخروج بالرمز 0 إذا كانت الجلسة قيد التشغيل، و4 إن لم تكن كذلك.

```sh
npx wdio session status
```

**أمثلة**

```sh
# فتح جلسة فقط عندما لا تكون هناك جلسة قيد التشغيل
npx wdio session status || npx wdio session open chrome http://localhost:3000
```

انظر أيضًا: [`list`](#list)، [`open`](#open).

## `exec` {#exec}

تشغيل كود WebdriverIO من stdin أو -e أو ملف.

يعمل كدالة async تتوفر فيها `browser` و`$` و`$$` و`expect` و`ref('e3')`. تبقى المتغيرات ذات المستوى الأعلى محفوظة بين الاستدعاءات. عند تشغيل `wdio session` دون إجراء، يُنفَّذ `exec` إذا مُرِّر كود عبر stdin.

استخدم `await` دائمًا مع الأوامر. يُرجع `$` عنصرًا واحدًا بالضبط ويطلق الخطأ StrictSelectorError عند تطابق أكثر من عنصر. فضّل إجراءً واحدًا (click، fill، …) إذا كان يؤدي المهمة؛ واستخدم `exec` للحلقات والشروط والتحققات (assertions).

مع args، تكون `args` مصفوفة من قيم JSON؛ ويتضمن الكود المسجَّل هذه القيم مضمّنة مباشرة.

```sh
npx wdio session exec [file]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `file` | لا | ملف السكربت (.js، .ts، .mjs) |

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `-e, --eval <value>` | الكود المراد تشغيله |
| `--history` | تسجيل الكود في السجل (استخدم --no-history لتخطي ذلك) |
| `--args <value>` | مصفوفة JSON يقرؤها الكود على أنها args، مثل --args '["a@b.c", 3]' |

**أمثلة**

```sh
# تشغيل سطر واحد
npx wdio session exec -e "await browser.getTitle()"

# التحقق من الصفحة (علامات الاقتباس المفردة تمنع الـ shell من تفسير $)
npx wdio session exec -e 'await expect($("h1")).toHaveText("Cart")'

# تمرير عدة خطوات عبر stdin
npx wdio session <<'JS'
await $('aria/Sign in').click()
await expect(browser).toHaveUrl(expect.stringContaining('/dashboard'))
JS

# تمرير القيم عبر args
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'

# تشغيل ملف سكربت
npx wdio session exec ./scripts/login.ts
```

انظر أيضًا: [`helpers`](#helpers)، [`history`](#history)، [`export`](#export).

## `helpers` {#helpers}

عرض الدوال المساعدة للمشروع من .wdio/helpers.

يصدّر كل ملف ضمن .wdio/helpers افتراضيًا دالةً تستقبل المتصفح وتسجّل أوامر مخصصة باستخدام addCommand. تُحمَّل الدوال المساعدة عند فتح الجلسة، وتصبح أوامر مخصصة في الاختبار المُصدَّر.

```sh
npx wdio session helpers
```

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--reload` | إعادة استيراد الدوال المساعدة |

**أمثلة**

```sh
# عرض الدوال المساعدة والأوامر التي تضيفها
npx wdio session helpers

# تحميل التعديلات على دالة مساعدة
npx wdio session helpers --reload
```

انظر أيضًا: [`exec`](#exec)، [`export`](#export).

## `snapshot` {#snapshot}

لقطة إمكانية الوصول مع refs. ينطبق على: الويب، وتطبيقات الجوال الأصلية، وتطبيقات سطح المكتب الأصلية.

يطبع شجرة إمكانية الوصول، عقدة واحدة في كل سطر، مثل `button "Add to cart" [ref=e3]`. مرّر الـ ref إلى click وfill وget وبقية الإجراءات. تبقى الـ refs صالحة طالما بقي العنصر موجودًا؛ ويفشل الإجراء على عنصر محذوف بالخطأ REF_STALE.

تُكتب كل لقطة في مجلد المخرجات. المخرجات الأطول من --max-chars تُطبع على أجزاء: الجزء الأول، ثم `--offset <line>` للجزء التالي. ويبحث `find` فيها كلها.

تنسيق النص وبنية --json تجريبيان وقد يتغيران في إصدار فرعي. أما صيغة الـ ref والإجراءات التي تقبل ref فتبقى مستقرة.

يطبع `--diff` فرقًا موحّدًا (unified diff) مقارنةً باللقطة السابقة، أي خط الأساس الذي يستخدمه `diff`، بدلًا من الشجرة كاملة. ويتطلب قيم --scope و-i و--all و--urls نفسها المستخدمة في تلك اللقطة، وإلا طُبعت الشجرة كاملة. تُعد قيمة --offset الأكبر من 1 و--viewport على الويب أخطاءَ استخدام. يُقطع الفرق الأطول من --max-chars عند نهاية سطر مع ذكر ملف اللقطة. وفي حال عدم وجود لقطة سابقة تُطبع الشجرة كاملة. ويظل الملف يحتوي على اللقطة كاملة.

```sh
npx wdio session snapshot
```

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--depth <n>` | أقصى عمق |
| `--scope <value>` | التقاط ما يقع أسفل هذا الـ ref أو المحدد فقط |
| `-i, --interactive` | العناصر التفاعلية فقط |
| `--all` | تضمين العناصر المخفية |
| `--boxes` | إلحاق المربعات المحيطة (bounding boxes) |
| `--viewport` | ما يظهر في منفذ العرض فقط (الويب: لا يحدّث خط الأساس للفرق) |
| `--selectors` | إنهاء كل سطر ref بأفضل محدد له |
| `--diff` | طباعة ما تغيّر فقط منذ اللقطة السابقة، كفرق موحّد |
| `--compact` | حذف العقد غير المسماة التي لا تحتوي على محتوى |
| `-u, --urls` | تضمين قيم href للروابط |
| `--file-only` | كتابة الملف فقط |
| `--max-chars <n>` | طباعة هذا العدد من الأحرف كحد أقصى في كل مرة (الافتراضي 8000) |
| `--offset <n>` | الطباعة ابتداءً من هذا السطر، للجزء التالي من لقطة طويلة |

**أمثلة**

```sh
# العناصر التفاعلية فقط، وهي النظرة الأولى المعتادة
npx wdio session snapshot -i

# الصفحة كاملة مع وجهات الروابط
npx wdio session snapshot --compact --urls

# جزء فقط من الصفحة
npx wdio session snapshot --scope "#checkout" --depth 4

# ما يظهر على الشاشة الآن
npx wdio session snapshot --viewport -i

# كل ref مع محدد يمكن وضعه في اختبار
npx wdio session snapshot --selectors -i

# نفّذ إجراءً ثم انظر مجددًا
npx wdio session click e3 && npx wdio session snapshot -i

# نفّذ إجراءً ثم اعرض ما تغيّر فقط
npx wdio session click e3 && npx wdio session snapshot -i --diff
```

انظر أيضًا: [`find`](#find)، [`diff`](#diff)، [`screenshot`](#screenshot).

## `read` {#read}

قراءة نص الصفحة بصيغة Markdown. ينطبق على: الويب.

العناوين والفقرات وعناصر القوائم وصفوف الجداول والروابط مع عناوين URL الخاصة بها، من المحتوى الرئيسي إذا كانت الصفحة تحدده (main، article)، وإلا فمن الصفحة كاملة؛ وتُستبعد عناصر التنقل والتذييلات والنصوص المخفية. يُقطع النص عند --max-chars (الافتراضي 6000)؛ ويوضح موضع القطع قيمة --offset التي تقرأ الجزء التالي. مع --scope، يُمرَّر القسم إلى مجال العرض. استخدمه للإجابة عن سؤال "ماذا تقول الصفحة"؛ واستخدم snapshot أو find للحصول على refs لتنفيذ الإجراءات عليها.

```sh
npx wdio session read
```

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--scope <value>` | القراءة أسفل هذا الـ ref أو المحدد فقط |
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

## `find` {#find}

البحث عن نص في لقطة جديدة. ينطبق على: الويب، وتطبيقات الجوال الأصلية، وتطبيقات سطح المكتب الأصلية.

يلتقط لقطة جديدة ويطبع كل تطابق مع العقدة المحيطة به (مثل عنصر القائمة بأكمله، بحيث تُضمَّن القيمة المجاورة للتطابق)، مع أرقام الأسطر والـ refs، ويمرّر أول تطابق إلى مجال العرض. تتجاهل المطابقة حالة الأحرف، ثم المسافات ("SO2" يجد "SO 2")، ثم تبحث عن جميع الكلمات وعن الكلمات المشابهة لها. النص الموجود فقط في أجزاء مخفية من الصفحة (القوائم المغلقة، وعلامات التبويب، و"Show more") يُدرج على هذا الأساس. وهو أقل تكلفة من قراءة لقطة كاملة لصفحة كبيرة. تطبع الخيارات -A/-B/-C سياقًا من الأسطر العادية بدلًا من ذلك، مثل grep.

```sh
npx wdio session find <text>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `text` | نعم | النص المراد البحث عنه |

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--regex` | معاملة النص كتعبير نمطي |
| `--scope <value>` | البحث أسفل هذا الـ ref أو المحدد فقط |
| `-C, --context <n>` | أسطر السياق قبل التطابق وبعده بدلًا من العقدة المحيطة |
| `-A, --after-context <n>` | أسطر السياق بعد كل تطابق |
| `-B, --before-context <n>` | أسطر السياق قبل كل تطابق |
| `--offset <n>` | تخطي هذا العدد من التطابقات، لعرض التطابقات التالية عند قطع المخرجات |

**أمثلة**

```sh
# إيجاد الـ ref الخاص بزر
npx wdio session find "Add to cart"

# عرض جميع الروابط
npx wdio session find "^\s*link" --regex --context 0
```

انظر أيضًا: [`snapshot`](#snapshot)، [`wait`](#wait).

## `diff` {#diff}

مقارنة لقطة جديدة باللقطة السابقة. ينطبق على: الويب، وتطبيقات الجوال الأصلية، وتطبيقات سطح المكتب الأصلية.

يطبع فرقًا موحّدًا بما تغيّر منذ آخر لقطة، أو "No changes". يخزّن الاستدعاء الأول خط أساس. استخدمه بعد إجراء ما لمعرفة ما فعله الإجراء دون قراءة الصفحة كاملة مجددًا. على الويب، يكون خط الأساس هو آخر لقطة أُخذت دون `--viewport`.

```sh
npx wdio session diff
```

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--baseline <value>` | ملف اللقطة المراد المقارنة به |
| `--scope <value>` | التقاط ما يقع ضمن هذا الـ ref أو المحدد فقط، مثل `snapshot --scope` |
| `--interactive` | العناصر التفاعلية فقط، مثل `snapshot -i` |

**أمثلة**

```sh
# معرفة ما غيّرته نقرة
npx wdio session click e7 && npx wdio session diff

# المقارنة بلقطة محفوظة
npx wdio session diff --baseline before.yml
```

انظر أيضًا: [`snapshot`](#snapshot)، [`find`](#find).

## `screenshot` {#screenshot}

حفظ صورة PNG لمنفذ العرض أو لعنصر أو للصفحة كاملة. ينطبق على: الويب، وتطبيقات الجوال الأصلية، وتطبيقات سطح المكتب الأصلية.

يطبع مسار الملف وحجم الصورة. التقط لقطة شاشة عندما يتعلق السؤال بالتخطيط أو المظهر؛ واقرأ النص والحالة باستخدام `snapshot` و`get`.

```sh
npx wdio session screenshot [target]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | لا | الـ ref أو المحدد الخاص بالعنصر المراد التقاطه |

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--full` | الصفحة كاملة (الويب) |
| `--path <value>` | ملف المخرجات |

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

## `pdf` {#pdf}

حفظ الصفحة الحالية كملف PDF. ينطبق على: الويب.

يستدعي `browser.savePDF`. تطبع جلسة BiDi باستخدام `browsingContext.print`، في الوضع المرئي أو headless، في Chrome وEdge وFirefox. أما جلسة Classic فتستخدم `printPage`، الذي لا تدعمه إصدارات Chrome القديمة إلا في وضع headless.

```sh
npx wdio session pdf [file]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `file` | لا | ملف المخرجات (يجب أن ينتهي بـ .pdf) |

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--path <value>` | ملف المخرجات (يجب أن ينتهي بـ .pdf) |

**أمثلة**

```sh
# كتابة report.pdf في المجلد الحالي
npx wdio session pdf report.pdf
```

انظر أيضًا: [`screenshot`](#screenshot).

## `source` {#source}

حفظ HTML الصفحة أو XML التطبيق. ينطبق على: الويب، وتطبيقات الجوال الأصلية، وتطبيقات سطح المكتب الأصلية.

يكتب الملف ويطبع مساره وحجمه. استخدمه عندما تُخفي اللقطة ما تحتاجه، مثل السمات اللازمة لمحدد.

```sh
npx wdio session source
```

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--path <value>` | ملف المخرجات |

**أمثلة**

```sh
# حفظ HTML في المجلد الحالي
npx wdio session source --path page.html
```

انظر أيضًا: [`snapshot`](#snapshot)، [`get`](#get).

## `get` {#get}

قراءة النص أو html أو القيمة أو سمة أو العنوان أو عنوان URL أو العدد أو المربع المحيط. ينطبق على: الويب.

يطبع القيمة، ثم كود WebdriverIO الذي نفّذه (`→ …`). مرّر -q لطباعة القيمة فقط، مثلًا لالتقاطها في متغير shell. اقرأ القيمة قبل أن تكتب تحققًا لها.

```sh
npx wdio session get <sub> [target] [name]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | نعم | text \| html \| value \| attr \| title \| url \| count \| box |
| `target` | لا | الـ ref أو المحدد (لا يُستخدم مع title وurl) |
| `name` | لا | اسم السمة (مع attr فقط) |

**أمثلة**

```sh
# نص ref معين
npx wdio session get text e1

# عنوان URL الحالي
npx wdio session get url

# القيمة فقط، لمتغير shell
url=$(npx wdio session get url -q)

# قيمة href لرابط
npx wdio session get attr e3 href

# عدد العناصر المتطابقة
npx wdio session get count "aria/Remove"
```

انظر أيضًا: [`is`](#is)، [`wait`](#wait)، [`exec`](#exec).

## `is` {#is}

التحقق مما إذا كان العنصر مرئيًا أو مفعّلًا أو محددًا. ينطبق على: الويب.

يطبع true أو false، ثم كود WebdriverIO الذي نفّذه؛ مرّر -q لطباعة القيمة فقط. رمز الخروج هو 0 في الحالتين.

```sh
npx wdio session is <sub> <target>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | نعم | visible \| enabled \| checked |
| `target` | نعم | الـ ref أو المحدد |

**أمثلة**

```sh
# طباعة true أو false
npx wdio session is visible e1

# التحقق من زر عبر تسميته
npx wdio session is enabled "aria/Place order"
```

انظر أيضًا: [`get`](#get)، [`wait`](#wait).

## `logs` {#logs}

طباعة سجلات وحدة التحكم وأخطاء الصفحة والشبكة والجهاز منذ آخر استدعاء. ينطبق على: الويب، وتطبيقات الجوال الأصلية.

يُقدّم كل استدعاء مؤشر القراءة، بحيث لا يعرض الاستدعاء التالي سوى الإدخالات الجديدة. شغّله بعد إجراء ما لرؤية الأخطاء التي تسبب بها ذلك الإجراء.

```sh
npx wdio session logs
```

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--errors` | الأخطاء فقط |
| `--network` | إدخالات الشبكة فقط |
| `--since <value>` | الإدخالات الأحدث من هذه المدة فقط (مثل 30s) |
| `--peek` | عدم تقديم مؤشر القراءة |
| `--source <browser\|driver\|logcat\|syslog\|main>` | مصدر السجل |

**أمثلة**

```sh
# الأخطاء الناتجة عن نقرة
npx wdio session click e4 && npx wdio session logs --errors

# الإدخالات الأخيرة، مع الاحتفاظ بها للاستدعاء التالي
npx wdio session logs --since 30s --peek
```

انظر أيضًا: [`requests`](#requests).

## `navigate` {#navigate}

فتح عنوان URL. ينطبق على: الويب.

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
# الانتقال إلى صفحة وإلقاء نظرة عليها
npx wdio session navigate /cart && npx wdio session snapshot -i

# فتح موقع آخر
npx wdio session navigate example.com
```

انظر أيضًا: [`back`](#back)، [`reload`](#reload)، [`wait`](#wait).

## `back` {#back}

الرجوع للخلف. ينطبق على: الويب.

```sh
npx wdio session back
```

**أمثلة**

```sh
# الرجوع صفحة واحدة
npx wdio session back
```

انظر أيضًا: [`forward`](#forward)، [`navigate`](#navigate).

## `forward` {#forward}

التقدم للأمام. ينطبق على: الويب.

```sh
npx wdio session forward
```

**أمثلة**

```sh
# التقدم صفحة واحدة
npx wdio session forward
```

انظر أيضًا: [`back`](#back)، [`navigate`](#navigate).

## `reload` {#reload}

إعادة تحميل الصفحة. ينطبق على: الويب.

```sh
npx wdio session reload
```

**أمثلة**

```sh
# إعادة التحميل والانتظار حتى تهدأ الشبكة
npx wdio session reload && npx wdio session wait --load networkidle
```

انظر أيضًا: [`navigate`](#navigate)، [`wait`](#wait).

## `wait` {#wait}

انتظار عنصر أو نص أو عنوان URL أو حالة تحميل أو شرط أو بضع مللي ثوانٍ. ينطبق على: الويب.

مرّر واحدًا فقط مما يلي: ref أو محدد، أو --text، أو --url، أو --load، أو --fn، أو عدد مللي ثوانٍ. يفشل برمز الخروج 1 بعد انقضاء --limit.

فضّل الشرط على التوقف المؤقت، سواء هنا أو بدلًا من `sleep` في سلسلة أوامر. يُرفض أي توقف مؤقت أطول من 30 ثانية.

```sh
npx wdio session wait [target]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | لا | الـ ref أو المحدد أو عدد المللي ثوانٍ |

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--text <value>` | الانتظار حتى تحتوي الصفحة على هذا النص |
| `--url <value>` | الانتظار حتى يتطابق عنوان URL (سلسلة فرعية، أو أنماط glob باستخدام * و**) |
| `--load <value>` | domcontentloaded أو load أو networkidle |
| `--fn <value>` | الانتظار حتى يصبح تعبير JavaScript هذا صحيحًا |
| `--state <value>` | مع هدف: visible (الافتراضي) أو hidden أو enabled أو disabled |
| `--limit <n>` | عدد المللي ثوانٍ للانتظار (الافتراضي 10000) |

**أمثلة**

```sh
# الانتظار حتى يصبح ref مرئيًا
npx wdio session wait e1

# الانتظار حتى يختفي مؤشر التحميل
npx wdio session wait "aria/Loading" --state hidden

# نفّذ إجراءً، وانتظر النتيجة، ثم انظر مجددًا
npx wdio session click e3 && npx wdio session wait --text "Cart (1)" && npx wdio session snapshot -i

# انتظار عنوان URL
npx wdio session wait --url "**/dashboard"

# الانتظار حتى لا يبقى أي طلب قيد التنفيذ
npx wdio session wait --load networkidle

# التوقف 500 مللي ثانية
npx wdio session wait 500
```

انظر أيضًا: [`find`](#find)، [`is`](#is)، [`get`](#get).

## `click` {#click}

النقر على عنصر. ينطبق على: الويب، وتطبيقات الجوال الأصلية، وتطبيقات سطح المكتب الأصلية.

يطبع ما تم النقر عليه، وعنوان URL الجديد إذا أدت النقرة إلى الانتقال. التقط لقطة جديدة قبل استخدام الـ refs في الصفحة التالية. يفشل النقر فورًا على عنصر مخفي أو مغطى مع ذكر ما يعترضه. تنقر `x,y` على نقطة في منفذ العرض (بالبكسل من الزاوية العلوية اليسرى، كما في لقطة الشاشة) لما ليس له ref، مثل canvas أو خريطة.

```sh
npx wdio session click <target>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | ref (e12)، أو محدد WebdriverIO، أو إحداثيات x,y في منفذ العرض |

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--double` | نقر مزدوج |
| `--right` | نقر بالزر الأيمن |
| `--new-tab` | فتح الرابط في علامة تبويب جديدة والانتقال إليها |

**أمثلة**

```sh
# النقر على ref من أحدث لقطة
npx wdio session click e3

# النقر عبر الاسم الميسّر (accessible name)
npx wdio session click "aria/Add to cart"

# انقر، وانتظر، ثم انظر مجددًا
npx wdio session click e3 && npx wdio session wait --load networkidle && npx wdio session snapshot -i

# فتح رابط في علامة تبويب جديدة
npx wdio session click e8 --new-tab

# النقر على نقطة في منفذ العرض، مثلًا على خريطة
npx wdio session click 320,480
```

انظر أيضًا: [`tap`](#tap)، [`fill`](#fill)، [`wait`](#wait)، [`snapshot`](#snapshot).

## `tap` {#tap}

لمس عنصر (الجوال). ينطبق على: تطبيقات الجوال الأصلية.

```sh
npx wdio session tap <target>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | ref (e12) أو محدد WebdriverIO |

**أمثلة**

```sh
# لمس ref من أحدث لقطة
npx wdio session tap e2
```

انظر أيضًا: [`click`](#click)، [`long-press`](#long-press)، [`swipe`](#swipe).

## `fill` {#fill}

استبدال قيمة حقل إدخال. ينطبق على: الويب، وتطبيقات الجوال الأصلية، وتطبيقات سطح المكتب الأصلية.

يمسح الحقل أولًا. للكتابة في العنصر الذي عليه التركيز، استخدم `type`؛ ولإرسال مفاتيح مثل Enter، استخدم `press`.

```sh
npx wdio session fill <target> <text..>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | ref (e12) أو محدد WebdriverIO |
| `text` | نعم | النص (تُضم الكلمات التي تلي الهدف مع مسافات بينها) |

**أمثلة**

```sh
# ملء حقل
npx wdio session fill e2 ada@example.com

# ملء نموذج وإرساله
npx wdio session fill e2 ada@example.com && npx wdio session fill e4 secret && npx wdio session press Enter
```

انظر أيضًا: [`type`](#type)، [`press`](#press)، [`select`](#select)، [`check`](#check).

## `type` {#type}

الكتابة في عنصر أو في العنصر الذي عليه التركيز. ينطبق على: الويب، وتطبيقات الجوال الأصلية، وتطبيقات سطح المكتب الأصلية.

يرسل النص كضغطات مفاتيح دون مسح أي شيء: `type e2 Ada` يكتب في e2، و`type Ada` يكتب في العنصر الذي عليه التركيز. لاستبدال قيمة، استخدم `fill`.

```sh
npx wdio session type <text..>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `text` | نعم | النص (تُضم الكلمات مع مسافات بينها). ابدأ بـ ref، مثل `type e2 Ada`، للكتابة في ذلك العنصر بدلًا من العنصر الذي عليه التركيز |

**أمثلة**

```sh
# الكتابة في حقل
npx wdio session type e5 hello

# الكتابة في العنصر الذي عليه التركيز
npx wdio session focus e5 && npx wdio session type "hello"
```

انظر أيضًا: [`fill`](#fill)، [`press`](#press)، [`focus`](#focus).

## `press` {#press}

الضغط على مفاتيح، مثل Enter وControl+a. ينطبق على: الويب، وتطبيقات سطح المكتب الأصلية.

اجمع المفاتيح باستخدام +. الأسماء لا تتأثر بحالة الأحرف؛ وتُقبل ctrl وcmd وesc وup وdown وleft وright كصيغ مختصرة.

```sh
npx wdio session press <keys>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `keys` | نعم | تركيبة المفاتيح |

**الخيارات**

| الخيار | الوصف |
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

# إرجاع التركيز للخلف
npx wdio session press Shift+Tab
```

انظر أيضًا: [`type`](#type)، [`fill`](#fill).

## `select` {#select}

اختيار خيار من `<select>`. ينطبق على: الويب.

```sh
npx wdio session select <target> <value>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | ref (e12) أو محدد WebdriverIO |
| `value` | نعم | نص الخيار أو قيمته أو فهرسه |

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--by <text\|value\|index>` | طريقة مطابقة الخيار (الافتراضي text) |

**أمثلة**

```sh
# الاختيار حسب النص المرئي
npx wdio session select e6 Germany

# الاختيار حسب القيمة
npx wdio session select e6 de --by value
```

انظر أيضًا: [`fill`](#fill)، [`check`](#check).

## `upload` {#upload}

تعيين ملف لحقل إدخال ملفات. ينطبق على: الويب.

المسار نسبي إلى مجلد العمل الخاص بك. استهدف `<input type="file">` نفسه، لا الزر الذي يفتح أداة الاختيار.

```sh
npx wdio session upload <target> <file>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | ref (e12) أو محدد WebdriverIO |
| `file` | نعم | الملف المراد رفعه |

**أمثلة**

```sh
# إرفاق ملف
npx wdio session upload e9 ./fixtures/avatar.png
```

انظر أيضًا: [`fill`](#fill).

## `hover` {#hover}

تحريك المؤشر فوق عنصر. ينطبق على: الويب، وتطبيقات سطح المكتب الأصلية.

```sh
npx wdio session hover <target>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | ref (e12) أو محدد WebdriverIO |

**أمثلة**

```sh
# فتح قائمة تظهر عند التمرير وإلقاء نظرة عليها
npx wdio session hover e4 && npx wdio session snapshot -i
```

انظر أيضًا: [`click`](#click).

## `focus` {#focus}

وضع التركيز على عنصر. ينطبق على: الويب.

```sh
npx wdio session focus <target>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | ref (e12) أو محدد WebdriverIO |

**أمثلة**

```sh
# وضع التركيز على حقل قبل `type`
npx wdio session focus e5
```

انظر أيضًا: [`type`](#type)، [`press`](#press).

## `check` {#check}

تحديد مربع اختيار أو زر راديو. ينطبق على: الويب.

لا يفعل شيئًا إذا كان محددًا بالفعل، ويفشل إذا لم يصبح محددًا في النهاية.

```sh
npx wdio session check <target>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | ref (e12) أو محدد WebdriverIO |

**أمثلة**

```sh
# قبول الشروط
npx wdio session check e7
```

انظر أيضًا: [`uncheck`](#uncheck)، [`is`](#is).

## `uncheck` {#uncheck}

إلغاء تحديد مربع اختيار. ينطبق على: الويب.

لا يفعل شيئًا إذا كان غير محدد بالفعل. لا يمكن إلغاء تحديد زر راديو محدد.

```sh
npx wdio session uncheck <target>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | ref (e12) أو محدد WebdriverIO |

**أمثلة**

```sh
# إلغاء الاشتراك في النشرة البريدية
npx wdio session uncheck e7
```

انظر أيضًا: [`check`](#check)، [`is`](#is).

## `drag` {#drag}

سحب عنصر وإفلاته على عنصر آخر. ينطبق على: الويب، وتطبيقات الجوال الأصلية، وتطبيقات سطح المكتب الأصلية.

```sh
npx wdio session drag <from> <to>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `from` | نعم | الـ ref أو المحدد المراد سحبه |
| `to` | نعم | الـ ref أو المحدد المراد الإفلات عليه |

**أمثلة**

```sh
# نقل بطاقة إلى عمود آخر
npx wdio session drag e3 e9
```

انظر أيضًا: [`scroll`](#scroll).

## `scroll` {#scroll}

تمرير عنصر إلى مجال العرض أو تمرير الصفحة. ينطبق على: الويب.

دون هدف، يمرّر للأسفل 600px. يظهر المحتوى ذو التحميل الكسول (lazy-loaded) في اللقطة التالية.

```sh
npx wdio session scroll [target]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | لا | ref أو محدد أو up أو down أو top أو bottom |

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--px <n>` | عدد البكسلات لـ up/down (الافتراضي 600) |

**أمثلة**

```sh
# إظهار عنصر في مجال العرض
npx wdio session scroll e40

# تحميل المزيد من النتائج وإلقاء نظرة عليها
npx wdio session scroll bottom && npx wdio session snapshot -i

# التمرير بمقدار شاشتين
npx wdio session scroll down --px 1200
```

انظر أيضًا: [`swipe`](#swipe)، [`snapshot`](#snapshot).

## `swipe` {#swipe}

السحب على الشاشة (الجوال). ينطبق على: تطبيقات الجوال الأصلية.

```sh
npx wdio session swipe <direction>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `direction` | نعم | up \| down \| left \| right |

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--percent <n>` | طول السحب من 0 إلى 1 |

**أمثلة**

```sh
# تمرير قائمة وإلقاء نظرة عليها
npx wdio session swipe up && npx wdio session snapshot
```

انظر أيضًا: [`scroll`](#scroll)، [`tap`](#tap).

## `long-press` {#long-press}

ضغط مطوّل على عنصر (الجوال). ينطبق على: تطبيقات الجوال الأصلية.

```sh
npx wdio session long-press <target>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | ref (e12) أو محدد WebdriverIO |

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--duration <n>` | المدة بالمللي ثانية |

**أمثلة**

```sh
# فتح قائمة سياقية
npx wdio session long-press e4 --duration 1500
```

انظر أيضًا: [`tap`](#tap).

## `tabs` {#tabs}

عرض علامات التبويب أو فتحها أو التبديل بينها أو إغلاقها. ينطبق على: الويب.

دون أمر فرعي، يعرض علامات التبويب مع فهارسها، مع تمييز علامة التبويب الحالية. يفتح `new` علامة تبويب وينتقل إليها. يقبل `switch` و`close` فهرسًا أو معرّفًا (handle).

```sh
npx wdio session tabs [sub] [arg]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | لا | switch \| new \| close |
| `arg` | لا | الفهرس أو المعرّف أو عنوان URL |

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

## `windows` {#windows}

عرض النوافذ أو التبديل بينها. ينطبق على: الويب، وتطبيقات سطح المكتب الأصلية.

```sh
npx wdio session windows [sub] [arg]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | لا | switch |
| `arg` | لا | الفهرس أو المعرّف |

**أمثلة**

```sh
# عرض النوافذ
npx wdio session windows

# التبديل إلى النافذة الثانية
npx wdio session windows switch 1
```

انظر أيضًا: [`tabs`](#tabs).

## `frame` {#frame}

الانتقال إلى داخل iframe، أو إلى الإطار الأب، أو إلى المستوى الأعلى. ينطبق على: الويب.

تعرض لقطة الصفحة بالفعل محتوى إطارات iframe الخاصة بها، مع refs تستخدمها الإجراءات مباشرة، لذا لا حاجة إلى `frame` إلا للعمل داخل إطار واحد لفترة، أو لرؤية إطار اختصرته اللقطة. تنطبق اللقطات والإجراءات على الإطار الحالي إلى أن تعود. يعيد `navigate` إلى المستند الأعلى.

```sh
npx wdio session frame <target>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `target` | نعم | ref أو محدد أو parent أو top |

**أمثلة**

```sh
# الدخول إلى iframe وإلقاء نظرة بداخله
npx wdio session frame e12 && npx wdio session snapshot -i

# العودة إلى الصفحة
npx wdio session frame top
```

انظر أيضًا: [`tabs`](#tabs)، [`snapshot`](#snapshot).

## `contexts` {#contexts}

عرض سياقات native/webview أو التبديل بينها. ينطبق على: تطبيقات الجوال الأصلية.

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

## `dialog` {#dialog}

قبول مربع حوار مفتوح أو رفضه أو الإبلاغ عنه. ينطبق على: الويب، وتطبيقات الجوال الأصلية.

يمنع مربع alert أو confirm أو prompt المفتوح الإجراءات الأخرى، والتي تفشل مع تلميح بتشغيل هذا الأمر.

```sh
npx wdio session dialog <sub>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | نعم | accept \| dismiss \| status |

**الخيارات**

| الخيار | الوصف |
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

## `app` {#app}

تشغيل تطبيق أو إنهاؤه أو تثبيته أو الاستعلام عن حالته. ينطبق على: تطبيقات الجوال الأصلية، وتطبيقات سطح المكتب الأصلية.

```sh
npx wdio session app <sub> <id>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | نعم | launch \| terminate \| install \| state |
| `id` | نعم | معرّف التطبيق أو bundle id أو الملف |

**أمثلة**

```sh
# إعادة تشغيل التطبيق
npx wdio session app terminate com.example.shop && npx wdio session app launch com.example.shop

# هل التطبيق قيد التشغيل؟
npx wdio session app state com.example.shop
```

انظر أيضًا: [`deeplink`](#deeplink)، [`background`](#background).

## `deeplink` {#deeplink}

فتح رابط عميق (deep link). ينطبق على: تطبيقات الجوال الأصلية.

```sh
npx wdio session deeplink <url>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `url` | نعم | عنوان URL |

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--package <value>` | حزمة Android أو bundle id في iOS |

**أمثلة**

```sh
# فتح شاشة منتج
npx wdio session deeplink shop://product/42 --package com.example.shop
```

انظر أيضًا: [`app`](#app).

## `rotate` {#rotate}

تدوير الجهاز. ينطبق على: تطبيقات الجوال الأصلية.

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

## `keyboard` {#keyboard}

إخفاء لوحة المفاتيح على الشاشة. ينطبق على: تطبيقات الجوال الأصلية.

```sh
npx wdio session keyboard <sub>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | نعم | hide |

**أمثلة**

```sh
# كشف العناصر الموجودة أسفل لوحة المفاتيح
npx wdio session keyboard hide
```

## `background` {#background}

إرسال التطبيق إلى الخلفية. ينطبق على: تطبيقات الجوال الأصلية.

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

## `lock` {#lock}

قفل الجهاز. ينطبق على: تطبيقات الجوال الأصلية.

```sh
npx wdio session lock
```

**أمثلة**

```sh
# قفل الشاشة
npx wdio session lock
```

انظر أيضًا: [`unlock`](#unlock).

## `unlock` {#unlock}

فتح قفل الجهاز. ينطبق على: تطبيقات الجوال الأصلية.

```sh
npx wdio session unlock
```

**أمثلة**

```sh
# فتح قفل الشاشة
npx wdio session unlock
```

انظر أيضًا: [`lock`](#lock).

## `geolocation` {#geolocation}

تعيين الموقع الجغرافي. ينطبق على: الويب، وتطبيقات الجوال الأصلية.

```sh
npx wdio session geolocation <lat> <lon>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `lat` | نعم | خط العرض |
| `lon` | نعم | خط الطول |

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--accuracy <n>` | الدقة بالأمتار |

**أمثلة**

```sh
# التظاهر بالوجود في برلين
npx wdio session geolocation 52.52 13.405
```

انظر أيضًا: [`emulate`](#emulate).

## `emulate` {#emulate}

محاكاة جهاز أو منفذ عرض أو شبكة أو معالج أو ساعة أو نطاق محاكاة BiDi. ينطبق على: الويب.

تبقى المحاكاة قائمة حتى تنفيذ `emulate reset` أو انتهاء الجلسة؛ وتعيين النوع نفسه مرة أخرى يستبدلها. يعرض `emulate device` دون قيمة أسماء الأجهزة. تتطلب إعدادات الشبكة المسبقة وتقييد المعالج متصفحًا مبنيًا على Chromium.

```sh
npx wdio session emulate <sub> [value]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | نعم | device \| viewport \| network \| cpu \| clock \| color-scheme \| user-agent \| media \| locale \| timezone \| touch \| orientation \| screen \| viewport-meta \| text-layout \| scripting \| scrollbar \| forced-colors \| reset |
| `value` | لا | قيمة المحاكاة |

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--dpr <n>` | نسبة بكسلات الجهاز (viewport) |
| `--tick <n>` | تقديم الساعة المحاكاة بعدد المللي ثوانٍ (clock) |

**أمثلة**

```sh
# محاكاة هاتف
npx wdio session emulate device "iPhone 15"

# تعيين منفذ العرض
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

## `requests` {#requests}

عرض طلبات الشبكة الملتقطة (BiDi). ينطبق على: الويب.

```sh
npx wdio session requests
```

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--filter <value>` | سلسلة فرعية أو نمط glob |
| `--failed` | الطلبات الفاشلة فقط |
| `--since <value>` | الطلبات الأحدث من هذه المدة فقط |
| `--limit <n>` | الحد الأقصى لعدد الأسطر (الافتراضي 50) |

**أمثلة**

```sh
# استدعاءات API فقط
npx wdio session requests --filter "**/api/**"

# الطلبات التي أفسدتها نقرة
npx wdio session click e3 && npx wdio session requests --failed --since 10s
```

انظر أيضًا: [`mock`](#mock)، [`logs`](#logs).

## `mock` {#mock}

محاكاة الاستجابات لنمط عنوان URL (BiDi). ينطبق على: الويب.

يطبع معرّف المحاكاة (m1، m2، …). تؤدي محاكاة النمط نفسه مرة أخرى إلى استبدال المحاكاة السابقة.

```sh
npx wdio session mock <pattern>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `pattern` | نعم | نمط عنوان URL |

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--status <n>` | رمز الحالة |
| `--body <value>` | المحتوى بصيغة JSON/نص أو مسار ملف |
| `--header <value>` | ترويسة k:v (قابل للتكرار) |
| `--abort` | إلغاء الطلبات المطابقة |
| `--method <value>` | هذه الطريقة (method) فقط |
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

## `unmock` {#unmock}

إزالة عمليات المحاكاة. ينطبق على: الويب.

```sh
npx wdio session unmock [pattern]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `pattern` | لا | النمط أو معرّف المحاكاة |

**الخيارات**

| الخيار | الوصف |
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

## `cookies` {#cookies}

جلب ملفات تعريف الارتباط (cookies) أو تعيينها أو مسحها. ينطبق على: الويب.

دون أمر فرعي، يطبع كل ملفات تعريف الارتباط بصيغة name=value. يحذف `clear` دون اسم جميع ملفات تعريف الارتباط.

```sh
npx wdio session cookies [sub] [name] [value]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | لا | get \| set \| clear |
| `name` | لا | اسم ملف تعريف الارتباط |
| `value` | لا | قيمة ملف تعريف الارتباط |

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--domain <value>` | نطاق ملف تعريف الارتباط (set) |
| `--path <value>` | مسار ملف تعريف الارتباط (set) |
| `--http-only` | ملف تعريف ارتباط HttpOnly (set) |
| `--secure` | ملف تعريف ارتباط آمن (set) |
| `--same-site <value>` | lax أو strict أو none أو default (set) |
| `--expiry <n>` | تاريخ الانتهاء كطابع زمني Unix بالثواني (set) |

**أمثلة**

```sh
# عرض ملفات تعريف الارتباط
npx wdio session cookies

# قيمة ملف تعريف ارتباط واحد
npx wdio session cookies get session

# تعيين ملف تعريف ارتباط ثم إعادة التحميل
npx wdio session cookies set session abc && npx wdio session reload

# حذف جميع ملفات تعريف الارتباط
npx wdio session cookies clear
```

انظر أيضًا: [`storage`](#storage)، [`state`](#state).

## `storage` {#storage}

جلب localStorage (أو sessionStorage) أو تعيينها أو مسحها. ينطبق على: الويب.

دون أمر فرعي، يطبع جميع الإدخالات. يُفرغ `clear` دون مفتاح المخزن بالكامل.

```sh
npx wdio session storage [sub] [key] [value]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | لا | get \| set \| clear |
| `key` | لا | المفتاح |
| `value` | لا | القيمة |

**الخيارات**

| الخيار | الوصف |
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

## `state` {#state}

حفظ ملفات تعريف الارتباط والتخزين أو تحميلها. ينطبق على: الويب.

يكتب `save` ملفات تعريف الارتباط وlocalStorage وsessionStorage الخاصة بالأصل (origin) الحالي في ملف JSON. ويفتح `load` ذلك الأصل ويستعيدها، مثلًا لتخطي تسجيل الدخول.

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

# البدء بحالة تسجيل الدخول
npx wdio session state load .wdio/logged-in.json && npx wdio session reload
```

انظر أيضًا: [`cookies`](#cookies)، [`storage`](#storage).

## `visual` {#visual}

لقطات مرئية عبر @wdio/visual-service. ينطبق على: الويب، وتطبيقات الجوال الأصلية، وتطبيقات سطح المكتب الأصلية.

يخزّن `save` خط أساس ضمن .wdio/visual/baseline، ويقارن `check` به ويطبع نسبة عدم التطابق، ويحوّل `accept` آخر صورة فعلية إلى خط الأساس، ويعرض `list` الوسوم. يتطلب وجود @wdio/visual-service في المشروع.

```sh
npx wdio session visual <sub> [tag]
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | نعم | save \| check \| accept \| list |
| `tag` | لا | وسم الصورة |

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--element <value>` | هذا العنصر فقط |
| `--full` | الصفحة كاملة |
| `--tabbable` | صفحة العناصر القابلة للتنقل بمفتاح Tab |
| `--threshold <n>` | نسبة عدم التطابق المسموح بها (الافتراضي 0) |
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

## `trace` {#trace}

تسجيل كل خطوة مع لقطات الشاشة واللقطات.

يطبع `stop` مجلد التتبع ونصًا مكتوبًا للخطوات.

```sh
npx wdio session trace <sub>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | نعم | start \| stop |

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--screenshots` | لقطة شاشة بعد كل خطوة (استخدم --no-screenshots لتخطيها) |
| `--snapshots` | لقطة بعد كل خطوة (استخدم --no-snapshots لتخطيها) |

**أمثلة**

```sh
# بدء التتبع
npx wdio session trace start

# الإيقاف وطباعة النص المكتوب للخطوات
npx wdio session trace stop
```

انظر أيضًا: [`record`](#record)، [`history`](#history).

## `record` {#record}

تسجيل فيديو. ينطبق على: الويب، وتطبيقات الجوال الأصلية.

```sh
npx wdio session record <sub>
```

**الوسائط**

| الاسم | مطلوب | الوصف |
| --- | --- | --- |
| `sub` | نعم | start \| stop |

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--fps <n>` | عدد الإطارات في الثانية (الافتراضي 5) |
| `--path <value>` | ملف المخرجات |

**أمثلة**

```sh
# بدء التسجيل
npx wdio session record start

# الإيقاف وحفظ الفيديو
npx wdio session record stop --path checkout.mp4
```

انظر أيضًا: [`trace`](#trace)، [`screenshot`](#screenshot).

## `history` {#history}

طباعة الخطوات المسجلة.

يسجّل كل إجراء يغيّر الصفحة كود WebdriverIO الذي نفّذه. ويحوّل `export` هذا السجل إلى ملف اختبار (spec).

```sh
npx wdio session history
```

**الخيارات**

| الخيار | الوصف |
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

## `export` {#export}

إنشاء ملف اختبار (spec) من السجل.

يكتب ملف اختبار بصيغة describe/it يتضمن الخطوات المسجلة. تتحول الـ refs إلى محددات مستقرة، وتتحول الدوال المساعدة إلى أوامر مخصصة. دون --out، يُحفظ الملف في مجلد المخرجات. شغّله باستخدام `wdio run` للتأكد من نجاحه.

```sh
npx wdio session export
```

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--out <value>` | ملف المخرجات |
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

## `resume` {#resume}

متابعة اختبار أوقفه wdio run --debug=agent مؤقتًا.

يوقف `wdio run --debug=agent` الاختبار الفاشل مؤقتًا ويعرضه كجلسة debug-`<worker>`. افحصه بأي إجراء، ثم تابعه. أما تنفيذ `close` على تلك الجلسة فيؤدي إلى إفشال الاختبار بدلًا من ذلك.

```sh
npx wdio session resume
```

**أمثلة**

```sh
# إلقاء نظرة على الاختبار المتوقف مؤقتًا، ثم السماح له بالمتابعة
npx wdio session -s debug-0-0 snapshot -i && npx wdio session -s debug-0-0 resume
```

انظر أيضًا: [`close`](#close)، [`list`](#list).

## `doctor` {#doctor}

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

## `skill` {#skill}

طباعة مهارة الوكيل (agent skill).

```sh
npx wdio session skill
```

**الخيارات**

| الخيار | الوصف |
| --- | --- |
| `--install <value>` | كتابتها في .agents/skills/wdio-session/SKILL.md (أو في هذا المجلد) |

**أمثلة**

```sh
# طباعة المهارة
npx wdio session skill

# إضافتها إلى هذا المشروع
npx wdio session skill --install .
```
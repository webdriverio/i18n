---
id: headless-and-display-servers
title: الوضع عديم الواجهة وخوادم العرض
description: شغّل المتصفحات بواجهة مرئية وتطبيقات سطح المكتب على أنظمة CI التي تعمل بنظام Linux وداخل الحاويات باستخدام شاشة Weston أو Xvfb الافتراضية التي يشغّلها الـ testrunner، بما في ذلك خياراتها ووصفات CI واستكشاف الأخطاء وإصلاحها.
---

على نظام Linux، عندما لا تتوفر شاشة عرض، يشغّل الـ testrunner خادم عرض افتراضيًا طوال مدة التشغيل: [Weston](https://gitlab.freedesktop.org/wayland/weston) في الوضع عديم الواجهة (headless)، أو [Xvfb](https://xorg.freedesktop.org/archive/current/doc/man/man1/Xvfb.1.xhtml) (X Virtual Framebuffer) كبديل احتياطي. تتناول هذه الصفحة متى يحدث ذلك، وكيفية تهيئته، وكيف يتصرف في CI وDocker. في معظم الإعدادات، كل ما تحتاجه هو تثبيت Weston أو Xvfb في صورتك، أو إضافة `displayServerAutoInstall: true` إلى ملف الإعدادات.

## متى تستخدم شاشة افتراضية مقابل الوضع عديم الواجهة الأصلي {#when-to-use-a-virtual-display-vs-native-headless}

توفّر الشاشة الافتراضية للمتصفحات والتطبيقات شاشةً حيث لا توجد شاشة، كما هو الحال في مشغّلات CI وداخل الحاويات. احتفظ بها عندما:

- تختبر تطبيقات سطح المكتب، التي تحتاج إلى نافذة حقيقية.
- تحتاج اختباراتك إلى متصفح بواجهة مرئية، على سبيل المثال لمطابقة لقطات الشاشة المرجعية المأخوذة بمتصفح مرئي.
- يفشل Chrome في البدء مع الخطأ `DevToolsActivePort file doesn't exist` أو `user data directory is already in use`، كما هو موضّح في [استكشاف الأخطاء وإصلاحها](#troubleshooting).

بالنسبة لاختبارات المتصفح التي لا تحتاج إلى نافذة مرئية، فإن الوضع عديم الواجهة الأصلي، مثل `--headless=new` في Chrome، أقل استهلاكًا للموارد. اضبط `displayServerEnabled: false` معه، وإلا فسيظل الـ testrunner يشغّل خادم عرض. افعل الشيء نفسه عندما تعمل جميع متصفحاتك على خدمة سحابية أو شبكة (grid) بعيدة، إذ لا يحتاج أي شيء محلي إلى شاشة.

## كيف يعمل {#how-it-works}

يشغّل الـ testrunner خادم عرض واحدًا قبل خطاف `onPrepare` لأي خدمة، ويضبط متغيرات بيئته في `process.env`:

| المتغير | Weston | Xvfb |
|----------|--------|------|
| `WAYLAND_DISPLAY` | `wayland-0` | غير مضبوط |
| `DISPLAY` | غير مضبوط | أول شاشة متاحة، مثل `:0` |
| `XDG_RUNTIME_DIR` | مجلد خاص ضمن `/tmp` لهذا التشغيل | دون تغيير |
| `XDG_SESSION_TYPE`، `GDK_BACKEND`، `ELECTRON_OZONE_PLATFORM_HINT` | `wayland` | `x11` |

ترث العمليات العاملة (workers) هذه المتغيرات، وكذلك المشغّلات (drivers) والتطبيقات التي تبدأها الخدمات في `onPrepare`. تختار المتصفحات ومجموعات أدوات الواجهات الرسومية بين Wayland وX11 بناءً عليها. تحت Weston، يحلّ `XDG_RUNTIME_DIR` الخاص محلّ أي قيمة كانت لديك طوال مدة التشغيل.

يظل خادم العرض قيد التشغيل حتى تنتهي خطافات `onComplete`، بحيث يمكن للخدمات الاستمرار في استخدامه أثناء إيقاف تشغيلها. ثم يوقفه الـ testrunner ويستعيد القيم السابقة. إذا انتهت العملية مبكرًا، بما في ذلك عند الضغط على Ctrl+C، يُنهى خادم العرض معها.

لا يشغّل الـ testrunner خادم عرض إلا عندما تتحقق جميع الشروط التالية:

- يعمل على نظام Linux.
- لم يُضبط أيٌّ من `DISPLAY` أو `WAYLAND_DISPLAY`.
- قيمة `displayServerEnabled` ليست `false`.

إذا كانت هناك شاشة موجودة بالفعل، يستخدمها الـ testrunner ولا يشغّل شيئًا. عندما يكون `WAYLAND_DISPLAY` وحده مضبوطًا، على سبيل المثال بواسطة Weston يشغّله نظام CI لديك، يظل الـ testrunner يضبط `XDG_SESSION_TYPE` و`GDK_BACKEND` و`ELECTRON_OZONE_PLATFORM_HINT` على `wayland` طوال مدة التشغيل. يضمن ذلك استخدام المتصفحات للشاشة الصحيحة من خلال تجاوز القيم الموروثة، مثل `XDG_SESSION_TYPE=tty` من تسجيل دخول عبر SSH، التي قد توجّهها إلى X11 حيث لا يوجد خادم. ويفعل ذلك حتى مع `displayServerEnabled: false`، الذي يتحكم فقط في ما إذا كان خادم العرض سيبدأ أم لا.

### أي خادم عرض يُستخدم {#which-display-server-is-used}

مع القيمة الافتراضية `displayServer: 'auto'`، يجرّب الـ testrunner خادم Weston أولًا ثم Xvfb ثانيًا. تُجرَّب الخوادم المثبتة قبل تثبيت أي شيء، لذا يُستخدم Xvfb الموجود بدلًا من تثبيت Weston. إذا فشل Weston في البدء، يعود الـ testrunner إلى Xvfb. إذا لم يبدأ أي خادم عرض، يسجّل الـ testrunner تحذيرًا ويستمر التشغيل بدونه. مع `displayServer: 'wayland'` أو `displayServer: 'xvfb'`، يجرّب الـ testrunner ذلك الخادم فقط.

الإصدار 10 من Weston وما بعده مدعوم. يأتي Ubuntu 22.04 وDebian 11 مع Weston 9، ويحصل Enterprise Linux 9 مع تفعيل EPEL على Weston 8، لذا اضبط `displayServer: 'xvfb'` هناك. يبدأ Weston بدون Xwayland، لذا لا يوفّر `DISPLAY`. إذا كانت اختباراتك أو أدواتك تحتاج إلى X11، على سبيل المثال `xdotool` أو `xclip` أو تطبيق Java، فاضبط `displayServer: 'xvfb'`.

### تركيز النافذة {#window-focus}

تستخدم جميع العمليات العاملة الشاشة نفسها. في WebdriverIO v9، كانت كل عملية عاملة مغلّفة بـ `xvfb-run` وتحصل على شاشة خاصة بها، لذا كان متصفحها يحظى دائمًا بالتركيز. أما الآن فقد تفتقد المتصفحات المبنية على Chromium مثل Chrome وEdge إلى التركيز: تحت Weston لا تحصل أي نافذة على التركيز، وتحت Xvfb تحظى به فقط النافذة التي فُتحت مؤخرًا. لا تزال مدخلات WebDriver تصل إلى الصفحة، لكن `document.hasFocus()` يُرجع `false`، ولا تُطلق أحداث `focus`، ولا تُطبَّق أنماط `:focus`. إذا كانت اختباراتك تعتمد على التركيز، ففعّل محاكاة التركيز، وهو أمر تجريبي في Chrome DevTools Protocol (CDP) يستمر عبر عمليات تحميل الصفحات:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    before: async () => {
        if (browser.isChromium) {
            await browser.sendCommandAndGetResult('Emulation.setFocusEmulationEnabled', { enabled: true })
        }
    }
}
```

لا يتأثر Firefox، إذ يعامل صفحاته تحت WebDriver على أنها في حالة تركيز.

### السكربتات المستقلة {#standalone-scripts}

يشغّل الـ testrunner خادم العرض بنفسه. يمكن للسكربت المستقل الذي يستدعي `remote()` أن يشغّل واحدًا باستخدام `startDisplayDaemonFromConfig` من `@wdio/display-server`. تقبل هذه الدالة خيارات `displayServer*` نفسها، وتضبط متغيرات الشاشة في `process.env` حتى يرثها المتصفح، وتستعيدها عند استدعاء `stop()`:

```ts title="standalone.ts"
import { remote } from 'webdriverio'
import { startDisplayDaemonFromConfig } from '@wdio/display-server'

// تُرجع null خارج Linux، أو عندما تكون هناك شاشة X11 موجودة بالفعل، أو عندما لا يبدأ أي خادم. مع وجود
// شاشة Wayland قائمة، تُرجع مقبضًا تستعيد دالة stop() الخاصة به متغيرات الجلسة التي ضبطها.
const display = await startDisplayDaemonFromConfig({ displayServerAutoInstall: true })
try {
    const browser = await remote({ capabilities: { browserName: 'chrome' } })
    // ...
    await browser.deleteSession()
} finally {
    await display?.stop()
}
```

يمكنك أيضًا تشغيل السكربت تحت `xvfb-run`، كما في [استخدام شاشة موجودة](#using-an-existing-display).

## إعداد المتصفح {#browser-setup}

### المتصفحات التي يشغّلها WebdriverIO {#browsers-webdriverio-launches}

لا تحتاج هذه المتصفحات إلى أي إعداد:

- يتبع Chrome وEdge بالإصدار 140 وما بعده، وChrome for Testing بالإصدار 135 وما بعده، قيمة `XDG_SESSION_TYPE=wayland` التي يضبطها خادم العرض.
- تتجاهل الإصدارات الأقدم من Chrome وEdge المتغير `XDG_SESSION_TYPE`. من أجلها، يضيف WebdriverIO الخيار `--ozone-platform=wayland` إلى وسائط كل نسخة Chrome وEdge يشغّلها بينما يكون Wayland قيد التشغيل بدون خادم X، ما لم تكن الوسائط تضبط `--ozone-platform` أو `--headless` بالفعل.
- تطبيقات Electron: يتبع Electron 38 وما بعده المتغير `XDG_SESSION_TYPE`، ويتبع Electron من 28 إلى 37 المتغير `ELECTRON_OZONE_PLATFORM_HINT`، الذي يضبطه خادم العرض أيضًا. يعتمد Electron 27 وما قبله على الخيار `--ozone-platform=wayland`، الذي يضيفه WebdriverIO عندما يشغّل التطبيق عبر Chromedriver.
- يختار Firefox وتطبيقات GTK، مثل تطبيقات Tauri، خادم Wayland بناءً على `WAYLAND_DISPLAY` و`GDK_BACKEND`. لم يُختبر Firefox بإصدارات أقدم من 120.

### المتصفحات التي لا يشغّلها WebdriverIO {#browsers-webdriverio-doesnt-launch}

لا تحتاج المتصفحات على شبكة (grid) أو خدمة سحابية إلى أي إعداد، إذ تعمل على شاشة المضيف البعيد.

المتصفحات المحلية التي يشغّلها طرف آخر، مثل مشغّل (driver) بدأته بنفسك، أو خادم Appium، أو مشغّل خاص بخدمة ما، لا تحصل على الخيار `--ozone-platform=wayland` من WebdriverIO. لا يحتاجه Chrome وEdge بالإصدار 140 وما بعده، ولا Electron 28 وما بعده، إذ تتبع متغيرات الجلسة، لكن الإصدارات الأقدم من Chrome وEdge تحتاجه. ما عليك فعله يعتمد على توقيت بدء المتصفح:

- **أثناء التشغيل**، على سبيل المثال من خطاف `onPrepare` لخدمة ما، لا تحتاج المتصفحات الأحدث إلى شيء، إذ ترث الشاشة ومتغيرات الجلسة. بالنسبة للإصدارات الأقدم من Chrome وEdge، إما:
  - اضبط `displayServer: 'xvfb'` لاستخدام Xvfb، أو
  - اضبط `displayServer: 'wayland'` وأضف `--ozone-platform=wayland` إلى وسائطها لاستخدام Weston.
- **قبل WebdriverIO**، على سبيل المثال من خطوة CI سابقة أو من صدفة (shell) أخرى، لا يمكنها استخدام خادم عرض يشغّله WebdriverIO، إذ لا ترث متغيراته. شغّل الشاشة بنفسك، كما في [استخدام شاشة موجودة](#using-an-existing-display)، وإما:
  - استخدم Xvfb، الذي لا يحتاج إلى أي شيء آخر، أو
  - استخدم Weston، ثم صدّر `XDG_SESSION_TYPE=wayland` (لـ Chrome وEdge بالإصدار 140 وما بعده، وElectron 38 وما بعده) أو `ELECTRON_OZONE_PLATFORM_HINT=wayland` (لـ Electron من 28 إلى 37)، وأضف `--ozone-platform=wayland` إلى وسائط الإصدارات الأقدم من Chrome وEdge.

## الإعدادات {#configuration}

جميع الخيارات مدرجة في [مرجع الإعدادات](/docs/configuration#displayserverenabled). على سبيل المثال:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    // ثبّت خادم عرض إذا لم يكن أي خادم مثبتًا
    displayServerAutoInstall: true
}
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    // استخدم Xvfb دائمًا بحجم أصغر، مثبّتًا بأمر مخصص يفترض حاوية تعمل بصلاحيات root
    displayServer: 'xvfb',
    displayServerAutoInstall: true,
    displayServerAutoInstallCommand: 'apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y xvfb',
    displayServerWidth: 1280,
    displayServerHeight: 720
}
```

الأمر المخصص مشترك بين الخادمين. مع `displayServer: 'auto'`، يُنفَّذ من أجل Weston أولًا، ثم مرة أخرى من أجل Xvfb فقط إذا ظل Weston غير متاح أو فشل في البدء وكان Xvfb لا يزال مفقودًا. اضبط `displayServer` على الخادم الذي يثبّته أمرك، كما يفعل هذا المثال.

الخياران `autoXvfb` و`xvfb*` من v9 مهملان وستتم إزالتهما في v11. راجع [دليل الترحيل إلى v10](/docs/v10-migration#virtual-displays-on-linux) لمعرفة بدائلهما.

## CI وDocker {#ci-and-docker}

ثبّت خادم عرض مسبقًا في صورتك، أو اضبط `displayServerAutoInstall: true` لتثبيت واحد عند بدء التشغيل.

### التثبيت المسبق لخادم عرض {#preinstalling-a-display-server}

#### Weston {#weston}

على Ubuntu 24.04 أو Debian 12 وما بعده:

```Dockerfile
RUN apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y weston
```

على RHEL 10 وOracle Linux 10، فعّل EPEL وCodeReady Builder بنفسك، باتباع [توثيق EPEL](https://docs.fedoraproject.org/en-US/epel/getting-started/)، ثم ثبّت `weston`.

لتغليف الـ testrunner داخل Weston خاص بك، كما في [استخدام شاشة موجودة](#using-an-existing-display)، ثبّت أيضًا `xwayland-run`. وهو متوفر كحزمة لـ Debian 13 وUbuntu 24.04 وFedora وopenSUSE Tumbleweed. بدونه، ستحتاج إلى تشغيل Weston في الخلفية مع `XDG_RUNTIME_DIR` و`WAYLAND_DISPLAY` خاصين به، والانتظار حتى يصبح المقبس (socket) الخاص به جاهزًا قبل بدء WebdriverIO. بدلًا من ذلك، استخدم Xvfb.

#### Xvfb {#xvfb}

على Ubuntu أو Debian:

```Dockerfile
RUN apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y xvfb
```

يأتي Ubuntu 22.04 وDebian 11 مع إصدار قديم جدًا من Weston، لذا استخدم Xvfb هناك. عندما يكون Xvfb وحده مثبتًا، يستخدمه الـ testrunner دون أي إعداد إضافي.

بالنسبة للتوزيعات الأخرى، استخدم أسماء الحزم الواردة في [دعم التثبيت التلقائي](#automatic-installation-support).

### استخدام شاشة موجودة {#using-an-existing-display}

إذا كان نظام CI لديك يوفّر شاشة بالفعل، فإن الـ testrunner يستخدمها ولا يشغّل شيئًا.

لاستخدام Weston، غلّف الـ testrunner بالأمر `wlheadless-run` من حزمة `xwayland-run`. يمنح هذا الأمر Weston مجلد تشغيل خاصًا وينتظر جاهزية المقبس الخاص به، وتطابق الخيارات تلك الخاصة بـ Weston الذي يشغّله الـ testrunner:

```sh
wlheadless-run -c weston --renderer=pixman --idle-time=0 -- npx wdio run wdio.conf.ts
```

لاستخدام Xvfb، غلّف الـ testrunner بالأمر `xvfb-run`:

```sh
xvfb-run -a npx wdio run wdio.conf.ts
```

## دعم التثبيت التلقائي {#automatic-installation-support}

يعمل `displayServerAutoInstall` مع مديري الحزم أدناه. تتم عمليات التثبيت بشكل غير تفاعلي وتنتهي مهلتها بعد 240 ثانية. مع أي مدير حزم آخر، ثبّت خادم العرض بنفسك.

| مدير الحزم | التوزيعات | Weston | Xvfb |
|-----------------|---------------|--------|------|
| `apt-get` | Ubuntu، Debian | `weston` | `xvfb` |
| `dnf` | Fedora، CentOS Stream، RHEL، Rocky Linux، AlmaLinux | `weston` | `xorg-x11-server-Xvfb` |
| `zypper` | openSUSE، SUSE Linux Enterprise | `weston` | `xvfb-run` |
| `pacman` | Arch Linux، Manjaro | `weston` | `xorg-server-xvfb` |
| `apk` | Alpine Linux | `weston` `weston-backend-headless` `weston-shell-desktop` | `xvfb-run` |
| `xbps-install` | Void Linux | `weston` | `xvfb-run` |

- على Arch Linux، ينفّذ التثبيت الأمر `pacman -Syu`، أي ترقية كاملة للنظام، إذ لا يدعم Arch الترقيات الجزئية. على صورة قديمة، قد يتجاوز ذلك حد الـ 240 ثانية، لذا ثبّت خادم العرض مسبقًا هناك.
- لا يتضمن Enterprise Linux 10 خادم Xvfb، ويوفّر Weston فقط في EPEL، الذي يحتاج إلى CRB. على CentOS Stream وAlmaLinux وRocky Linux، يفعّل التثبيت كليهما ويتركهما مفعّلين. على RHEL وOracle Linux، أعدّهما بنفسك، كما في [التثبيت المسبق لخادم عرض](#preinstalling-a-display-server).

## السجلات {#logs}

يعمل خادم العرض في عملية المشغّل (launcher)، لذا تظهر رسائله في سجل المشغّل: الملف `wdio.log` في `outputDir` الخاص بك، أو في الطرفية إذا لم يُضبط `outputDir`. يُظهر السجل أي خادم عرض بدأ والمتغيرات التي ضبطها. لمزيد من التفاصيل، ارفع مستوى سجله:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    outputDir: './logs',
    logLevels: { '@wdio/display-server': 'debug' }
}
```

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

### يفشل Chrome مع الخطأ `DevToolsActivePort file doesn't exist` {#chrome-fails-with-devtoolsactiveport-file-doesnt-exist}

الرسالة الكاملة هي `Chrome failed to start: exited abnormally. (DevToolsActivePort file doesn't exist)`. من الأسباب الشائعة وجود Chrome بواجهة مرئية دون شاشة يفتح عليها نافذته. تحقق من [سجل المشغّل](#logs) لمعرفة خادم العرض الذي بدأ. إذا لم يبدأ أي خادم، فراجع [يُظهر سجل المشغّل الرسالة `No display server could be started`](#the-launcher-log-shows-no-display-server-could-be-started). إذا كانت اختباراتك لا تحتاج إلى نافذة مرئية، فاستخدم الوضع عديم الواجهة الأصلي بدلًا من ذلك، كما في [متى تستخدم شاشة افتراضية مقابل الوضع عديم الواجهة الأصلي](#when-to-use-a-virtual-display-vs-native-headless).

### يفشل Chrome مع الخطأ `user data directory is already in use` {#chrome-fails-with-user-data-directory-is-already-in-use}

تبدأ الرسالة الكاملة بـ `session not created: probably user data directory is already in use`. وغالبًا ما تكون مضلّلة: فهي تعني عادةً أن المتصفح تعطّل وأُعيد تشغيله باستخدام مجلد الملف الشخصي الخاص بالنسخة السابقة. غالبًا ما تحل الشاشة المستقرة هذه المشكلة. وإن لم تفعل، فمرّر `--user-data-dir` فريدًا لكل جلسة. بدون `--user-data-dir`، يستخدم ChromeDriver ملفًا شخصيًا مؤقتًا جديدًا لكل جلسة. لا يغيّر WebdriverIO أبدًا `--user-data-dir` الذي تضبطه ولا يحذفه، لذا اضبط واحدًا للاحتفاظ بملف شخصي.

### يُظهر سجل المشغّل الرسالة `No display server could be started` {#the-launcher-log-shows-no-display-server-could-be-started}

الرسالة الكاملة هي `No display server could be started; continuing without a virtual display`. لا يوجد خادم عرض مثبت، أو لم يبدأ أي خادم. توضّح الرسائل السابقة لها السبب:

- `wayland not found. To enable auto-install, set 'displayServerAutoInstall: true' in your WDIO config.` أو `xvfb not found. To enable auto-install, set 'displayServerAutoInstall: true' in your WDIO config.`: لا يوجد شيء مثبت والتثبيت التلقائي معطّل.
- `wayland failed to start: ...` أو `xvfb failed to start: ...`: يليها مخرجات الأخطاء الخاصة بالخادم.
- `Failed to install Weston` أو `Failed to install Xvfb`: فشل التثبيت.
- `wayland still not found after installing` أو `xvfb still not found after installing`: نجح التثبيت لكنه لم يوفّر ذلك الخادم، على سبيل المثال لأن `displayServerAutoInstallCommand` مخصصًا يثبّت الخادم الآخر فقط. اضبط `displayServer` على الخادم الذي يثبّته أمرك.

ثبّت Weston أو Xvfb في صورتك، أو اضبط `displayServerAutoInstall: true`.

### يتوقف Xvfb مع الخطأ `Failed to find a socket to listen on` {#xvfb-exits-with-failed-to-find-a-socket-to-listen-on}

ينشئ Xvfb المقبس الخاص به في `/tmp/.X11-unix`. إذا كان هذا المجلد موجودًا، فيجب أن يكون قابلًا للكتابة من قِبل مستخدم الاختبار، كما هو الحال مع الوضع `1777`.

### يفشل Chrome أو Electron تحت Weston مع الخطأ `Missing X server or $DISPLAY` {#chrome-or-electron-fails-under-weston-with-missing-x-server-or-display}

حاول المتصفح استخدام X11 بدلًا من Wayland. إذا لم يشغّله WebdriverIO، فراجع [المتصفحات التي لا يشغّلها WebdriverIO](#browsers-webdriverio-doesnt-launch). وإلا، فأزل `--ozone-platform=x11` من وسائطه.

### تفشل الاختبارات المعتمدة على التركيز في Chrome أو Edge {#focus-dependent-tests-fail-in-chrome-or-edge}

يُرجع `document.hasFocus()` القيمة `false` لأن الصفحات على الشاشة المشتركة قد تفتقد إلى التركيز. فعّل محاكاة التركيز، كما في [تركيز النافذة](#window-focus).

### تفشل أداة أو تطبيق X11 تحت Weston مع الخطأ `cannot open display` أو `Can't open display` {#an-x11-tool-or-app-fails-under-weston-with-cannot-open-display-or-cant-open-display}

لا يوفّر Weston المتغير `DISPLAY`. اضبط `displayServer: 'xvfb'` حتى يشغّل الـ testrunner خادم Xvfb بدلًا منه. إذا كنت قد شغّلت Weston بنفسك، فغلّف التشغيل بالأمر `xvfb-run`، إذ يستخدم الـ testrunner الشاشة الموجودة بدلًا من تشغيل شاشة جديدة.

## الخطوات التالية {#next-steps}

- مرجع [الإعدادات](/docs/configuration#displayserverenabled) لكل خيارات `displayServer*`.
- [دليل الترحيل إلى v10](/docs/v10-migration#virtual-displays-on-linux) لمعرفة بدائل خياري v9 وهما `autoXvfb` و`xvfb*`.
- [Docker](/docs/docker) و[GitHub Actions](/docs/githubactions) لتشغيل مجموعة اختباراتك في CI.
- [تطبيقات سطح المكتب](/docs/platforms/desktop#linux) لـ Electron وTauri وDioxus على Linux.
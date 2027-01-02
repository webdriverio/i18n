---
id: exec
title: تشغيل الكود في جلسة
description: شغّل كود WebdriverIO والتأكيدات في جلسة wdio حية باستخدام exec.
---

يشغّل `exec` كود WebdriverIO في الجلسة المفتوحة. استخدمه عندما تكون الخطوة أكثر من مجرد `click` أو `fill` واحد، ولكل تأكيد.

```sh
npx wdio session exec -e "await browser.getTitle()"
npx wdio session <<'JS'
await $('aria/Cart (1)').waitForDisplayed()
JS
```

استخدم `await` دائمًا مع الأوامر. يُرجع `$` عنصرًا واحدًا ويطرح خطأً عندما يكون مفقودًا. ويُرجع `$$` قائمة. لا يوجد وضع متزامن (sync mode) ولا يوجد `browser.element`.

تظل الأسماء التي تعلنها متاحة في أمر `exec` التالي. ويتم تحميل أي `import` على المستوى الأعلى من مجلد المشروع.

## الوسائط {#arguments}

يمرّر `--args` مصفوفة JSON يقرؤها الكود باسم `args`. تُكتب القيم مباشرةً في الكود المسجَّل والمُصدَّر، لذا تعمل كل خطوة بدونها:

```sh
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'
```

يُرفض الكود الذي يعلن عن `args` أو يسند إليه قيمة أثناء تمرير الوسائط. يتم تضمين كل استخدام لـ `args` كقيمة جديدة، لذا لا يتم الحفاظ على مقارنة الهوية والتعديل عبر دالة، مثل `args.push(1)`، في الكود المسجَّل والمُصدَّر.

## التأكيدات {#assertions}

ضع التأكيدات في `exec` باستخدام `expect-webdriverio`. ثبّته في مشروعك. بدونه، يفشل `expect(...)` مع تلميح للتثبيت.

```sh
npx wdio session exec -e "await expect($('h1')).toHaveText('Cart')"
```

استخدم `visual check <tag>` عندما يتعلق السؤال بمظهر الشاشة. يحتاج هذا الأمر إلى `@wdio/visual-service`:

```sh
npx wdio session visual check cart
```

ينسخ `visual accept cart` أحدث صورة فعلية لذلك الوسم فوق الصورة المرجعية (baseline). ولا ينسخ الصور الأقدم التي تشترك في بادئة الوسم نفسها.

## متى تستخدم اختصارًا بدلًا من ذلك {#when-to-use-a-shortcut-instead}

تُعد `click` و`fill` و`type` و`press` و`tap` أقصر من `exec` لتفاعل واحد، وهي تطبع سطر WebdriverIO الذي نفّذته. فضّل استخدامها مع مرجع (ref) من أحدث [لقطة](/docs/session/snapshots). استخدم `exec` لعمليات الانتظار والتأكيدات وأي شيء يحتاج إلى أكثر من أمر واحد.

## الخطوات التالية {#next-steps}

- [تصدير اختبار](/docs/session/export) — احفظ الخطوات، بما في ذلك `exec`
- [الأوامر](/docs/session-commands) — خيارات `exec` و`visual`
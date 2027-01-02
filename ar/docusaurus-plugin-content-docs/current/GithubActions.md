---
id: githubactions
title: Github Actions
description: "شغّل اختبارات WebdriverIO الخاصة بك على GitHub Actions عن طريق إضافة ملف سير عمل إلى مستودعك."
---

إذا كان مستودعك مستضافًا على Github، يمكنك استخدام [Github Actions](https://docs.github.com/en/actions) لتشغيل اختباراتك على البنية التحتية لـ Github.

1. في كل مرة تدفع فيها تغييرات
2. عند إنشاء كل طلب سحب (pull request)
3. في وقت مجدول
4. عن طريق التشغيل اليدوي

في جذر مستودعك، أنشئ مجلد `.github/workflows`. أضف ملف Yaml، على سبيل المثال `.github/workflows/ci.yaml`. ستقوم فيه بتكوين كيفية تشغيل اختباراتك.

راجع [jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml) كتطبيق مرجعي، و[نماذج من عمليات تشغيل الاختبارات](https://github.com/webdriverio/jasmine-boilerplate/actions?query=workflow%3ACI).

```yaml reference
https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml
```

اطلع على [وثائق Github](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/manually-running-a-workflow?tool=cli) لمزيد من المعلومات حول إنشاء ملفات سير العمل.

## Firefox على مشغّلات Windows {#firefox-on-windows-runners}

بشكل افتراضي، ينشئ Geckodriver كل ملف تعريف مؤقت لـ Firefox في `%TEMP%`، على قرص النظام `C:`. على مشغّل Windows مستضاف من GitHub، تملأ عدة جلسات Firefox تبدأ في الوقت نفسه طابور القرص `C:`. عندها تتوقف جلسات Firefox الجارية عن الاستجابة لمدة تتراوح بين 5 و20 ثانية، وتنتهي مهلة الاختبارات.

عندما يبدأ WebdriverIO تشغيل Geckodriver على Windows في GitHub Actions (أي عند تعيين `RUNNER_TEMP`)، فإنه ينشئ ملفات تعريف Firefox في `RUNNER_TEMP`، الموجود على `D:` في المشغّلات المستضافة من GitHub. ولا يزال Geckodriver يحذف كل ملف تعريف عند انتهاء الجلسة. وتكون الأولوية دائمًا لقيمة `profileRoot` التي تعيّنها بنفسك. للإبقاء على ملفات التعريف في `%TEMP%`:

```ts title="wdio.conf.ts"
import os from 'node:os'

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'firefox',
        'wdio:geckodriverOptions': { profileRoot: os.tmpdir() }
    }]
}
```

تم القياس على `windows-latest` (Windows Server 2025، نواتان، 4 معالجات منطقية)، مع ما يصل إلى 4 جلسات Chrome وFirefox في الوقت نفسه، و10 مهام لكل منها:

| موقع ملفات التعريف | توقفات Firefox لمدة 5 ثوانٍ أو أكثر | بدء الجلسة (`POST /session`)، الوسيط / الحد الأقصى |
|---|---|---|
| `%TEMP%` على `C:` | 14، في 7 من أصل 10 مهام | 7.3 ث / 36.0 ث |
| `RUNNER_TEMP` على `D:` | 0 | 2.3 ث / 13.0 ث |

لا تعيّن أنظمة CI الأخرى `RUNNER_TEMP`، لذا تبقى ملفات التعريف في `%TEMP%`. إذا لاحظت التوقفات نفسها هناك، فعيّن `profileRoot` إلى مجلد على قرص غير قرص النظام:

| نظام CI | الإعداد الافتراضي في WebdriverIO | المجلد المؤقت لنظام CI |
|---|---|---|
| GitHub Actions، مستضاف من GitHub | ملفات التعريف في `RUNNER_TEMP` (`D:`) | `RUNNER_TEMP` |
| GitHub Actions، مستضاف ذاتيًا | ملفات التعريف في `RUNNER_TEMP` (تحقق من أنه ليس على قرص النظام) | `RUNNER_TEMP` |
| Azure Pipelines | `%TEMP%` (لم يتم القياس) | `AGENT_TEMPDIRECTORY` |
| Jenkins | `%TEMP%` | `WORKSPACE_TMP` |
| أنظمة CI أخرى | `%TEMP%` | — |
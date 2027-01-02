---
id: typescript
title: إعداد TypeScript
description: "اكتب اختبارات WebdriverIO بلغة TypeScript باستخدام tsx، وقم بإعداد ملف tsconfig.json وإضافة تعريفات الأنواع لأطر العمل والخدمات والأوامر المخصصة."
---

يمكنك كتابة الاختبارات باستخدام [TypeScript](http://www.typescriptlang.org) للحصول على الإكمال التلقائي وأمان الأنواع.

ستحتاج إلى تثبيت [`tsx`](https://github.com/privatenumber/tsx) ضمن `devDependencies`، عبر:

```bash npm2yarn
$ npm install tsx --save-dev
```

سيكتشف WebdriverIO تلقائيًا ما إذا كانت هذه التبعيات مثبتة وسيقوم بتصريف ملف الإعدادات والاختبارات نيابةً عنك. تأكد من وجود ملف `tsconfig.json` في نفس المجلد الذي يوجد فيه ملف إعدادات WDIO.

#### ملف TSConfig مخصص {#custom-tsconfig}

إذا كنت بحاجة إلى تعيين مسار مختلف لملف `tsconfig.json`، فيرجى تعيين متغير البيئة TSCONFIG_PATH بالمسار الذي تريده، أو استخدام [إعداد tsConfigPath](/docs/configurationfile) في ملف إعدادات wdio.

بدلًا من ذلك، يمكنك استخدام [متغير البيئة](https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path) الخاص بـ `tsx`.

#### شروط التصدير المخصصة {#custom-export-conditions}

إذا كانت إحدى الحزم تستخدم شرطًا مخصصًا في `exports` أو `imports` ضمن ملف `package.json` الخاص بها، على سبيل المثال مستودع أحادي (monorepo) يستخدم شرط `development` لتحميل مصدر TypeScript بدلًا من JavaScript المُنشأ، فستحتاج إلى تفعيل هذا الشرط في Node.js عند تشغيل WebdriverIO. لا يكفي تعيين `compilerOptions.customConditions` في ملف `tsconfig.json`: فهو يقتصر على إعداد تحليل الأنواع في TypeScript، و[`tsx` لا يأخذه في الاعتبار](https://github.com/privatenumber/tsx/issues/574) وقت التشغيل.

بدلًا من ذلك، مرّر الشرط عبر `NODE_OPTIONS`:

```bash
NODE_OPTIONS="--conditions=development" npx wdio run ./wdio.conf.ts
```

على نظام Windows، قم بتعيين المتغير باستخدام `$env:NODE_OPTIONS = "--conditions=development"` في PowerShell قبل تشغيل الأمر، أو استخدم أداة مثل [`cross-env`](https://www.npmjs.com/package/cross-env). لتفعيل أكثر من شرط واحد، كرّر العلامة، مثل `--conditions=development --conditions=custom`. إذا كنت قد عيّنت `NODE_OPTIONS` مسبقًا، فأضف العلامة إلى القيمة الحالية بدلًا من استبدالها.

يؤدي تعيين المتغير في البيئة إلى تطبيق الشرط على ملف `wdio.conf.ts` وكل ما يستورده وجميع العمليات العاملة (worker processes). إذا كانت ملفات الاختبار فقط هي التي تحتاج إلى الشرط وكنت تستخدم Mocha أو Jasmine أو Cucumber، فيمكنك تعيينه عبر `runnerEnv` في ملف الإعدادات بدلًا من ذلك:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    runnerEnv: {
        NODE_OPTIONS: '--conditions=development'
    }
}
```

لاحظ أن `runnerEnv` يؤثر فقط على العمليات العاملة. ولا تأثير له على ملف الإعدادات أو ما يستورده، لأن WebdriverIO يجب أن يحمّل ملف الإعدادات قبل أن يتمكن من قراءة `runnerEnv`. كما أنه لا يعمل مع [إطار عمل Vitest](vitest-framework): إذ يشغّل Vitest عملياته العاملة الخاصة ولا يتلقى `runnerEnv` إلا بعد تشغيلها، وهو وقت متأخر جدًا لكي يطبق Node.js العلامة. في كلتا الحالتين، قم بتعيين `NODE_OPTIONS` عند تشغيل `wdio` كما هو موضح أعلاه.

راجع توثيق Node.js حول [تحليل شروط المستخدم](https://nodejs.org/api/packages.html#resolving-user-conditions) لمعرفة كيفية اختيار الشروط لصادرات الحزم.

#### التحقق من الأنواع {#type-checking}

لاحظ أن `tsx` لا يدعم التحقق من الأنواع - إذا كنت ترغب في التحقق من أنواعك، فستحتاج إلى القيام بذلك في خطوة منفصلة باستخدام `tsc`.

## إعداد إطار العمل {#framework-setup}

يحتاج ملف `tsconfig.json` الخاص بك إلى ما يلي:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types"]
    }
}
```

يرجى تجنب استيراد `webdriverio` أو `@wdio/sync` بشكل صريح.
تكون أنواع `WebdriverIO` و`WebDriver` متاحة من أي مكان بمجرد إضافتها إلى `types` في ملف `tsconfig.json`. إذا كنت تستخدم خدمات أو إضافات WebdriverIO إضافية أو حزمة الأتمتة `devtools`، فيرجى إضافتها أيضًا إلى قائمة `types` لأن العديد منها يوفر تعريفات أنواع إضافية.

## أنواع أطر العمل {#framework-types}

بحسب إطار العمل الذي تستخدمه، ستحتاج إلى إضافة أنواع ذلك الإطار إلى خاصية types في ملف `tsconfig.json`، بالإضافة إلى تثبيت تعريفات الأنواع الخاصة به. وهذا مهم بشكل خاص إذا كنت ترغب في الحصول على دعم الأنواع لمكتبة التأكيدات المدمجة [`expect-webdriverio`](https://www.npmjs.com/package/expect-webdriverio).

على سبيل المثال، إذا قررت استخدام إطار عمل Mocha، فستحتاج إلى تثبيت `@types/mocha` وإضافته بهذه الطريقة لتكون جميع الأنواع متاحة بشكل عام:

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
    {label: 'Cucumber', value: 'cucumber'},
    {label: 'Vitest', value: 'vitest'},
  ]
}>
<TabItem value="mocha">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

</TabItem>
<TabItem value="jasmine">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
    }
}
```

يقوم `jasmine` بتحميل `@types/jasmine`، الذي يوفر `jasmine` و`spyOn` و`expectAsync`. مع `@wdio/jasmine-framework`، تُرجع الدالة العامة `expect` القيمة `void` لمطابِقات Jasmine المتزامنة، و`Promise` لمطابِقات WebdriverIO ومطابِقات Jasmine غير المتزامنة. كما يحتوي `expectAsync` أيضًا على مطابِقات WebdriverIO. أما `expect` المُصدَّرة من `expect-webdriverio` فتحتفظ بمطابِقات Jest الخاصة بها.

</TabItem>
<TabItem value="cucumber">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/cucumber-framework"]
    }
}
```

</TabItem>
<TabItem value="vitest">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

</TabItem>
</Tabs>

## الخدمات {#services}

إذا كنت تستخدم خدمات تضيف أوامر إلى نطاق المتصفح، فستحتاج أيضًا إلى تضمينها في ملف `tsconfig.json`. على سبيل المثال، إذا كنت تستخدم `@wdio/lighthouse-service`، فتأكد من إضافتها إلى `types` أيضًا، مثل:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": [
            "node",
            "@wdio/globals/types",
            "@wdio/mocha-framework",
            "@wdio/lighthouse-service"
        ]
    }
}
```

تؤدي إضافة الخدمات والمُبلِّغات (reporters) إلى إعدادات TypeScript أيضًا إلى تعزيز أمان الأنواع في ملف إعدادات WebdriverIO الخاص بك.

## تعريفات الأنواع {#type-definitions}

عند تشغيل أوامر WebdriverIO، تكون جميع الخصائص عادةً محددة الأنواع بحيث لا تضطر إلى التعامل مع استيراد أنواع إضافية. ومع ذلك، هناك حالات تريد فيها تعريف المتغيرات مسبقًا. لضمان أن تكون هذه المتغيرات آمنة الأنواع، يمكنك استخدام جميع الأنواع المعرّفة في حزمة [`@wdio/types`](https://www.npmjs.com/package/@wdio/types). على سبيل المثال، إذا كنت ترغب في تعريف خيار الاتصال البعيد لـ `webdriverio`، يمكنك القيام بما يلي:

```ts
import type { Options } from '@wdio/types'

// هذا مثال على حالة قد ترغب فيها في استيراد الأنواع مباشرةً
const remoteConfig: Options.WebdriverIO = {
    hostname: 'http://localhost',
    port: '4444' // Error: Type 'string' is not assignable to type 'number'.ts(2322)
    capabilities: {
        browserName: 'chrome'
    }
}

// في الحالات الأخرى، يمكنك استخدام مساحة الأسماء `WebdriverIO`
export const config: WebdriverIO.Config = {
  ...remoteConfig
  // خيارات الإعدادات الأخرى
}
```

## نصائح وإرشادات {#tips-and-hints}

### التصريف والفحص (Compile & Lint) {#compile--lint}

لتكون في أمان تام، يمكنك التفكير في اتباع أفضل الممارسات: صرّف الشيفرة باستخدام مُصرِّف TypeScript (شغّل `tsc` أو `npx tsc`) واجعل [eslint](https://www.npmjs.com/package/@typescript-eslint/eslint-plugin) يعمل على [خطاف ما قبل الإيداع (pre-commit hook)](https://github.com/typicode/husky).
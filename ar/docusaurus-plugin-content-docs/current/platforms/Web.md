---
id: web
title: متصفحات الويب
description: إعداد وتشغيل اختبارات WebdriverIO الشاملة (end-to-end) واختبارات المكونات والاختبارات المرئية واختبارات إمكانية الوصول في Chrome وFirefox وMicrosoft Edge وSafari.
---

يقوم WebdriverIO بأتمتة متصفحات سطح المكتب (Chrome وChromium وFirefox وMicrosoft Edge وSafari) من خلال برامج تشغيل المتصفحات القياسية. افتراضيًا، يحاول فتح جلسة [WebDriver BiDi](/docs/automationProtocols)، وهو الخلف ثنائي الاتجاه لبروتوكول WebDriver الكلاسيكي. يوفّر BiDi ميزات مثل محاكاة الشبكة (network mocking) ومحاكاة واجهات Web API. اضبط `wdio:enforceWebDriverClassic: true` في الإمكانيات (capabilities) الخاصة بك لإلغاء الاشتراك. لا تحتاج إلى تثبيت برامج التشغيل بنفسك: حدّد `browserName` وسيقوم WebdriverIO بتنزيل وتشغيل Chromedriver أو Geckodriver أو Edgedriver المطابق. كما يقوم بتثبيت Chrome أو Chromium أو Firefox عند عدم العثور على تثبيت محلي. يجب أن يكون Microsoft Edge مثبتًا مسبقًا، ويأتي Safaridriver مضمّنًا مع macOS. يمكن لنفس مشغّل الاختبارات أيضًا تشغيل الاختبارات داخل المتصفح باستخدام Browser Runner. ويشمل ذلك اختبارات الوحدات والمكونات لـ React وVue وSvelte وSolidJS وPreact وLit وStencil.

## البدء السريع {#quick-start}

أنشئ هيكل مشروع بشكل تفاعلي باستخدام `npm init wdio@latest .`. يؤدي تمرير `--yes` إلى اختيار الإعدادات الافتراضية: Mocha وChrome وكائنات الصفحات (page objects). لإعداد مشروع يدويًا، قم بتثبيت مشغّل الاختبارات ومحوّل إطار العمل ومُعدّ التقارير و`tsx` لـ TypeScript:

```sh
npm install --save-dev @wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter tsx
```

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    maxInstances: 10,
    capabilities: [{
        browserName: 'chrome'
    }, {
        browserName: 'firefox'
    }],
    logLevel: 'info',
    waitforTimeout: 10000,
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/login.e2e.ts"
import { expect, browser, $ } from '@wdio/globals'

describe('My Login application', () => {
    it('should login with valid credentials', async () => {
        await browser.url('https://the-internet.herokuapp.com/login')

        await $('#username').setValue('tomsmith')
        await $('#password').setValue('SuperSecretPassword!')
        await $('button[type="submit"]').click()

        await expect($('#flash')).toBeExisting()
        await expect($('#flash')).toHaveText(
            expect.stringContaining('You logged into a secure area!'))
    })
})
```

```sh
npx wdio run ./wdio.conf.ts
```

تحصل كل إمكانية (capability) على عمليات عاملة (worker processes) خاصة بها، لذا يتم تشغيل ملف المواصفات في كل من Chrome وFirefox. القيم الصالحة الأخرى لـ `browserName` هي `chromium` و`msedge` و`safari`. للتشغيل في الوضع الخفي (headless)، أضف وسائط المتصفح مثل `'goog:chromeOptions': { args: ['headless', 'disable-gpu'] }`. راجع [تشغيل المتصفح في الوضع الخفي](/docs/capabilities#run-browser-headless) لـ Firefox وEdge؛ لا يحتوي Safari على وضع خفي.

## اختر مسارك {#choose-your-path}

الاختبار الشامل (end-to-end) عبر المتصفحات:

- [الإمكانيات](/docs/capabilities): خيارات المتصفح، والوضع الخفي، وقنوات المتصفح (Canary وNightly وSafari Technology Preview) وخيارات برامج التشغيل `wdio:*`.
- [الملفات التنفيذية لبرامج التشغيل](/docs/driverbinaries): كيفية عمل الإعداد التلقائي للمتصفح وبرنامج التشغيل، وكيفية الإشارة إلى ملفات تنفيذية مخصصة.
- [بروتوكولات الأتمتة](/docs/automationProtocols): WebDriver مقابل WebDriver BiDi.
- [أوامر WebDriver BiDi](/docs/api/webdriverBidi): أوامر بروتوكول BiDi الخام المتاحة على كائن `browser`.
- [المحددات](/docs/selectors): محددات CSS والنص وARIA والعميقة (shadow DOM) وReact.
- [الانتظار التلقائي](/docs/autowait) و[المهلات الزمنية](/docs/timeouts): كيف ينتظر WebdriverIO العناصر وما الذي يمكن ضبطه.
- [التحكم المتعدد عن بُعد](/docs/multiremote): التحكم في عدة متصفحات في اختبار واحد، على سبيل المثال لتطبيقات الدردشة أو WebRTC.

إمكانيات المتصفح التي تتطلب WebDriver BiDi (Chrome وEdge وFirefox؛ وليس Safari):

- [محاكاة الطلبات والتجسس عليها](/docs/mocksandspies): اعتراض طلبات الشبكة أو تعديلها أو استبدالها باستخدام `browser.mock()`. راجع أيضًا [كائن Mock](/docs/api/mock).
- [المحاكاة](/docs/emulation): محاكاة الموقع الجغرافي وميزات الوسائط ووكيل المستخدم وحالة عدم الاتصال واللغة المحلية والمنطقة الزمنية والشاشة والأجهزة باستخدام `browser.emulate()`.

اختبار المكونات والوحدات في متصفح حقيقي:

- [اختبار المكونات](/docs/component-testing): كيفية عمل [Browser Runner](/docs/runner#browser-runner) المبني على Vite وكيفية إعداده.
- أدلة أطر العمل: [React](/docs/component-testing/react)، [Vue.js](/docs/component-testing/vue)، [Svelte](/docs/component-testing/svelte)، [SolidJS](/docs/component-testing/solid)، [Preact](/docs/component-testing/preact)، [Lit](/docs/component-testing/lit)، [Stencil](/docs/component-testing/stencil).
- [المحاكاة](/docs/component-testing/mocking) و[التغطية](/docs/component-testing/coverage) لاختبارات المكونات.

الاختبار المرئي واختبار إمكانية الوصول:

- [الاختبار المرئي](/docs/visual-testing): مقارنة صور الشاشة والعناصر والصفحة الكاملة باستخدام `@wdio/visual-service`.
- [اللقطات](/docs/snapshot): تأكيدات لقطات DOM والكائنات.
- [Axe Core](/docs/accessibility-testing/axe-core): تشغيل فحوصات إمكانية الوصول Deque axe من اختباراتك.

التوسّع:

- [Selenium Grid](/docs/seleniumgrid) و[الخدمات السحابية](/docs/cloudservices) و[Docker](/docs/docker): تشغيل المتصفحات عن بُعد.
- [التجزئة](/docs/sharding): تقسيم مجموعة الاختبارات عبر أجهزة CI.

يستخدم اختبار المكونات نفس ملف الإعدادات مع مشغّل مختلف. على سبيل المثال، لاستخدام الإعداد المسبق لـ React:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: ['browser', {
        preset: 'react'
    }],
    specs: ['./src/**/*.test.tsx'],
    capabilities: [{
        browserName: 'chrome'
    }],
    framework: 'mocha',
    reporters: ['spec']
}
```

يتطلب Browser Runner الحزمة `@wdio/browser-runner`. يحتاج الإعداد المسبق لـ React أيضًا إلى `@vitejs/plugin-react`، وتوصي الأدلة باستخدام `@testing-library/react` للعرض. تتوفر إعدادات مسبقة لـ `vue` و`svelte` و`solid` و`react` و`preact` و`stencil`. لأي شيء آخر، استخدم `viteConfig` بدلاً من ذلك.

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

- فشل Chrome في البدء في CI مع رسالة "user data directory is already in use" أو "DevToolsActivePort file doesn't exist": راجع [الوضع الخفي وخوادم العرض](/docs/headless-and-display-servers#troubleshooting).
- فشل اختبارات التمرير (Hover) أو `moveTo()` بشكل متقطع مع متصفح مرئي وعمليات عاملة متوازية، على Windows أو تحت Xvfb على Linux: عندما تُفتح نافذة متصفح عامل آخر أو تُغلق تحت مؤشر نظام التشغيل، تتلقى الصفحة الموجودة تحته أحداث فأرة حقيقية. قم بالتشغيل في الوضع الخفي، باستخدام `wdio run --headless` أو الوسائط الموجودة في [تشغيل المتصفح في الوضع الخفي](/docs/capabilities#run-browser-headless). على Linux، يتجنب [Weston](/docs/headless-and-display-servers#which-display-server-is-used) (`displayServer: 'wayland'`) هذه المشكلة أيضًا.
- `browser.mock()` أو `browser.emulate()` ليس لهما أي تأثير: الجلسة لا تستخدم WebDriver BiDi. تحقق من متصفحك (Safari لا يدعم BiDi)، ومزود الخدمة السحابية، و`wdio:enforceWebDriverClassic`.
- تعذّر تنزيل برامج التشغيل أو المتصفحات خلف وكيل (proxy): راجع [مضيف تنزيل برامج التشغيل المخصص](/docs/capabilities#custom-driver-download-host) و[إعداد الوكيل](/docs/proxy).
- الاختبارات غير المستقرة: راجع [إعادة محاولة الاختبارات غير المستقرة](/docs/retry) و[تصحيح الأخطاء](/docs/debugging).

## الخطوات التالية {#next-steps}

- مرجع [الإعدادات](/docs/configuration) لكل خيار في `wdio.conf.ts`.
- [إعداد TypeScript](/docs/typescript) و[أطر العمل](/docs/frameworks) (Mocha وJasmine وCucumber).
- [نمط كائن الصفحة](/docs/pageobjects) لهيكلة مجموعات الاختبارات الأكبر.
- [MCP](/docs/mcp) للسماح لوكيل ذكاء اصطناعي بقيادة جلسة متصفح من خلال WebdriverIO.
- منصات أخرى: [تطبيقات الجوال](/docs/platforms/mobile)، [تطبيقات سطح المكتب](/docs/platforms/desktop)، [الإضافات والمحررات](/docs/platforms/apps-and-extensions).
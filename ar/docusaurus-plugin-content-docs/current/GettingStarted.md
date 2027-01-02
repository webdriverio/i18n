---
id: gettingstarted
title: البدء
description: أنشئ مشروع WebdriverIO باستخدام npm init wdio@latest، وشغّل اختبارك الأول، واعثر على الدليل التالي المناسب لمنصتك.
---

قم بإعداد WebdriverIO في مشروع موجود أو جديد بأمر واحد، ثم شغّل اختبارك الأول. يسألك معالج التكوين عمّا تريد اختباره (الويب أو الهاتف المحمول أو سطح المكتب أو إضافات VS Code)، وعن إطار العمل والمُبلِّغات (reporters) التي تريد استخدامها، ثم يثبّت كل شيء نيابةً عنك.

:::info
هذه هي وثائق WebdriverIO __v10__. هل ما زلت تستخدم v9؟ استخدم [وثائق v9](https://v9.webdriver.io) أو اتبع [دليل الترحيل إلى v10](/docs/v10-migration).
:::

:::tip هل تستخدم وكيل برمجة؟
وجّهه إلى [`https://webdriver.io/llms.txt`](https://webdriver.io/llms.txt) أو اربط خادم MCP الخاص بالوثائق على `https://webdriver.io/mcp`. راجع [WebdriverIO لوكلاء البرمجة](/docs/ai-agents).
:::

## بدء إعداد WebdriverIO {#initiate-a-webdriverio-setup}

تضيف [مجموعة أدوات WebdriverIO Starter Toolkit](https://www.npmjs.com/package/create-wdio) إعدادًا كاملًا لـ WebdriverIO إلى مشروع موجود أو جديد. في المجلد الجذر لمشروع موجود، شغّل:

<Tabs
  defaultValue="npm"
  values={[
    {label: 'NPM', value: 'npm'},
    {label: 'Yarn', value: 'yarn'},
    {label: 'pnpm', value: 'pnpm'},
    {label: 'bun', value: 'bun'},
  ]
}>
<TabItem value="npm">

```sh
npm init wdio@latest .
```

أو إذا كنت تريد إنشاء مشروع جديد:

```sh
npm init wdio@latest ./path/to/new/project
```

</TabItem>
<TabItem value="yarn">

:::note

مع Yarn 2 أو الإصدارات الأحدث، لا يتم دعم Plug'n'Play. قبل تشغيل المعالج، أضف `nodeLinker: node-modules` إلى ملف `.yarnrc.yml` الخاص بالمشروع:

```sh
echo 'nodeLinker: node-modules' >> .yarnrc.yml
```

لا يتم دعم Yarn 1.

:::

```sh
yarn create wdio .
```

أو إذا كنت تريد إنشاء مشروع جديد:

```sh
yarn create wdio ./path/to/new/project
```

</TabItem>
<TabItem value="pnpm">

```sh
pnpm create wdio@latest .
```

أو إذا كنت تريد إنشاء مشروع جديد:

```sh
pnpm create wdio@latest ./path/to/new/project
```

مع pnpm 11 أو الإصدارات الأحدث، يحفظ المعالج `strictDepBuilds: false` في ملف `pnpm-workspace.yaml` الخاص بالمشروع: عندها يتخطى pnpm سكربتات البناء الخاصة بالحزم المثبتة بدلًا من الفشل بسببها. لا يحتاج WebdriverIO إلى هذه السكربتات. عندما يحتوي مجلد أصل فقط على ملف `pnpm-workspace.yaml`، لا يغيّر المعالج أي ملف ويخبرك بالمكان الذي يجب أن تضيف فيه هذا الإعداد.

</TabItem>
<TabItem value="bun">

```sh
bun create wdio@latest .
```

أو إذا كنت تريد إنشاء مشروع جديد:

```sh
bun create wdio@latest ./path/to/new/project
```

</TabItem>
</Tabs>

يقوم هذا الأمر الوحيد بتنزيل أداة WebdriverIO CLI وتشغيل معالج تكوين يساعدك على تكوين مجموعة اختباراتك.

<CreateProjectAnimation />

سيطرح عليك المعالج مجموعة من الأسئلة التي ترشدك خلال عملية الإعداد. يمكنك تمرير المعامل `--yes` لاختيار إعداد افتراضي يستخدم Mocha مع Chrome باستخدام نمط [Page Object](https://martinfowler.com/bliki/PageObject.html).

<Tabs
  defaultValue="npm"
  values={[
    {label: 'NPM', value: 'npm'},
    {label: 'Yarn', value: 'yarn'},
    {label: 'pnpm', value: 'pnpm'},
    {label: 'bun', value: 'bun'},
  ]
}>
<TabItem value="npm">

```sh
npm init wdio@latest . -- --yes
```

</TabItem>
<TabItem value="yarn">

مع Yarn 2 أو الإصدارات الأحدث، أضف أولًا `nodeLinker: node-modules` إلى ملف `.yarnrc.yml` الخاص بالمشروع: لا يتم دعم Plug'n'Play.

```sh
yarn create wdio . --yes
```

</TabItem>
<TabItem value="pnpm">

```sh
pnpm create wdio@latest . --yes
```

</TabItem>
<TabItem value="bun">

```sh
bun create wdio@latest . --yes
```

</TabItem>
</Tabs>

### الإجابة على أسئلة المعالج باستخدام العلامات (flags) {#answer-the-wizard-with-flags}

لكل سؤال في المعالج علامة مقابلة في سطر الأوامر. تجيب العلامة على سؤالها، ولا يسأل المعالج إلا عن الباقي. وعند استخدامها مع `--yes`، يستخدم المعالج القيم الافتراضية للباقي ولا يطرح أي سؤال أبدًا، وهذا ما يحتاجه وكيل البرمجة أو مهمة CI:

```sh
# Cucumber بلغة JavaScript، مع المُبلِّغين spec و JUnit
npm init wdio@latest . -- --yes --framework cucumber --no-typescript --reporters spec,junit

# Firefox و Edge بدلًا من Chrome
npm init wdio@latest . -- --yes --browsers firefox,edge

# تطبيق Android مع Appium
npm init wdio@latest . -- --yes --mobile-environment android

# اختبارات مكونات React
npm init wdio@latest . -- --yes --runner component --preset react

# اكتب ملف التكوين، لكن ثبّت الاعتماديات بنفسك
npm init wdio@latest . -- --yes --no-npm-install
```

مع Yarn و pnpm و bun، مرّر العلامات بدون الفاصل `--`، على سبيل المثال `pnpm create wdio@latest . --yes --framework cucumber`.

العلامات الأكثر شيوعًا:

| العلامة | القيم |
| --- | --- |
| `--runner` | `e2e` (افتراضي)، `component`، `desktop`، `vscode`، `roku` |
| `--framework` | `mocha` (افتراضي)، `jasmine`، `cucumber`، `vitest`، `serenity-mocha`، `serenity-jasmine`، `serenity-cucumber` |
| `--typescript` / `--no-typescript` | TypeScript هو الافتراضي عندما يحتوي المشروع على `tsconfig.json` |
| `--browsers` | قائمة مفصولة بفواصل من `chrome` (افتراضي)، `firefox`، `safari`، `edge` |
| `--mobile-environment` | `android`، `ios` |
| `--backend` | `local` (افتراضي)، `saucelabs`، `browserstack`، `experitest`، `grid`، `other` |
| `--preset` | `lit`، `vue`، `svelte`، `solid`، `stencil`، `react`، `preact`، `other`، مع `--runner component` |
| `--desktop-framework` | `electron`، `tauri`، `dioxus`، `macos`، مع `--runner desktop` |
| `--reporters`، `--services`، `--plugins` | أسماء مختصرة مفصولة بفواصل، على سبيل المثال `--reporters spec,junit --services visual` |
| `--agent-support` / `--no-agent-support` | كتابة قسم `AGENTS.md` ومهارة `wdio-session` (مفعّل افتراضيًا) |
| `--npm-install` / `--no-npm-install` | تثبيت الاعتماديات (مفعّل افتراضيًا) |

يعرض الأمر `npm init wdio@latest -- --help` كل علامة، والقيم التي تقبلها، والسؤال الذي تجيب عنه. تأخذ العلامات المنطقية (Boolean) البادئة `--no-`. تعمل العلامات نفسها مع `npx wdio config`.

يتحقق المعالج من كل علامة مقابل إعدادك. أي قيمة غير معروفة، أو علامة لسؤال لن يطرحه، أو قيمة لن يعرضها لإعدادك، تؤدي إلى إيقافه برمز الخروج 2 قبل أن يكتب أي ملف:

```
Error: --preset does not apply to this setup. UI framework of your components (with --runner component).
```

## تثبيت CLI يدويًا {#install-cli-manually}

يمكنك أيضًا إضافة حزمة CLI إلى مشروعك يدويًا عبر:

```sh
npm i --save-dev @wdio/cli
npx wdio --version # يطبع على سبيل المثال `8.13.10`

# تشغيل معالج التكوين
npx wdio config
```

يوقف pnpm 11 عملية التثبيت مع الخطأ `ERR_PNPM_IGNORED_BUILDS` بسبب سكربتات التثبيت الخاصة بـ `edgedriver` و `geckodriver`. تقوم هذه السكربتات فقط بتنزيل برامج التشغيل مسبقًا، ويقوم WebdriverIO بتنزيل أي برنامج تشغيل مفقود عند بدء الجلسة. لتخطيها، أضفها إلى `allowBuilds` في ملف `pnpm-workspace.yaml` الخاص بك. أو اضبط الإدخال على `true` بدلًا من ذلك للإبقاء على التنزيل المسبق:

```yaml
allowBuilds:
  edgedriver: false
  geckodriver: false
```

## تشغيل الاختبار {#run-test}

يمكنك بدء مجموعة اختباراتك باستخدام الأمر `run` والإشارة إلى ملف تكوين WebdriverIO الذي أنشأته للتو:

```sh
npx wdio run ./wdio.conf.js
```

إذا كنت ترغب في تشغيل ملفات اختبار محددة، يمكنك إضافة المعامل `--spec`:

```sh
npx wdio run ./wdio.conf.js --spec example.e2e.js
```

أو تعريف مجموعات (suites) في ملف التكوين الخاص بك وتشغيل ملفات الاختبار المعرّفة في مجموعة معينة فقط:

```sh
npx wdio run ./wdio.conf.js --suite exampleSuiteName
```

## التشغيل داخل سكربت {#run-in-a-script}

إذا كنت ترغب في استخدام WebdriverIO كمحرك أتمتة في [الوضع المستقل](/docs/setuptypes#standalone-mode) داخل سكربت Node.JS، يمكنك أيضًا تثبيت WebdriverIO مباشرة واستخدامه كحزمة، على سبيل المثال لإنشاء لقطة شاشة لموقع ويب:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fc362f2f8dd823d294b9bb5f92bd5991339d4591/getting-started/run-in-script.js#L2-L19
```

__ملاحظة:__ جميع أوامر WebdriverIO غير متزامنة ويجب التعامل معها بشكل صحيح باستخدام [`async/await`](https://javascript.info/async-await).

## تسجيل الاختبارات {#record-tests}

يوفر WebdriverIO أدوات لمساعدتك على البدء من خلال تسجيل إجراءات الاختبار على الشاشة وإنشاء سكربتات اختبار WebdriverIO تلقائيًا. راجع [تسجيل الاختبارات باستخدام Chrome DevTools Recorder](/docs/record) لمزيد من المعلومات.

## متطلبات النظام {#system-requirements}

ستحتاج إلى تثبيت [Node.js](http://nodejs.org).

- ثبّت على الأقل الإصدار v22.23.4 أو v24.22.1 أو v26.12.1 (أو إصدارًا أحدث من هذه السلاسل). هذه هي الإصدارات الأولى التي تتضمن [مخزن CA المحدَّث](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases) بسبب اختراق شهادة CA الوسيطة الخاصة بـ eMudhra
- الإصدارات المدعومة رسميًا هي فقط الإصدارات التي تُعد أو ستصبح إصدارات LTS

إذا لم يكن Node مثبتًا حاليًا على نظامك، فنقترح استخدام أداة مثل [NVM](https://github.com/creationix/nvm) أو [Volta](https://volta.sh/) للمساعدة في إدارة عدة إصدارات نشطة من Node.js. يُعد NVM خيارًا شائعًا، بينما يُعد Volta أيضًا بديلًا جيدًا.

## شاهد المقدمة {#watch-the-introduction}

<LiteYouTubeEmbed
    id="rA4IFNyW54c"
    title="Getting Started with WebdriverIO"
/>

تتوفر المزيد من مقاطع الفيديو على [قناة YouTube الرسمية](https://youtube.com/@webdriverio).

## الخطوات التالية {#next-steps}

- اختر منصتك: [متصفحات الويب](/docs/platforms/web)، أو [تطبيقات الهاتف المحمول](/docs/platforms/mobile)، أو [تطبيقات سطح المكتب](/docs/platforms/desktop)، أو [الإضافات والمحررات](/docs/platforms/apps-and-extensions)
- تعلّم كيفية [تحديد العناصر](/docs/selectors) وكتابة [التأكيدات](/docs/assertion)
- قم بتكوين مشغّل الاختبارات في [`wdio.conf.ts`](/docs/configurationfile)
- احصل على المساعدة على [Discord](https://discord.webdriver.io)
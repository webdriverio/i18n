---
id: setting-up-webdriverio
title: إعداد WebdriverIO في بيئتك
description: "قم بتهيئة ملف wdio.conf.ts وإمكانيات Appium لتشغيل تطبيق Flutter باستخدام Appium Flutter Driver على Android وiOS."
---

يُعد ملف `wdio.conf.ts` ملف التهيئة الأساسي لأي مشروع WebdriverIO. هنا تحدد مكان تشغيل الاختبارات، وأطر الاختبار المستخدمة، و`capabilities` اللازمة لكي يقوم Appium بتهيئة تطبيق Flutter بشكل صحيح.

:::warning
يعمل `appium-flutter-driver` بشكل مختلف عن برامج التشغيل الأصلية التقليدية (مثل `UiAutomator2` أو `XCUITest`). فهو يتواصل مع امتداد الاختبار الخاص بـ Flutter (`flutter_driver`) عبر بروتوكول مخصص. ولهذا السبب، قد لا تعمل أوامر الأتمتة الأصلية القياسية بالطريقة نفسها، أو قد تتطلب بشكل صارم استخدام `appium-flutter-finder`.

لفهم القيود والأوامر المدعومة وامتدادات البروتوكول بشكل كامل، راجع المستودع الرسمي للأداة: [Appium Flutter Driver على GitHub](https://github.com/appium/appium-flutter-driver).
:::

### تهيئة الإمكانيات (Android وiOS) {#capabilities-configuration-android--ios}

```typescript
export const config: WebdriverIO.Config = {
    // ... إعدادات wdio.conf.ts الأخرى (runner، specs، إلخ)
    

    services: [
        ['appium', {
            // يدير WebdriverIO دورة حياة خادم Appium
            args: {},
            command: 'appium'
        }]
    ],

    capabilities: [
        // ==========================================
        // تهيئة ANDROID
        // ==========================================
        {
            'platformName': 'Android',
            'appium:automationName': 'Flutter', // يفرض الاستخدام الإلزامي لبرنامج تشغيل Flutter
            'appium:deviceName': 'Android_Emulator', // اسم المحاكي الذي قمت بتهيئته أو الجهاز الحقيقي
            // ملاحظة حول المسار (انظر ملاحظة أنظمة التشغيل أدناه)
            'appium:app': './build/app/outputs/flutter-apk/app-debug.apk', 
            'appium:autoGrantPermissions': true
        },
        
        // ==========================================
        // تهيئة IOS (يتطلب macOS)
        // ==========================================
        {
            'platformName': 'iOS',
            'appium:automationName': 'Flutter', // يفرض الاستخدام الإلزامي لبرنامج تشغيل Flutter
            'appium:deviceName': 'iPhone Simulator', // اسم محاكي iOS أو الجهاز الحقيقي
            'appium:platformVersion': '17.2', // غيّره إلى إصدار نظام التشغيل المستهدف
            // ملاحظة حول المسار (انظر ملاحظة أنظمة التشغيل أدناه)
            // استخدم .app لمحاكي iOS، أو .ipa لأجهزة iOS الحقيقية
            'appium:app': './ios/build/Build/Products/Debug-iphonesimulator/Runner.app',
            'appium:noReset': false
        }
    ],

    // ... بقية التهيئة
};
```

### ملاحظات مهمة حول مسارات الملفات (appium:app) {#important-observations-on-file-paths-appium}

يتطلب تحديد مسار التطبيق الثنائي (`.apk` لنظام Android، و`.app` أو `.ipa` لنظام iOS) داخل الخاصية `appium:app` اهتمامًا دقيقًا بحسب نظام التشغيل والبيئة المستهدفة:

- **على Windows**: يستخدم نظام التشغيل الشرطات المائلة العكسية (`\`) لمسارات المجلدات. عند تحديد المسار إلى ملف `.apk` على Windows، تأكد من تهريب الشرطات المائلة العكسية في ملف التهيئة (مثال: `.\\build\\app\\outputs\\flutter-apk\\app-debug.apk`) أو استخدم الشرطات المائلة الأمامية (`/`) بشكل متسق، إذ يحللها Node.js بشكل صحيح.
- **على macOS / Linux**: تُستخدم المسارات القياسية ذات الشرطات المائلة الأمامية (`/`). تذكّر أن إصدارات iOS (`.app` للمحاكي أو `.ipa` للأجهزة الحقيقية) لا يمكن تجميعها إلا داخل بيئات macOS.
- **محاكي iOS مقابل الأجهزة الحقيقية**: استخدم حزم `.app` عند التشغيل على محاكي iOS، وحزم `.ipa` الموقّعة عند التشغيل على أجهزة iOS الفعلية.
- **المسارات المطلقة مقابل النسبية**: يُوصى بشدة باستخدام المسارات النسبية بدءًا من جذر المشروع (باستخدام `./`) لضمان قابلية النقل بين أجهزة التطوير المختلفة وبيئات التكامل المستمر (CI).
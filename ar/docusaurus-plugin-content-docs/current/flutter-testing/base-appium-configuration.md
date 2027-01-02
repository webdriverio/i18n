---
id: base-appium-configuration
title: إعداد Appium الأساسي
description: "قم بتثبيت خدمة Appium وحزمة Flutter finder وتكوين إعداد Appium الأساسي لاختبار تطبيقات Flutter باستخدام WebdriverIO."
---

يستخدم WebdriverIO أداة Appium لتشغيل الاختبارات عبر محاكيات الأجهزة المحمولة (emulators وsimulators) والأجهزة الحقيقية. تتولى `@wdio/appium-service` إدارة دورة حياة خادم Appium تلقائيًا أثناء تنفيذ الاختبارات.

للاطلاع على إعداد Appium العام وخيارات الإمكانيات (capabilities)، راجع [توثيق خدمة Appium](https://webdriver.io/docs/appium-service/).

## تثبيت التبعيات {#installing-dependencies}

لاختبار تطبيقات Flutter، قم بتثبيت خدمة Appium وحزمة Flutter finder:

```bash
npm install --save-dev @wdio/appium-service appium appium-flutter-finder
```

### تثبيت Appium Flutter Driver {#installing-the-appium-flutter-driver}

يمكنك تثبيت Appium Flutter Driver (`appium-flutter-driver`) بإحدى طريقتين:

#### الخيار 1: كتبعية تطوير (موصى به لـ CI/CD) {#option-1-as-a-dev-dependency-recommended-for-cicd}

تضمن إضافة برنامج التشغيل مباشرةً إلى `devDependencies` أن يكون برنامج التشغيل مثبتًا تلقائيًا لدى جميع أعضاء الفريق وفي مسارات CI/CD دون الحاجة إلى خطوات إعداد إضافية:

```bash
npm install --save-dev appium-flutter-driver
```

> يمكنك أيضًا تثبيت جميع الحزم المطلوبة معًا بأمر واحد:
> ```bash
> npm install --save-dev @wdio/appium-service appium appium-flutter-finder appium-flutter-driver
> ```

#### الخيار 2: عبر Appium CLI (إعداد محلي) {#option-2-via-appium-cli-local-setup}

بدلاً من ذلك، يمكنك تثبيت برنامج التشغيل محليًا في بيئة Appium الخاصة بك باستخدام Appium CLI:

```bash
npx appium driver install flutter
```

### نظرة عامة على الحزم {#package-overview}

توفر هذه الحزم ما يلي:
- **`@wdio/appium-service` و`appium`**: تشغيل خادم Appium وإدارته أثناء تنفيذ الاختبارات.
- **`appium-flutter-driver`**: برنامج تشغيل Appium المسؤول عن التواصل مع امتداد الاختبار الخاص بـ Flutter.
- **`appium-flutter-finder`**: مكتبة مساعدة توفر استراتيجيات تحديد مواقع العناصر الخاصة بـ Flutter (`byValueKey` و`byText` و`byTooltip`).
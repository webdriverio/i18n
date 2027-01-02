---
id: writing-tests
title: டெஸ்ட்களை எழுதுதல்
description: "Flutter context-க்கு மாறி, flutter_driver extension மூலம் widgets-உடன் தொடர்புகொண்டு Flutter apps-க்கான WebdriverIO டெஸ்ட்களை எழுதுங்கள்."
---

இந்தப் பகுதி, தானியங்கு டெஸ்ட் சூழ்நிலைகளை உருவாக்குவதற்கான நடைமுறை கட்டமைப்பையும், WebdriverIO-ஐப் பயன்படுத்தி Flutter-இன் உள் component tree-உடன் நேரடியாக எவ்வாறு தொடர்புகொள்வது என்பதையும் விளக்குகிறது.

### Context Switching ஏன் அவசியம்? {#why-is-context-switching-necessary}

Appium உடன் ஒரு automation session-ஐத் தொடங்கும்போது, driver இயக்க முறைமையின் native context-ஐ, அதாவது `NATIVE_APP`-ஐ mapping செய்வதன் மூலம் செயல்பாட்டைத் தொடங்குகிறது. இந்த context, பயன்பாட்டைச் சுற்றியுள்ள native shell-ஐ மட்டுமே பார்க்க முடியும் (எடுத்துக்காட்டாக system status bar அல்லது native Android/iOS dialogs).

Flutter அதன் user interface-ஐ ஒரு தனிமைப்படுத்தப்பட்ட Canvas-க்குள் render செய்வதால், உள் elements `NATIVE_APP` context-க்குள் தெரிவதில்லை. Flutter-இன் test extension-க்கு (`flutter_driver`) நேரடியாக commands அனுப்ப, automation கவனத்தை வெளிப்படையாக `FLUTTER` context-க்கு மாற்ற வேண்டும். இந்த மாற்றம் இல்லாமல், ஒரு Widget-ஐக் கண்டறியும் எந்த முயற்சியும் element not found பிழையில் முடியும்.

:::tip சிறந்த நடைமுறை: எப்போதும் `beforeEach`-இல் Context-ஐ மாற்றுங்கள்
ஒவ்வொரு test file-இலும் `beforeEach` hook-இல் `await driver.switchContext('FLUTTER')`-ஐச் சேர்ப்பது பரிந்துரைக்கப்படும் சிறந்த நடைமுறையாகும். முந்தைய டெஸ்ட் `NATIVE_APP`-க்கு மாறியிருந்தால் (எ.கா., OS permission dialogs-ஐக் கையாள) அல்லது ஒரு session செயலில் உள்ள context-ஐ reset செய்தால் ஏற்படக்கூடிய flakiness அல்லது state leakage-ஐத் தவிர்த்து, ஒவ்வொரு டெஸ்டும் `FLUTTER` context-இல் இயங்கத் தொடங்குவதை இது உறுதிசெய்கிறது.
:::

### `appium-flutter-finder` ஏன் அவசியம்? {#why-is-appium-flutter-finder-necessary}

`$('~selector')` அல்லது `$('#id')` போன்ற பாரம்பரிய WebdriverIO selectors, Web அல்லது mobile native interfaces-க்கான உத்திகளைப் பயன்படுத்தி (resource IDs அல்லது XPath போன்றவை) elements-ஐக் கண்டறிய வடிவமைக்கப்பட்டுள்ளன.

Flutter அதன் சொந்த உள் elements-ஐ நிர்வகிக்கிறது மற்றும் தனியுரிமை தேடல் முறைகளைப் (`byValueKey`, `byText`, `byType` போன்றவை) பயன்படுத்துகிறது. `appium-flutter-finder` library ஒரு மொழிபெயர்ப்பாளராகச் செயல்படுவதால் அது அவசியமாகிறது: இது இந்த Flutter-க்குரிய locator உத்திகளை, `appium-flutter-driver` Dart Virtual Machine (VM)-க்குள் புரிந்துகொண்டு இயக்கக்கூடிய serialized வடிவத்தில் (Base64/JSON) வெளிப்படுத்துகிறது.

### நடைமுறை டெஸ்ட் எடுத்துக்காட்டுகள் {#practical-test-examples}

widgets-ஐக் கண்டறிய `appium-flutter-finder`-ஐப் பயன்படுத்தி, `driver.execute('flutter:<command>')` மூலம் இயக்கப்படும் நேரடி extension commands-உடன் இணைத்து, பொதுவான சூழ்நிலைகளை நாங்கள் ஆவணப்படுத்துகிறோம்.

:::info Flutter Driver Extension Commands & Finders
`appium-flutter-driver` Flutter பயன்பாடுகளுடன் தொடர்புகொள்வதற்கான சிறப்பு commands-ஐ வழங்குகிறது, அவற்றில் சில:
- `flutter:waitFor`: ஒரு widget தெரியும் வரை காத்திருக்கிறது.
- `flutter:waitForAbsent`: ஒரு widget மறையும் வரை காத்திருக்கிறது.
- `flutter:scroll` / `flutter:scrollIntoView` / `flutter:scrollUntilVisible`: scroll செய்யக்கூடிய views-க்குள் scrolling-ஐக் கையாளுகிறது.
- `flutter:setTextEntryEmulation`: text input நடத்தையை உள்ளமைக்கிறது.

கிடைக்கக்கூடிய commands, parameters மற்றும் return types-இன் முழுப் பட்டியலுக்கு, [Appium Flutter Driver Commands Documentation](https://github.com/appium/appium-flutter-driver#commands), [Node.js Finder source code](https://github.com/appium/appium-flutter-driver/tree/main/finder/nodejs) மற்றும் [npm-இல் appium-flutter-finder](https://www.npmjs.com/package/appium-flutter-finder) ஆகியவற்றைப் பார்க்கவும்.
:::

### எடுத்துக்காட்டு A — எளிய தொடர்பு (Counter flow) {#example-a--simple-interaction-counter-flow}

```typescript
// counter.spec.ts
import find from 'appium-flutter-finder';

describe('Flutter Counter Flow', () => {

    beforeEach(async () => {
        await driver.switchContext('FLUTTER');
    });

    it('The counter should be successfully incremented by clicking the button.', async () => {
        const incrementButton = find.byTooltip('Increment');
        const counterText = find.byValueKey('counter_text');

        const initialValue = await driver.getElementText(counterText);
        expect(initialValue).toBe('0');

        await driver.elementClick(incrementButton);

        const finalValue = await driver.getElementText(counterText);
        expect(finalValue).toBe('1');
    });
});
```

### எடுத்துக்காட்டு B — நிலையான Navigation (Timeouts-ஐத் தவிர்த்தல்) {#example-b--stable-navigation-avoiding-timeouts}

```typescript
// redirects.spec.ts
import find from 'appium-flutter-finder';

describe('Flutter Redirects Flow', () => {

    beforeEach(async () => {
        await driver.switchContext('FLUTTER');
    });

    it('The user should be able to navigate between the Redirect Example views and back to the first view.', async () => {
        const buttonGoToRedirectExampleTwoView = find.byValueKey('redirect_example_two_button');
        await driver.elementClick(buttonGoToRedirectExampleTwoView);

        const redirectExampleTwoBody = find.byValueKey('redirect_example_two_body');
        await driver.execute('flutter:waitFor', redirectExampleTwoBody);
        const textRedirectExampleTwoBody = await driver.getElementText(redirectExampleTwoBody);
        expect(textRedirectExampleTwoBody).toBe('This is the Redirect Example Two View');

        const buttonGoBackToRedirectExampleView = find.byValueKey('redirect_example_two_back_button');
        await driver.elementClick(buttonGoBackToRedirectExampleView);

        const redirectExampleBody = find.byValueKey('redirect_example_body');
        await driver.execute('flutter:waitFor', redirectExampleBody);
        const textRedirectExampleBody = await driver.getElementText(redirectExampleBody);
        expect(textRedirectExampleBody).toBe('This is the Redirect Example View');
    });
});
```

### எடுத்துக்காட்டு C — Contexts-ஐ மாற்றுதல் (Native OS Dialogs & Permissions) {#example-c--switching-contexts-native-os-dialogs--permissions}

```typescript
// native_dialog_context.spec.ts
import find from 'appium-flutter-finder';

describe('Flutter & Native Context Switching Flow', () => {
    beforeEach(async () => {
        await driver.switchContext('FLUTTER');
    });

    it('The user should trigger a native dialog, interact with OS controls, and return to Flutter context.', async () => {
        // 1. FLUTTER context-இல்: OS-நிலை permission அல்லது alert dialog-ஐத் தூண்டும் widget-ஐ click செய்யவும்
        const buttonRequestPermission = find.byValueKey('request_permission_button');
        await driver.elementClick(buttonRequestPermission);

        // 2. OS dialog-உடன் தொடர்புகொள்ள NATIVE_APP context-க்கு மாறவும்
        await driver.switchContext('NATIVE_APP');

        // நிலையான WebdriverIO selectors-ஐப் பயன்படுத்தி native button-ஐக் கண்டறிந்து click செய்யவும்
        const nativeAllowButton = await $('//*[@text="Allow" or @text="While using the app" or @label="Allow"]');
        await nativeAllowButton.waitForDisplayed();
        await nativeAllowButton.click();

        // 3. Flutter widgets-ஐத் தொடர்ந்து சரிபார்க்க மீண்டும் FLUTTER context-க்கு மாறவும்
        await driver.switchContext('FLUTTER');

        const permissionStatusText = find.byValueKey('permission_status_text');
        await driver.execute('flutter:waitFor', permissionStatusText);
        const status = await driver.getElementText(permissionStatusText);
        expect(status).toBe('Permission Granted');
    });
});
```

## Build மற்றும் Execution Flow {#build-and-execution-flow}

உங்கள் சமீபத்திய Dart code மற்றும் Key மாற்றங்கள் டெஸ்ட்களுக்குத் தெரிவதை உறுதிசெய்ய, எப்போதும் இந்தப் படிகளைப் பின்பற்றவும்:

```bash
flutter build apk -t lib/main_e2e.dart --debug
npx wdio run wdio.conf.ts
```

code எடுத்துக்காட்டுகளை repository-இல் காணலாம்: https://github.com/webdriverio/appium-boilerplate
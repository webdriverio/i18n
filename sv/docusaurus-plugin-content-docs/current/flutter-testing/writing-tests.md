---
id: writing-tests
title: Skriva tester
description: "Skriv WebdriverIO-tester för Flutter-appar genom att växla till Flutter-kontexten och interagera med widgets via tillägget flutter_driver."
---

Det här avsnittet beskriver den praktiska strukturen för att skapa automatiserade testscenarier och hur du interagerar direkt med Flutters interna komponentträd med hjälp av WebdriverIO.

### Varför är kontextväxling nödvändig? {#why-is-context-switching-necessary}

När en automationssession startas med Appium börjar drivrutinen med att mappa operativsystemets native-kontext, som kallas `NATIVE_APP`. Denna kontext kan endast se det native-skal som omsluter applikationen (till exempel systemets statusfält eller native Android/iOS-dialoger).

Eftersom Flutter renderar sitt användargränssnitt inuti en isolerad Canvas är de interna elementen osynliga i `NATIVE_APP`-kontexten. För att skicka kommandon direkt till Flutters testtillägg (`flutter_driver`) måste vi uttryckligen växla automationsfokus till `FLUTTER`-kontexten. Utan denna växling kommer varje försök att hitta en Widget att resultera i ett felmeddelande om att elementet inte hittades.

:::tip Bästa praxis: Växla alltid kontext i `beforeEach`
Det är rekommenderad bästa praxis att inkludera `await driver.switchContext('FLUTTER')` i en `beforeEach`-hook i varje testfil. Detta säkerställer att varje test startar i `FLUTTER`-kontexten, vilket förhindrar instabilitet eller tillståndsläckage om ett tidigare test växlade till `NATIVE_APP` (t.ex. för att hantera behörighetsdialoger i operativsystemet) eller om en session återställer den aktiva kontexten.
:::

### Varför är `appium-flutter-finder` nödvändig? {#why-is-appium-flutter-finder-necessary}

Traditionella WebdriverIO-selektorer, som `$('~selector')` eller `$('#id')`, är utformade för att hitta element med strategier avsedda för webb- eller mobila native-gränssnitt (till exempel resurs-ID:n eller XPath).

Flutter hanterar sina egna interna element och använder egna sökmetoder (som `byValueKey`, `byText`, `byType`). Biblioteket `appium-flutter-finder` behövs eftersom det fungerar som en översättare: det exponerar dessa Flutter-specifika lokaliseringsstrategier i ett serialiserat format (Base64/JSON) som `appium-flutter-driver` kan tolka och köra inuti Dart Virtual Machine (VM).

### Praktiska testexempel {#practical-test-examples}

Vi dokumenterar vanliga scenarier där `appium-flutter-finder` används för att hitta widgets, i kombination med direkta tilläggskommandon som körs via `driver.execute('flutter:<command>')`.

:::info Kommandon och finders i Flutter Driver-tillägget
`appium-flutter-driver` tillhandahåller specialiserade kommandon för att interagera med Flutter-applikationer, bland annat:
- `flutter:waitFor`: Väntar på att en widget ska bli synlig.
- `flutter:waitForAbsent`: Väntar på att en widget ska försvinna.
- `flutter:scroll` / `flutter:scrollIntoView` / `flutter:scrollUntilVisible`: Hanterar scrollning i scrollbara vyer.
- `flutter:setTextEntryEmulation`: Konfigurerar beteendet för textinmatning.

För en fullständig lista över tillgängliga kommandon, parametrar och returtyper, se [Appium Flutter Driver Commands Documentation](https://github.com/appium/appium-flutter-driver#commands), [källkoden för Node.js Finder](https://github.com/appium/appium-flutter-driver/tree/main/finder/nodejs) och [appium-flutter-finder på npm](https://www.npmjs.com/package/appium-flutter-finder).
:::

### Exempel A — Enkel interaktion (räknarflöde) {#example-a--simple-interaction-counter-flow}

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

### Exempel B — Stabil navigering (undvika timeouts) {#example-b--stable-navigation-avoiding-timeouts}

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

### Exempel C — Växla kontexter (native OS-dialoger och behörigheter) {#example-c--switching-contexts-native-os-dialogs--permissions}

```typescript
// native_dialog_context.spec.ts
import find from 'appium-flutter-finder';

describe('Flutter & Native Context Switching Flow', () => {
    beforeEach(async () => {
        await driver.switchContext('FLUTTER');
    });

    it('The user should trigger a native dialog, interact with OS controls, and return to Flutter context.', async () => {
        // 1. I FLUTTER-kontexten: klicka på en widget som utlöser en behörighets- eller varningsdialog på OS-nivå
        const buttonRequestPermission = find.byValueKey('request_permission_button');
        await driver.elementClick(buttonRequestPermission);

        // 2. Växla till NATIVE_APP-kontexten för att interagera med OS-dialogen
        await driver.switchContext('NATIVE_APP');

        // Hitta och klicka på den native knappen med standardselektorer i WebdriverIO
        const nativeAllowButton = await $('//*[@text="Allow" or @text="While using the app" or @label="Allow"]');
        await nativeAllowButton.waitForDisplayed();
        await nativeAllowButton.click();

        // 3. Växla tillbaka till FLUTTER-kontexten för att fortsätta verifiera Flutter-widgets
        await driver.switchContext('FLUTTER');

        const permissionStatusText = find.byValueKey('permission_status_text');
        await driver.execute('flutter:waitFor', permissionStatusText);
        const status = await driver.getElementText(permissionStatusText);
        expect(status).toBe('Permission Granted');
    });
});
```

## Bygg- och körflöde {#build-and-execution-flow}

För att säkerställa att dina senaste ändringar i Dart-koden och dina Keys syns för testerna, följ alltid dessa steg:

```bash
flutter build apk -t lib/main_e2e.dart --debug
npx wdio run wdio.conf.ts
```

Du hittar kodexemplen i repositoryt: https://github.com/webdriverio/appium-boilerplate
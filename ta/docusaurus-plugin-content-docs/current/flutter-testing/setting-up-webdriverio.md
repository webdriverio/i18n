---
id: setting-up-webdriverio
title: உங்கள் சூழலில் WebdriverIO-ஐ அமைத்தல்
description: "Android மற்றும் iOS-இல் Appium Flutter Driver மூலம் Flutter செயலியைத் தொடங்க wdio.conf.ts மற்றும் Appium capabilities-ஐ உள்ளமைக்கவும்."
---

`wdio.conf.ts` கோப்பு எந்தவொரு WebdriverIO திட்டத்தின் மைய உள்ளமைவுக் கோப்பாகும். சோதனைகள் எங்கே இயங்குகின்றன, எந்த சோதனை frameworks-ஐப் பயன்படுத்த வேண்டும், மற்றும் Appium, Flutter செயலியைச் சரியாகத் தொடங்குவதற்குத் தேவையான `capabilities` ஆகியவற்றை இங்கேதான் வரையறுக்கிறீர்கள்.

:::warning
`appium-flutter-driver` பாரம்பரிய native drivers-இலிருந்து (`UiAutomator2` அல்லது `XCUITest` போன்றவை) வேறுபட்டு இயங்குகிறது. இது தனிப்பயனாக்கப்பட்ட ஒரு protocol மூலம் Flutter-இன் test extension (`flutter_driver`) உடன் தொடர்பு கொள்கிறது. இதன் காரணமாக, நிலையான native automation கட்டளைகள் அதே முறையில் வேலை செய்யாமல் போகலாம் அல்லது `appium-flutter-finder`-ஐப் பயன்படுத்துவது கட்டாயமாகத் தேவைப்படலாம்.

வரம்புகள், ஆதரிக்கப்படும் கட்டளைகள் மற்றும் protocol extensions ஆகியவற்றை முழுமையாகப் புரிந்துகொள்ள, இந்தக் கருவியின் அதிகாரப்பூர்வ repository-ஐப் பார்க்கவும்: [Appium Flutter Driver on GitHub](https://github.com/appium/appium-flutter-driver).
:::

### Capabilities உள்ளமைவு (Android & iOS) {#capabilities-configuration-android--ios}

```typescript
export const config: WebdriverIO.Config = {
    // ... பிற wdio.conf.ts உள்ளமைவுகள் (runner, specs, போன்றவை)
    

    services: [
        ['appium', {
            // WebdriverIO, Appium server-இன் வாழ்க்கைச் சுழற்சியை நிர்வகிக்கிறது
            args: {},
            command: 'appium'
        }]
    ],

    capabilities: [
        // ==========================================
        // ANDROID உள்ளமைவு
        // ==========================================
        {
            'platformName': 'Android',
            'appium:automationName': 'Flutter', // Flutter driver-ஐக் கட்டாயமாகப் பயன்படுத்த அமைக்கிறது
            'appium:deviceName': 'Android_Emulator', // நீங்கள் உள்ளமைத்த emulator அல்லது உண்மையான சாதனத்தின் பெயர்
            // PATH குறிப்பு (கீழே உள்ள இயக்க முறைமைகள் குறிப்பைப் பார்க்கவும்)
            'appium:app': './build/app/outputs/flutter-apk/app-debug.apk', 
            'appium:autoGrantPermissions': true
        },
        
        // ==========================================
        // IOS உள்ளமைவு (macOS தேவை)
        // ==========================================
        {
            'platformName': 'iOS',
            'appium:automationName': 'Flutter', // Flutter driver-ஐக் கட்டாயமாகப் பயன்படுத்த அமைக்கிறது
            'appium:deviceName': 'iPhone Simulator', // iOS simulator அல்லது உண்மையான சாதனத்தின் பெயர்
            'appium:platformVersion': '17.2', // உங்கள் இலக்கு OS பதிப்புக்கு மாற்றவும்
            // PATH குறிப்பு (கீழே உள்ள இயக்க முறைமைகள் குறிப்பைப் பார்க்கவும்)
            // iOS Simulator-க்கு .app-ஐயும், உண்மையான iOS சாதனங்களுக்கு .ipa-ஐயும் பயன்படுத்தவும்
            'appium:app': './ios/build/Build/Products/Debug-iphonesimulator/Runner.app',
            'appium:noReset': false
        }
    ],

    // ... மீதமுள்ள உள்ளமைவு
};
```

### கோப்பு பாதைகள் (appium:app) பற்றிய முக்கியக் குறிப்புகள் {#important-observations-on-file-paths-appium}

`appium:app` property-க்குள் binary செயலியின் பாதையை (Android-க்கு `.apk`, iOS-க்கு `.app` அல்லது `.ipa`) வரையறுப்பதற்கு, இயக்க முறைமை மற்றும் இலக்குச் சூழலைப் பொறுத்து கவனமாகச் செயல்பட வேண்டும்:

- **Windows-இல்**: இந்த இயக்க முறைமை directory பாதைகளுக்கு backslashes (`\`) பயன்படுத்துகிறது. Windows-இல் உங்கள் `.apk` கோப்புக்கான பாதையைக் குறிப்பிடும்போது, உங்கள் உள்ளமைவுக் கோப்பில் backslashes-ஐ escape செய்வதை உறுதிசெய்யவும் (எ.கா., `.\\build\\app\\outputs\\flutter-apk\\app-debug.apk`) அல்லது Node.js மூலம் சரியாகப் பகுப்பாய்வு செய்யப்படும் forward slashes (`/`)-ஐ சீராகப் பயன்படுத்தவும்.
- **macOS / Linux-இல்**: forward slashes (`/`) கொண்ட நிலையான பாதைகள் பயன்படுத்தப்படுகின்றன. iOS builds (Simulator-க்கு `.app` அல்லது உண்மையான சாதனங்களுக்கு `.ipa`) macOS சூழல்களில் மட்டுமே compile செய்ய முடியும் என்பதை நினைவில் கொள்ளுங்கள்.
- **iOS Simulator vs உண்மையான சாதனங்கள்**: iOS Simulator-இல் இயக்கும்போது `.app` bundles-ஐயும், உண்மையான iOS சாதனங்களில் இயக்கும்போது கையொப்பமிடப்பட்ட `.ipa` packages-ஐயும் பயன்படுத்தவும்.
- **Absolute vs Relative பாதைகள்**: வெவ்வேறு development இயந்திரங்கள் மற்றும் Continuous Integration (CI) சூழல்களுக்கு இடையே portability-ஐ உறுதிசெய்ய, project root-இலிருந்து தொடங்கும் relative பாதைகளை (`./` பயன்படுத்தி) பயன்படுத்துவது மிகவும் பரிந்துரைக்கப்படுகிறது.
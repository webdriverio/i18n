---
id: base-appium-configuration
title: அடிப்படை Appium கட்டமைப்பு
description: "WebdriverIO மூலம் Flutter செயலிகளைச் சோதிக்க Appium சேவை மற்றும் Flutter finder தொகுப்பை நிறுவி, அடிப்படை Appium அமைப்பைக் கட்டமைக்கவும்."
---

மொபைல் எமுலேட்டர்கள், சிமுலேட்டர்கள் மற்றும் உண்மையான சாதனங்களில் சோதனைகளை இயக்க WebdriverIO, Appium-ஐப் பயன்படுத்துகிறது. சோதனை இயக்கத்தின் போது `@wdio/appium-service` Appium சர்வரின் வாழ்க்கைச் சுழற்சியைத் தானாகவே நிர்வகிக்கிறது.

பொதுவான Appium அமைப்பு மற்றும் capability விருப்பங்களுக்கு, [Appium Service ஆவணத்தைப்](https://webdriver.io/docs/appium-service/) பார்க்கவும்.

## சார்புகளை நிறுவுதல் {#installing-dependencies}

Flutter செயலிகளைச் சோதிக்க, Appium சேவை மற்றும் Flutter finder தொகுப்பை நிறுவவும்:

```bash
npm install --save-dev @wdio/appium-service appium appium-flutter-finder
```

### Appium Flutter Driver-ஐ நிறுவுதல் {#installing-the-appium-flutter-driver}

Appium Flutter Driver-ஐ (`appium-flutter-driver`) இரண்டு வழிகளில் ஏதேனும் ஒன்றில் நிறுவலாம்:

#### விருப்பம் 1: Dev Dependency ஆக (CI/CD-க்குப் பரிந்துரைக்கப்படுகிறது) {#option-1-as-a-dev-dependency-recommended-for-cicd}

டிரைவரை நேரடியாக உங்கள் `devDependencies`-இல் சேர்ப்பதன் மூலம், கூடுதல் அமைப்புப் படிகள் எதுவும் தேவையில்லாமல் அனைத்து குழு உறுப்பினர்களுக்கும் CI/CD பைப்லைன்களுக்கும் டிரைவர் தானாகவே நிறுவப்படுவது உறுதி செய்யப்படுகிறது:

```bash
npm install --save-dev appium-flutter-driver
```

> தேவையான அனைத்து தொகுப்புகளையும் ஒரே கட்டளையில் ஒன்றாகவும் நிறுவலாம்:
> ```bash
> npm install --save-dev @wdio/appium-service appium appium-flutter-finder appium-flutter-driver
> ```

#### விருப்பம் 2: Appium CLI வழியாக (உள்ளூர் அமைப்பு) {#option-2-via-appium-cli-local-setup}

மாற்றாக, Appium CLI-ஐப் பயன்படுத்தி டிரைவரை உங்கள் Appium சூழலில் உள்ளூரில் நிறுவலாம்:

```bash
npx appium driver install flutter
```

### தொகுப்பு கண்ணோட்டம் {#package-overview}

இந்தத் தொகுப்புகள் வழங்குபவை:
- **`@wdio/appium-service` & `appium`**: சோதனை இயக்கங்களின் போது Appium சர்வரைத் தொடங்கி நிர்வகிக்கிறது.
- **`appium-flutter-driver`**: Flutter-இன் test extension-உடன் தொடர்புகொள்வதற்குப் பொறுப்பான Appium டிரைவர்.
- **`appium-flutter-finder`**: Flutter-க்கே உரிய locator உத்திகளை (`byValueKey`, `byText`, `byTooltip`) வழங்கும் உதவி நூலகம்.
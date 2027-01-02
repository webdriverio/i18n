---
id: introduction
title: அறிமுகம்
description: "WebdriverIO, Appium மற்றும் Appium Flutter Driver ஆகியவற்றைப் பயன்படுத்தி Android மற்றும் iOS-இல் Flutter செயலிகளின் end-to-end சோதனை பற்றிய ஒரு கண்ணோட்டத்தைப் பெறுங்கள்."
---

**WebdriverIO** மற்றும் **Appium** ஆகியவற்றைப் பயன்படுத்தி **Flutter** செயலிகளுக்கான End-to-End (E2E) சோதனைகளை உள்ளமைத்தல், கட்டமைத்தல் மற்றும் இயக்குதல் ஆகியவற்றை இந்த வழிகாட்டி விளக்குகிறது.

WebdriverIO என்பது WebDriver மற்றும் Appium நெறிமுறைகளுக்கான இயல்பான ஆதரவுடன் கூடிய Node.js அடிப்படையிலான சோதனை கட்டமைப்பை வழங்குகிறது. இது Android மற்றும் iOS இரண்டிலும் Flutter செயலிகளைத் தானியக்கமாக்க உங்களை அனுமதிக்கிறது.

---

### கட்டமைப்புச் சவால்: Flutter ஏன் வேறுபட்டது {#the-architectural-challenge-why-flutter-is-different}

நிலையான native மொபைல் செயலிகளை (Android-இல் Kotlin/Java அல்லது iOS-இல் Swift/Objective-C) தானியக்கமாக்கும்போது, Appium drivers (Android-க்கு `UiAutomator2`, iOS-க்கு `XCUITest`) இயக்க முறைமையின் native accessibility tree-ஐ வினவுவதன் மூலம் செயலியை ஆய்வு செய்வதற்கும் அதனுடன் தொடர்புகொள்வதற்குமான அணுகல் புள்ளியாகச் செயல்படுகின்றன. இந்த drivers இயக்க முறைமை நிலை UI கூறுகளை (buttons, inputs, labels) படித்து, ID, Accessibility ID அல்லது XPath போன்ற நிலையான locator உத்திகளைப் பயன்படுத்தி அவற்றை ஆய்வுக் கருவிகளுக்கும் சோதனை scripts-க்கும் வெளிப்படுத்துகின்றன.

Flutter வேறு விதமாகச் செயல்படுகிறது:

Flutter இயக்க முறைமையின் native UI கூறுகளைப் பயன்படுத்துவதில்லை. அதற்குப் பதிலாக, உள்ளக graphics engine மூலம் render செய்யப்படும் ஒரு canvas-இல் தனது UI-ஐ நேரடியாக render செய்கிறது. இந்தக் கட்டமைப்பு தனது சொந்த widgets-ஐ pixel-by-pixel ஆக வரைகிறது.

#### பாரம்பரிய தானியக்கத்தின் மீதான தாக்கம் {#impact-on-traditional-automation}
நிலையான native drivers மற்றும் inspectors-க்கு, ஒரு Flutter செயலி பெரும்பாலும் ஒற்றை graphic மேற்பரப்பாகவே தோன்றும். உள்ளக widgets (buttons அல்லது text fields போன்றவை) இயல்பாக OS accessibility tree-இல் இருப்பதில்லை. இதன் விளைவாக, நிலையான native locator உத்திகளால் உள்ளக Flutter widgets-உடன் நேரடியாகத் தொடர்புகொள்ள முடியாது.

---

### WebdriverIO மற்றும் Appium Flutter-ஐ எவ்வாறு கையாளுகின்றன {#how-webdriverio-and-appium-handle-flutter}

Flutter-இன் உள்ளக widget tree-உடன் தொடர்புகொள்ளத் தேவையான கருவிகளை WebdriverIO மற்றும் Appium வழங்குகின்றன, ஆனால் உங்கள் திட்டத்திற்குப் பொருத்தமான driver மற்றும் locator நீட்டிப்புகளை நீங்கள் நிறுவி உள்ளமைக்க வேண்டும்.

[Appium Flutter Driver](https://github.com/appium/appium-flutter-driver)-ஐப் பயன்படுத்துவதன் மூலம், Appium ஆனது Flutter-இன் சோதனை நீட்டிப்புடன் (`flutter_driver`) இணைகிறது. இது Flutter-க்கே உரிய locator உத்திகளுக்கான (Finders) அணுகலை உங்களுக்கு வழங்குகிறது, அவற்றில் அடங்குபவை:

* `byValueKey`: Flutter code-இல் உள்ள வெளிப்படையான `Key` மூலம் widgets-ஐக் கண்டறிகிறது.
* `byText`: காணக்கூடிய உரை உள்ளடக்கத்தின் மூலம் widgets-ஐக் கண்டறிகிறது.
* `byTooltip`: widgets-இன் tooltip உரை மூலம் அவற்றைக் கண்டறிகிறது.

பின்வரும் பிரிவுகள் முன்தேவைகள், சூழல் அமைப்பு மற்றும் உங்கள் முதல் சோதனைத் தொகுப்பை எழுதுதல் ஆகியவற்றை விளக்குகின்றன.
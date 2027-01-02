---
id: network-logs
title: நெட்வொர்க் பதிவுகள்
description: "API அழைப்புகள், payloads மற்றும் மெதுவான requests-ஐ debug செய்ய, ஒரு சோதனையின் போது DevTools கைப்பற்றும் ஒவ்வொரு HTTP request மற்றும் response-ஐயும் ஆய்வு செய்யுங்கள்."
---

உங்கள் சோதனைகளின் போது நடைபெறும் அனைத்து நெட்வொர்க் செயல்பாடுகளையும் கண்காணித்து ஆய்வு செய்யுங்கள். DevTools ஒவ்வொரு HTTP request மற்றும் response-ஐயும் கைப்பற்றுகிறது, இதனால் API அழைப்புகள், resource ஏற்றுதல் மற்றும் நெட்வொர்க் நேரம் ஆகியவற்றின் மீது உங்களுக்கு முழுமையான பார்வை கிடைக்கிறது - browser DevTools போலவே.

**எவை கைப்பற்றப்படுகின்றன:**
- **Request விவரங்கள்** - URL, method, headers, query parameters, request body
- **Response தரவு** - Status code, response headers, response body, நேரம்
- **Resource வகைகள்** - XHR/Fetch requests, scripts, stylesheets, images மற்றும் பல
- **செயல்திறன் அளவீடுகள்** - Request நேரம், கால அளவு மற்றும் network waterfall

API சிக்கல்களை debug செய்வதற்கும், மெதுவான requests-ஐக் கண்டறிவதற்கும், data payloads-ஐ சரிபார்ப்பதற்கும், சோதனைகளின் போது உங்கள் application-இன் நெட்வொர்க் நடத்தையைப் புரிந்துகொள்வதற்கும் இது மிகவும் மதிப்புமிக்கது.

## இன்னும் காத்திருக்கும் Requests {#requests-still-waiting}

Browser ஒரு request-ஐ அனுப்பும்போது அது பட்டியலில் சேர்க்கப்படுகிறது, பதில் வந்தவுடன் அதன் வரிசை நிறைவு செய்யப்படுகிறது. சோதனை முடியும்போதும் இன்னும் காத்திருக்கும் ஒரு request, உதாரணமாக சோதனை timeout ஆன ஒரு மெதுவான API, dashboard-இலும் மீண்டும் திறக்கப்பட்ட trace-இலும் status இல்லாமல் பட்டியலில் இருக்கும், இதனால் அது அனுப்பப்பட்டது என்பதை trace காட்டுகிறது. Browser கைவிட்ட ஒரு request அதன் பிழையுடன் failed என பட்டியலிடப்படுகிறது; இன்னும் காத்திருக்கும் request-க்கு அத்தகைய பிழை ஒருபோதும் இருக்காது.

Nightwatch-இல் அதன் `bidi` option இல்லாமல், Chrome performance log-ஐப் படிக்கும்போது ஒரு request தொடங்கியதைக் காட்டியவுடன் அது பட்டியலிடப்படுகிறது, அது முடிந்ததைக் காட்டும் வாசிப்பில் அதன் வரிசை நிறைவு செய்யப்படுகிறது. பக்கத்தின் சொந்த Resource Timing மட்டுமே tab-ஐ நிரப்பும் இடங்களில் (கீழே காண்க), ஒரு request முடிந்த பிறகே அது தோன்றும்.

## WebDriver BiDi உடன் {#with-webdriver-bidi}

Chrome மற்றும் Firefox sessions ஒவ்வொரு request-ஐயும் WebDriver BiDi மூலம், driver-இன் நேரம், status மற்றும் headers உடன் தெரிவிக்கின்றன. BiDi எந்த bodies-ஐயும் தெரிவிப்பதில்லை, எனவே பக்கம் மேற்கொள்ளும் `fetch` / `XMLHttpRequest` அழைப்பு injected collector-இன் patch மூலமாகவும் பதிவு செய்யப்படுகிறது, மேலும் அதன் BiDi வரிசை அந்த patch படித்த request மற்றும் response bodies-ஐக் கொண்டிருக்கும். ஒவ்வொரு adapter-இலும் request ஒருமுறை மட்டுமே பட்டியலிடப்படுகிறது. Redirect செய்யப்பட்ட அழைப்பு பக்கத்திற்கு ஒரே request ஆகும், ஆனால் ஒவ்வொரு hop-க்கும் ஒரு வரிசை இருக்கும்: அதன் request body அது அனுப்பப்பட்ட வரிசையில் இருக்கும் (redirect அதை மீண்டும் அனுப்பும்போது அடுத்த வரிசையிலும் இருக்கும்: 307 அல்லது 308, அல்லது `POST` தவிர மற்ற எதற்கும் 301 அல்லது 302), மேலும் அதன் response body அது சென்றடைந்த பக்கத்தின் வரிசையில் இருக்கும்.

ஒரு page load அல்லது form submit-இன் வரிசை, அதற்குப் பதிலாக வந்த HTML-ஐயும் கொண்டிருக்கும். BiDi-இன் events ஒருபோதும் body-ஐச் சேர்ப்பதில்லை, எனவே ஒவ்வொரு adapter-உம் attach ஆகும்போது (WebdriverIO `reloadSession`-க்குப் பிறகு மீண்டும்) ஒரு WebDriver BiDi data collector-ஐப் பதிவு செய்து, ஒவ்வொரு பக்கத்தின் response-ஐயும் browser-இலிருந்து, ஒரு பக்கத்திற்கு 10 MiB வரை படிக்கிறது. UTF-8 ஆக வழங்கப்படும் HTML பக்கங்கள் மட்டுமே படிக்கப்படுகின்றன; browser பின்தொடர்ந்த redirect, நேரடியாகத் திறக்கப்பட்ட PDF, scripts, stylesheets மற்றும் images அவற்றின் உள்ளடக்கம் இல்லாமல் பட்டியலிடப்படுகின்றன. Data collectors இல்லாத browser அல்லது client (10-க்கு முந்தைய WebdriverIO) page loads-ஐ முன்பு போலவே பட்டியலிடும்.

## WebDriver BiDi இல்லாமல் {#without-webdriver-bidi}

Safari மற்றும் Appium வழங்கும் ஒவ்வொரு session-உம் (iOS-இல் Safari, Android-இல் Chrome) WebDriver BiDi-ஐ வழங்குவதில்லை, எனவே அங்கு Network tab, DOM-ஐப் பதிவு செய்யும் அதே injected collector மூலம் பக்கத்தாலேயே நிரப்பப்படுகிறது. இது பக்கத்தின் சொந்த இரண்டு மூலங்களைப் பயன்படுத்துகிறது:

- **`fetch` / `XMLHttpRequest` patch**: பக்கம் மேற்கொள்ளும் ஒவ்வொரு அழைப்பும் அதன் method, headers, status மற்றும் body-ஐக் கொண்டிருக்கும்.
- **Resource Timing buffer**: browser மேற்கொண்ட ஒவ்வொரு load-உம் (document, scripts, styles, images, fonts) அதன் நேரக் கட்டங்கள் மற்றும் அளவுடன், மேலும் Chromium-இல் ஒரு status உடன். Collector install ஆகும்போது buffer படிக்கப்படுகிறது, எனவே அது உருவாவதற்கு முன் நடந்த loads-உம் சேர்க்கப்படுகின்றன.

Resource Timing-ஆல் headers அல்லது bodies-ஐப் பார்க்க முடியாது, மேலும் Safari-இல் அது எந்த status-ஐயும் தெரிவிப்பதில்லை. அத்தகைய ஒவ்வொரு வரிசையும் அதன் detail card-இல் இதைக் குறிப்பிடுகிறது, status இல்லாத வரிசை failed அல்லது இன்னும் நடைபெறுகிறது என்பதாக அல்லாமல் unknown என வண்ணமிடப்படுகிறது, மேலும் browser எந்த method-ஐயும் குறிப்பிடாத இடங்களில் method column ஒரு கோட்டைக் காட்டுகிறது. ஒரு trace-இல், வரிசையின் `trace.network` entry `_source: "resource-timing"` மற்றும் கைப்பற்றப்பட்ட `_resourceType`-ஐக் கொண்டிருக்கும், எனவே மீண்டும் திறக்கப்பட்ட trace அதே வரிசையைக் காட்டும். இரண்டு மூலங்களும் பார்த்த ஒரு request ஒருமுறை மட்டுமே பட்டியலிடப்படுகிறது.

BiDi session-ஐ வழங்கும்போது, அதாவது அது வெறும் subscription-ஐ ஏற்றுக்கொண்டது மட்டுமல்லாமல் ஒரு network event-ஐ வழங்கியிருக்கும்போது, ஒவ்வொரு request-உம் ஒருமுறை மட்டுமே பட்டியலிடப்படுவதற்காக Resource Timing வரிசைகள் நீக்கப்படுகின்றன. Nightwatch-இல், Chrome performance log அந்த வரிசைகளை அதனிடம் உள்ள headers மற்றும் status உடன் அதே இடத்தில் மேம்படுத்துகிறது.

ஒரு native app session-க்கு document இல்லை, எனவே இரண்டு மூலங்களும் பொருந்தாது. Session ஒரு Appium 3 server-இல் `appium:intercept: true` என அமைக்கும்போது, அதன் நெட்வொர்க்கை appium-interceptor plugin மூலம் படிக்கலாம்; [Native app network](/docs/devtools/mobile#native-app-network) பார்க்கவும்.

## டெமோ {#demo}

### 🌐 நெட்வொர்க் பதிவுகள் {#-network-logs}
![Network Logs](/img/devtools/network-logs.gif)
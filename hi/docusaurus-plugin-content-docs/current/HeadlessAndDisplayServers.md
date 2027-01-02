---
id: headless-and-display-servers
title: हेडलेस और डिस्प्ले सर्वर
description: Linux CI और कंटेनरों में टेस्टरनर द्वारा शुरू किए गए Weston या Xvfb वर्चुअल डिस्प्ले के साथ headed ब्राउज़र और डेस्कटॉप ऐप्स चलाएँ, जिसमें इसके विकल्प, CI रेसिपी और समस्या निवारण शामिल हैं।
---

Linux पर, जब कोई डिस्प्ले उपलब्ध नहीं होता, तो टेस्टरनर रन के लिए एक वर्चुअल डिस्प्ले सर्वर शुरू करता है: headless मोड में [Weston](https://gitlab.freedesktop.org/wayland/weston), या fallback के रूप में [Xvfb](https://xorg.freedesktop.org/archive/current/doc/man/man1/Xvfb.1.xhtml) (X Virtual Framebuffer)। यह पेज बताता है कि ऐसा कब होता है, इसे कैसे कॉन्फ़िगर करें, और CI तथा Docker में यह कैसे व्यवहार करता है। अधिकांश सेटअप में, आपको केवल अपनी इमेज में Weston या Xvfb इंस्टॉल करने की, या अपने कॉन्फ़िग में `displayServerAutoInstall: true` सेट करने की आवश्यकता होती है।

## वर्चुअल डिस्प्ले बनाम नेटिव headless का उपयोग कब करें {#when-to-use-a-virtual-display-vs-native-headless}

वर्चुअल डिस्प्ले ब्राउज़र और ऐप्स को वहाँ एक स्क्रीन देता है जहाँ कोई स्क्रीन नहीं होती, जैसे CI रनर और कंटेनरों में। इसे तब रखें जब:

- आप डेस्कटॉप ऐप्स का परीक्षण करते हैं, जिन्हें एक वास्तविक विंडो की आवश्यकता होती है।
- आपके टेस्ट को headed ब्राउज़र की आवश्यकता होती है, उदाहरण के लिए दृश्यमान ब्राउज़र के साथ लिए गए स्क्रीनशॉट बेसलाइन से मिलान करने के लिए।
- Chrome `DevToolsActivePort file doesn't exist` या `user data directory is already in use` के साथ शुरू होने में विफल होता है, जैसा कि [समस्या निवारण](#troubleshooting) में बताया गया है।

उन ब्राउज़र टेस्ट के लिए जिन्हें दृश्यमान विंडो की आवश्यकता नहीं है, नेटिव headless मोड, जैसे Chrome का `--headless=new`, कम overhead रखता है। इसके साथ `displayServerEnabled: false` सेट करें, अन्यथा टेस्टरनर फिर भी एक डिस्प्ले सर्वर शुरू करता है। यही तब भी करें जब आपके सभी ब्राउज़र किसी क्लाउड सेवा या रिमोट ग्रिड पर चलते हों, क्योंकि तब किसी भी लोकल चीज़ को डिस्प्ले की आवश्यकता नहीं होती।

## यह कैसे काम करता है {#how-it-works}

टेस्टरनर किसी भी सर्विस के `onPrepare` हुक से पहले एक डिस्प्ले सर्वर शुरू करता है और उसका environment `process.env` पर सेट करता है:

| वेरिएबल | Weston | Xvfb |
|----------|--------|------|
| `WAYLAND_DISPLAY` | `wayland-0` | सेट नहीं |
| `DISPLAY` | सेट नहीं | पहला खाली डिस्प्ले, जैसे `:0` |
| `XDG_RUNTIME_DIR` | रन के लिए `/tmp` के अंतर्गत एक निजी डायरेक्टरी | अपरिवर्तित |
| `XDG_SESSION_TYPE`, `GDK_BACKEND`, `ELECTRON_OZONE_PLATFORM_HINT` | `wayland` | `x11` |

वर्कर्स इन वेरिएबल्स को inherit करते हैं, और वे ड्राइवर्स और ऐप्स भी जिन्हें सर्विसेज़ `onPrepare` में शुरू करती हैं। ब्राउज़र और GUI टूलकिट इन्हीं से Wayland या X11 चुनते हैं। Weston के अंतर्गत, निजी `XDG_RUNTIME_DIR` रन के लिए आपके किसी भी पिछले मान को बदल देता है।

डिस्प्ले सर्वर तब तक चलता रहता है जब तक `onComplete` हुक्स समाप्त नहीं हो जाते, ताकि सर्विसेज़ teardown के दौरान भी इसका उपयोग कर सकें। इसके बाद टेस्टरनर इसे बंद कर देता है और पिछले मानों को पुनर्स्थापित कर देता है। यदि प्रोसेस पहले ही exit हो जाता है, Ctrl+C सहित, तो डिस्प्ले सर्वर भी उसके साथ kill हो जाता है।

टेस्टरनर केवल तभी डिस्प्ले सर्वर शुरू करता है जब ये सभी शर्तें सत्य हों:

- यह Linux पर चल रहा हो।
- न तो `DISPLAY` और न ही `WAYLAND_DISPLAY` सेट हो।
- `displayServerEnabled` का मान `false` न हो।

यदि कोई डिस्प्ले पहले से मौजूद है, तो टेस्टरनर उसी का उपयोग करता है और कुछ भी शुरू नहीं करता। जब केवल `WAYLAND_DISPLAY` सेट हो, उदाहरण के लिए आपके CI द्वारा शुरू किए गए Weston द्वारा, तो टेस्टरनर फिर भी रन के लिए `XDG_SESSION_TYPE`, `GDK_BACKEND` और `ELECTRON_OZONE_PLATFORM_HINT` को `wayland` पर सेट करता है। यह inherited मानों को override करके सुनिश्चित करता है कि ब्राउज़र सही डिस्प्ले का उपयोग करें, जैसे SSH लॉगिन से आया `XDG_SESSION_TYPE=tty`, जो उन्हें X11 पर भेज देता, जहाँ कोई सर्वर नहीं है। यह `displayServerEnabled: false` होने पर भी ऐसा करता है, जो केवल यह नियंत्रित करता है कि डिस्प्ले सर्वर शुरू हो या नहीं।

### कौन सा डिस्प्ले सर्वर उपयोग होता है {#which-display-server-is-used}

डिफ़ॉल्ट `displayServer: 'auto'` के साथ, टेस्टरनर पहले Weston और फिर Xvfb को आज़माता है। कुछ भी इंस्टॉल करने से पहले इंस्टॉल किए गए सर्वर आज़माए जाते हैं, इसलिए Weston इंस्टॉल करने के बजाय मौजूदा Xvfb का उपयोग किया जाता है। यदि Weston शुरू होने में विफल होता है, तो टेस्टरनर Xvfb पर fallback करता है। यदि कोई डिस्प्ले सर्वर शुरू नहीं होता, तो टेस्टरनर एक चेतावनी लॉग करता है और रन बिना डिस्प्ले सर्वर के जारी रहता है। `displayServer: 'wayland'` या `displayServer: 'xvfb'` के साथ, टेस्टरनर केवल उसी सर्वर को आज़माता है।

Weston 10 और उसके बाद के संस्करण समर्थित हैं। Ubuntu 22.04 और Debian 11 में Weston 9 आता है, और EPEL सक्षम Enterprise Linux 9 को Weston 8 मिलता है, इसलिए वहाँ `displayServer: 'xvfb'` सेट करें। Weston बिना Xwayland के शुरू होता है, इसलिए यह कोई `DISPLAY` प्रदान नहीं करता। यदि आपके टेस्ट या टूल्स को X11 की आवश्यकता है, उदाहरण के लिए `xdotool`, `xclip` या कोई Java ऐप, तो `displayServer: 'xvfb'` सेट करें।

### विंडो फ़ोकस {#window-focus}

सभी वर्कर्स एक ही डिस्प्ले का उपयोग करते हैं। WebdriverIO v9 में, प्रत्येक वर्कर को `xvfb-run` में wrap किया जाता था और उसे अपना अलग डिस्प्ले मिलता था, इसलिए उसके ब्राउज़र के पास हमेशा फ़ोकस रहता था। Chrome और Edge जैसे Chromium-आधारित ब्राउज़रों में अब फ़ोकस की कमी हो सकती है: Weston के अंतर्गत किसी भी विंडो को फ़ोकस नहीं मिलता, और Xvfb के अंतर्गत केवल सबसे हाल में खोली गई विंडो के पास फ़ोकस होता है। WebDriver इनपुट फिर भी पेज तक पहुँचता है, लेकिन `document.hasFocus()` `false` लौटाता है, `focus` इवेंट्स फ़ायर नहीं होते और `:focus` स्टाइल्स लागू नहीं होतीं। यदि आपके टेस्ट फ़ोकस पर निर्भर हैं, तो focus emulation चालू करें, जो एक प्रायोगिक Chrome DevTools Protocol (CDP) कमांड है और पेज लोड के बीच बना रहता है:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    before: async () => {
        if (browser.isChromium) {
            await browser.sendCommandAndGetResult('Emulation.setFocusEmulationEnabled', { enabled: true })
        }
    }
}
```

Firefox प्रभावित नहीं होता, क्योंकि WebDriver के अंतर्गत यह अपने पेजों को फ़ोकस्ड मानता है।

### स्टैंडअलोन स्क्रिप्ट्स {#standalone-scripts}

टेस्टरनर डिस्प्ले सर्वर को स्वयं शुरू करता है। `remote()` को कॉल करने वाली एक स्टैंडअलोन स्क्रिप्ट `@wdio/display-server` से `startDisplayDaemonFromConfig` के साथ एक डिस्प्ले सर्वर शुरू कर सकती है। यह वही `displayServer*` विकल्प लेता है, डिस्प्ले के वेरिएबल्स को `process.env` पर सेट करता है ताकि ब्राउज़र उन्हें inherit करे, और `stop()` पर उन्हें पुनर्स्थापित करता है:

```ts title="standalone.ts"
import { remote } from 'webdriverio'
import { startDisplayDaemonFromConfig } from '@wdio/display-server'

// Linux के अलावा, जब कोई X11 डिस्प्ले पहले से मौजूद हो, या जब कोई शुरू न हो, तो null। मौजूदा
// Wayland डिस्प्ले के साथ, यह एक handle लौटाता है जिसका stop() इसके द्वारा सेट किए गए session वेरिएबल्स को पुनर्स्थापित करता है।
const display = await startDisplayDaemonFromConfig({ displayServerAutoInstall: true })
try {
    const browser = await remote({ capabilities: { browserName: 'chrome' } })
    // ...
    await browser.deleteSession()
} finally {
    await display?.stop()
}
```

आप स्क्रिप्ट को `xvfb-run` के अंतर्गत भी चला सकते हैं, जैसा कि [मौजूदा डिस्प्ले का उपयोग](#using-an-existing-display) में बताया गया है।

## ब्राउज़र सेटअप {#browser-setup}

### WebdriverIO द्वारा लॉन्च किए गए ब्राउज़र {#browsers-webdriverio-launches}

इन ब्राउज़रों को किसी कॉन्फ़िगरेशन की आवश्यकता नहीं है:

- Chrome और Edge 140 और बाद के संस्करण, तथा Chrome for Testing 135 और बाद के संस्करण, डिस्प्ले सर्वर द्वारा सेट किए गए `XDG_SESSION_TYPE=wayland` का पालन करते हैं।
- पुराने Chrome और Edge `XDG_SESSION_TYPE` को अनदेखा करते हैं। उनके लिए, जब Wayland बिना X सर्वर के चल रहा हो, तो WebdriverIO अपने द्वारा लॉन्च किए गए हर Chrome और Edge के args में `--ozone-platform=wayland` जोड़ता है, जब तक कि args पहले से `--ozone-platform` या `--headless` सेट न करते हों।
- Electron ऐप्स: Electron 38 और बाद के संस्करण `XDG_SESSION_TYPE` का पालन करते हैं, और Electron 28 से 37 `ELECTRON_OZONE_PLATFORM_HINT` का पालन करते हैं, जिसे डिस्प्ले सर्वर भी सेट करता है। Electron 27 और पहले के संस्करण `--ozone-platform=wayland` फ़्लैग पर निर्भर करते हैं, जिसे WebdriverIO तब जोड़ता है जब वह ऐप को Chromedriver के माध्यम से शुरू करता है।
- Firefox और GTK ऐप्स, जैसे Tauri ऐप्स, `WAYLAND_DISPLAY` और `GDK_BACKEND` से Wayland चुनते हैं। Firefox 120 से पहले के संस्करणों का परीक्षण नहीं किया गया है।

### WebdriverIO द्वारा लॉन्च न किए गए ब्राउज़र {#browsers-webdriverio-doesnt-launch}

ग्रिड या क्लाउड सेवा पर चलने वाले ब्राउज़रों को किसी कॉन्फ़िगरेशन की आवश्यकता नहीं है, क्योंकि वे रिमोट होस्ट के डिस्प्ले पर चलते हैं।

लोकल ब्राउज़र जिन्हें कोई और चीज़ लॉन्च करती है, जैसे आपके द्वारा शुरू किया गया ड्राइवर, Appium सर्वर या किसी सर्विस का अपना launcher, उन्हें WebdriverIO का `--ozone-platform=wayland` फ़्लैग नहीं मिलता। Chrome और Edge 140 और बाद के संस्करण, तथा Electron 28 और बाद के संस्करणों को इसकी आवश्यकता नहीं है, क्योंकि वे session वेरिएबल्स का पालन करते हैं, लेकिन पुराने Chrome और Edge को इसकी आवश्यकता है। क्या करना है यह इस पर निर्भर करता है कि ब्राउज़र कब शुरू होता है:

- **रन के दौरान**, उदाहरण के लिए किसी सर्विस के `onPrepare` से, नए ब्राउज़रों को कुछ भी करने की आवश्यकता नहीं है, क्योंकि वे डिस्प्ले और session वेरिएबल्स inherit करते हैं। पुराने Chrome और Edge के लिए, या तो:
  - Xvfb का उपयोग करने के लिए `displayServer: 'xvfb'` सेट करें, या
  - Weston का उपयोग करने के लिए `displayServer: 'wayland'` सेट करें और उनके args में `--ozone-platform=wayland` जोड़ें।
- **WebdriverIO से पहले**, उदाहरण के लिए किसी पिछले CI स्टेप या किसी अन्य shell से, वे WebdriverIO द्वारा शुरू किए गए डिस्प्ले सर्वर का उपयोग नहीं कर सकते, क्योंकि वे उसके वेरिएबल्स inherit नहीं करते। डिस्प्ले को स्वयं शुरू करें, जैसा कि [मौजूदा डिस्प्ले का उपयोग](#using-an-existing-display) में बताया गया है, और या तो:
  - Xvfb का उपयोग करें, जिसे और कुछ नहीं चाहिए, या
  - Weston का उपयोग करें, फिर `XDG_SESSION_TYPE=wayland` (Chrome और Edge 140 और बाद के संस्करण, Electron 38 और बाद के संस्करण) या `ELECTRON_OZONE_PLATFORM_HINT=wayland` (Electron 28 से 37) export करें, और पुराने Chrome और Edge के args में `--ozone-platform=wayland` जोड़ें।

## कॉन्फ़िगरेशन {#configuration}

सभी विकल्प [कॉन्फ़िगरेशन संदर्भ](/docs/configuration#displayserverenabled) में सूचीबद्ध हैं। उदाहरण के लिए:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    // यदि कोई डिस्प्ले सर्वर इंस्टॉल नहीं है तो एक इंस्टॉल करें
    displayServerAutoInstall: true
}
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    // हमेशा छोटे आकार पर Xvfb का उपयोग करें, जिसे एक कस्टम कमांड द्वारा इंस्टॉल किया जाता है जो root कंटेनर मानता है
    displayServer: 'xvfb',
    displayServerAutoInstall: true,
    displayServerAutoInstallCommand: 'apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y xvfb',
    displayServerWidth: 1280,
    displayServerHeight: 720
}
```

कस्टम कमांड दोनों सर्वरों द्वारा साझा की जाती है। `displayServer: 'auto'` के साथ, यह पहले Weston के लिए चलती है, और Xvfb के लिए दोबारा केवल तभी चलती है जब Weston अभी भी उपलब्ध न हो या शुरू होने में विफल हो और Xvfb अभी भी अनुपस्थित हो। `displayServer` को उसी सर्वर पर सेट करें जिसे आपकी कमांड इंस्टॉल करती है, जैसा कि यह उदाहरण करता है।

v9 विकल्प `autoXvfb` और `xvfb*` deprecated हैं और v11 में हटा दिए जाएँगे। उनके विकल्पों के लिए [v10 माइग्रेशन गाइड](/docs/v10-migration#virtual-displays-on-linux) देखें।

## CI और Docker {#ci-and-docker}

अपनी इमेज में एक डिस्प्ले सर्वर पहले से इंस्टॉल करें, या रन शुरू होने पर एक इंस्टॉल करने के लिए `displayServerAutoInstall: true` सेट करें।

### डिस्प्ले सर्वर पहले से इंस्टॉल करना {#preinstalling-a-display-server}

#### Weston {#weston}

Ubuntu 24.04 या Debian 12 और बाद के संस्करणों पर:

```Dockerfile
RUN apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y weston
```

RHEL 10 और Oracle Linux 10 पर, [EPEL दस्तावेज़ीकरण](https://docs.fedoraproject.org/en-US/epel/getting-started/) का पालन करते हुए EPEL और CodeReady Builder को स्वयं सक्षम करें, फिर `weston` इंस्टॉल करें।

टेस्टरनर को अपने स्वयं के Weston में wrap करने के लिए, जैसा कि [मौजूदा डिस्प्ले का उपयोग](#using-an-existing-display) में बताया गया है, `xwayland-run` भी इंस्टॉल करें। यह Debian 13, Ubuntu 24.04, Fedora और openSUSE Tumbleweed के लिए पैकेज्ड है। इसके बिना, आपको Weston को उसके अपने `XDG_RUNTIME_DIR` और `WAYLAND_DISPLAY` के साथ बैकग्राउंड में शुरू करना होगा, और WebdriverIO शुरू करने से पहले उसके socket की प्रतीक्षा करनी होगी। वैकल्पिक रूप से, Xvfb का उपयोग करें।

#### Xvfb {#xvfb}

Ubuntu या Debian पर:

```Dockerfile
RUN apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y xvfb
```

Ubuntu 22.04 और Debian 11 में आने वाला Weston बहुत पुराना है, इसलिए वहाँ Xvfb का उपयोग करें। केवल Xvfb इंस्टॉल होने पर, टेस्टरनर बिना किसी अतिरिक्त कॉन्फ़िगरेशन के इसका उपयोग करता है।

अन्य डिस्ट्रीब्यूशन के लिए, [स्वचालित इंस्टॉलेशन समर्थन](#automatic-installation-support) में दिए गए पैकेज नामों का उपयोग करें।

### मौजूदा डिस्प्ले का उपयोग {#using-an-existing-display}

यदि आपका CI पहले से एक डिस्प्ले प्रदान करता है, तो टेस्टरनर उसी का उपयोग करता है और कुछ भी शुरू नहीं करता।

Weston का उपयोग करने के लिए, टेस्टरनर को `xwayland-run` पैकेज के `wlheadless-run` के साथ wrap करें। यह Weston को एक निजी runtime डायरेक्टरी देता है और उसके socket की प्रतीक्षा करता है, और फ़्लैग्स टेस्टरनर द्वारा शुरू किए जाने वाले Weston से मेल खाते हैं:

```sh
wlheadless-run -c weston --renderer=pixman --idle-time=0 -- npx wdio run wdio.conf.ts
```

Xvfb का उपयोग करने के लिए, टेस्टरनर को `xvfb-run` के साथ wrap करें:

```sh
xvfb-run -a npx wdio run wdio.conf.ts
```

## स्वचालित इंस्टॉलेशन समर्थन {#automatic-installation-support}

`displayServerAutoInstall` नीचे दिए गए पैकेज मैनेजर्स के साथ काम करता है। इंस्टॉलेशन non-interactive होते हैं और 240 सेकंड के बाद टाइम आउट हो जाते हैं। किसी अन्य पैकेज मैनेजर के साथ, डिस्प्ले सर्वर स्वयं इंस्टॉल करें।

| पैकेज मैनेजर | डिस्ट्रीब्यूशन | Weston | Xvfb |
|-----------------|---------------|--------|------|
| `apt-get` | Ubuntu, Debian | `weston` | `xvfb` |
| `dnf` | Fedora, CentOS Stream, RHEL, Rocky Linux, AlmaLinux | `weston` | `xorg-x11-server-Xvfb` |
| `zypper` | openSUSE, SUSE Linux Enterprise | `weston` | `xvfb-run` |
| `pacman` | Arch Linux, Manjaro | `weston` | `xorg-server-xvfb` |
| `apk` | Alpine Linux | `weston` `weston-backend-headless` `weston-shell-desktop` | `xvfb-run` |
| `xbps-install` | Void Linux | `weston` | `xvfb-run` |

- Arch Linux पर, इंस्टॉलेशन `pacman -Syu` चलाता है, जो एक पूर्ण सिस्टम अपग्रेड है, क्योंकि Arch आंशिक अपग्रेड का समर्थन नहीं करता। पुरानी इमेज पर यह 240 सेकंड की सीमा से अधिक हो सकता है, इसलिए वहाँ डिस्प्ले सर्वर पहले से इंस्टॉल करें।
- Enterprise Linux 10 में Xvfb नहीं है और Weston केवल EPEL में आता है, जिसके लिए CRB की आवश्यकता होती है। CentOS Stream, AlmaLinux और Rocky Linux पर, इंस्टॉलेशन दोनों को सक्षम करता है और उन्हें सक्षम ही छोड़ देता है। RHEL और Oracle Linux पर, उन्हें स्वयं सेट करें, जैसा कि [डिस्प्ले सर्वर पहले से इंस्टॉल करना](#preinstalling-a-display-server) में बताया गया है।

## लॉग्स {#logs}

डिस्प्ले सर्वर launcher प्रोसेस में चलता है, इसलिए उसके संदेश launcher लॉग में होते हैं: आपके `outputDir` में `wdio.log`, या यदि `outputDir` सेट नहीं है तो टर्मिनल में। लॉग दिखाता है कि कौन सा डिस्प्ले सर्वर शुरू हुआ और उसने कौन से वेरिएबल्स सेट किए। अधिक विवरण के लिए, इसका लॉग लेवल बढ़ाएँ:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    outputDir: './logs',
    logLevels: { '@wdio/display-server': 'debug' }
}
```

## समस्या निवारण {#troubleshooting}

### Chrome `DevToolsActivePort file doesn't exist` के साथ विफल होता है {#chrome-fails-with-devtoolsactiveport-file-doesnt-exist}

पूरा संदेश `Chrome failed to start: exited abnormally. (DevToolsActivePort file doesn't exist)` है। एक सामान्य कारण यह है कि headed Chrome के पास अपनी विंडो खोलने के लिए कोई डिस्प्ले नहीं होता। शुरू हुए डिस्प्ले सर्वर के लिए [launcher लॉग](#logs) जाँचें। यदि कोई शुरू नहीं हुआ, तो [launcher लॉग में `No display server could be started` दिखता है](#the-launcher-log-shows-no-display-server-could-be-started) देखें। यदि आपके टेस्ट को दृश्यमान विंडो की आवश्यकता नहीं है, तो इसके बजाय नेटिव headless मोड का उपयोग करें, जैसा कि [वर्चुअल डिस्प्ले बनाम नेटिव headless का उपयोग कब करें](#when-to-use-a-virtual-display-vs-native-headless) में बताया गया है।

### Chrome `user data directory is already in use` के साथ विफल होता है {#chrome-fails-with-user-data-directory-is-already-in-use}

पूरा संदेश `session not created: probably user data directory is already in use` से शुरू होता है। यह अक्सर भ्रामक होता है: इसका आमतौर पर अर्थ है कि ब्राउज़र क्रैश हो गया और पिछले instance की प्रोफ़ाइल डायरेक्टरी के साथ पुनः शुरू हुआ। एक स्थिर डिस्प्ले अक्सर इसे हल कर देता है। यदि नहीं, तो प्रति session एक अद्वितीय `--user-data-dir` पास करें। `--user-data-dir` के बिना, ChromeDriver प्रत्येक session के लिए एक नई अस्थायी प्रोफ़ाइल का उपयोग करता है। WebdriverIO आपके द्वारा सेट किए गए `--user-data-dir` को कभी नहीं बदलता या हटाता, इसलिए किसी प्रोफ़ाइल को बनाए रखने के लिए एक सेट करें।

### launcher लॉग में `No display server could be started` दिखता है {#the-launcher-log-shows-no-display-server-could-be-started}

पूरा संदेश `No display server could be started; continuing without a virtual display` है। कोई डिस्प्ले सर्वर इंस्टॉल नहीं है, या कोई शुरू नहीं हुआ। इससे पहले के संदेश कारण बताते हैं:

- `wayland not found. To enable auto-install, set 'displayServerAutoInstall: true' in your WDIO config.` या `xvfb not found. To enable auto-install, set 'displayServerAutoInstall: true' in your WDIO config.`: कुछ भी इंस्टॉल नहीं है और auto-install बंद है।
- `wayland failed to start: ...` या `xvfb failed to start: ...`: इसके बाद सर्वर का error आउटपुट आता है।
- `Failed to install Weston` या `Failed to install Xvfb`: इंस्टॉलेशन विफल हो गया।
- `wayland still not found after installing` या `xvfb still not found after installing`: इंस्टॉलेशन सफल रहा लेकिन उसने वह सर्वर प्रदान नहीं किया, उदाहरण के लिए क्योंकि एक कस्टम `displayServerAutoInstallCommand` केवल दूसरा सर्वर इंस्टॉल करता है। `displayServer` को उसी सर्वर पर सेट करें जिसे आपकी कमांड इंस्टॉल करती है।

अपनी इमेज में Weston या Xvfb इंस्टॉल करें, या `displayServerAutoInstall: true` सेट करें।

### Xvfb `Failed to find a socket to listen on` के साथ exit होता है {#xvfb-exits-with-failed-to-find-a-socket-to-listen-on}

Xvfb अपना socket `/tmp/.X11-unix` में बनाता है। यदि वह डायरेक्टरी मौजूद है, तो उसे टेस्ट उपयोगकर्ता द्वारा लिखने योग्य होना चाहिए, जैसा कि मोड `1777` में होता है।

### Chrome या Electron Weston के अंतर्गत `Missing X server or $DISPLAY` के साथ विफल होता है {#chrome-or-electron-fails-under-weston-with-missing-x-server-or-display}

ब्राउज़र ने Wayland के बजाय X11 का प्रयास किया। यदि WebdriverIO ने इसे लॉन्च नहीं किया, तो [WebdriverIO द्वारा लॉन्च न किए गए ब्राउज़र](#browsers-webdriverio-doesnt-launch) देखें। अन्यथा, इसके args से `--ozone-platform=x11` हटा दें।

### फ़ोकस-निर्भर टेस्ट Chrome या Edge में विफल होते हैं {#focus-dependent-tests-fail-in-chrome-or-edge}

`document.hasFocus()` `false` लौटाता है क्योंकि साझा डिस्प्ले पर पेजों में फ़ोकस की कमी हो सकती है। focus emulation चालू करें, जैसा कि [विंडो फ़ोकस](#window-focus) में बताया गया है।

### कोई X11 टूल या ऐप Weston के अंतर्गत `cannot open display` या `Can't open display` के साथ विफल होता है {#an-x11-tool-or-app-fails-under-weston-with-cannot-open-display-or-cant-open-display}

Weston कोई `DISPLAY` प्रदान नहीं करता। `displayServer: 'xvfb'` सेट करें ताकि टेस्टरनर इसके बजाय Xvfb शुरू करे। यदि आपने Weston स्वयं शुरू किया है, तो रन को `xvfb-run` के साथ wrap करें, क्योंकि टेस्टरनर नया डिस्प्ले शुरू करने के बजाय मौजूदा डिस्प्ले का उपयोग करता है।

## अगले कदम {#next-steps}

- हर `displayServer*` विकल्प के लिए [कॉन्फ़िगरेशन](/docs/configuration#displayserverenabled) संदर्भ।
- v9 विकल्पों `autoXvfb` और `xvfb*` के विकल्पों के लिए [v10 माइग्रेशन गाइड](/docs/v10-migration#virtual-displays-on-linux)।
- CI में अपना सूट चलाने के लिए [Docker](/docs/docker) और [GitHub Actions](/docs/githubactions)।
- Linux पर Electron, Tauri और Dioxus के लिए [डेस्कटॉप ऐप्स](/docs/platforms/desktop#linux)।
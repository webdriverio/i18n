---
id: headless-and-display-servers
title: Headless மற்றும் Display Servers
description: testrunner தொடங்கும் Weston அல்லது Xvfb மெய்நிகர் display மூலம் Linux CI மற்றும் containers-இல் headed browsers மற்றும் desktop apps-ஐ இயக்குங்கள். இதில் அதன் options, CI வழிமுறைகள் மற்றும் சிக்கல் தீர்வுகளும் அடங்கும்.
---

Linux-இல் display எதுவும் கிடைக்காதபோது, testrunner அந்த run-க்காக ஒரு மெய்நிகர் display server-ஐத் தொடங்குகிறது: headless பயன்முறையில் [Weston](https://gitlab.freedesktop.org/wayland/weston), அல்லது மாற்று வழியாக [Xvfb](https://xorg.freedesktop.org/archive/current/doc/man/man1/Xvfb.1.xhtml) (X Virtual Framebuffer). இது எப்போது நடக்கிறது, அதை எவ்வாறு கட்டமைப்பது, CI மற்றும் Docker-இல் அது எவ்வாறு செயல்படுகிறது என்பதை இந்தப் பக்கம் விளக்குகிறது. பெரும்பாலான அமைப்புகளில், உங்கள் image-இல் Weston அல்லது Xvfb நிறுவப்பட்டிருந்தாலோ, அல்லது உங்கள் config-இல் `displayServerAutoInstall: true` இருந்தாலோ போதுமானது.

## மெய்நிகர் display அல்லது native headless: எப்போது எதைப் பயன்படுத்துவது {#when-to-use-a-virtual-display-vs-native-headless}

CI runners மற்றும் containers போன்ற திரை இல்லாத இடங்களில், மெய்நிகர் display ஆனது browsers மற்றும் apps-க்கு ஒரு திரையை வழங்குகிறது. பின்வரும் சூழல்களில் அதைப் பயன்படுத்துங்கள்:

- உண்மையான window தேவைப்படும் desktop apps-ஐ நீங்கள் சோதிக்கும்போது.
- உங்கள் tests-க்கு headed browser தேவைப்படும்போது. எடுத்துக்காட்டாக, காணக்கூடிய browser மூலம் எடுக்கப்பட்ட screenshot baselines-உடன் ஒப்பிட வேண்டியிருக்கும்போது.
- [சிக்கல் தீர்வு](#troubleshooting) பகுதியில் விவரிக்கப்பட்டுள்ளபடி, Chrome ஆனது `DevToolsActivePort file doesn't exist` அல்லது `user data directory is already in use` பிழையுடன் தொடங்கத் தவறும்போது.

காணக்கூடிய window தேவையில்லாத browser tests-க்கு, Chrome-இன் `--headless=new` போன்ற native headless பயன்முறையின் கூடுதல் சுமை குறைவு. அதனுடன் `displayServerEnabled: false` என அமைக்கவும். இல்லையெனில் testrunner அப்போதும் display server-ஐத் தொடங்கும். உங்கள் எல்லா browsers-உம் cloud service அல்லது remote grid-இல் இயங்கும்போதும் இதையே செய்யுங்கள். ஏனெனில் அப்போது உள்ளூரில் எதற்கும் display தேவையில்லை.

## இது எவ்வாறு செயல்படுகிறது {#how-it-works}

எந்த service-இன் `onPrepare` hook-க்கும் முன்பே testrunner ஒரு display server-ஐத் தொடங்கி, அதன் சூழல் மாறிகளை `process.env`-இல் அமைக்கிறது:

| மாறி | Weston | Xvfb |
|----------|--------|------|
| `WAYLAND_DISPLAY` | `wayland-0` | அமைக்கப்படாது |
| `DISPLAY` | அமைக்கப்படாது | `:0` போன்ற முதல் காலியான display |
| `XDG_RUNTIME_DIR` | இந்த run-க்காக `/tmp`-இன் கீழ் உள்ள ஒரு தனிப்பட்ட directory | மாற்றப்படாது |
| `XDG_SESSION_TYPE`, `GDK_BACKEND`, `ELECTRON_OZONE_PLATFORM_HINT` | `wayland` | `x11` |

Workers இந்த மாறிகளைப் பெறுகின்றன. `onPrepare`-இல் services தொடங்கும் drivers மற்றும் apps-உம் இவற்றைப் பெறுகின்றன. Browsers மற்றும் GUI toolkits இவற்றைக் கொண்டு Wayland அல்லது X11-ஐத் தேர்ந்தெடுக்கின்றன. Weston பயன்படும்போது, அந்த run-க்கு நீங்கள் வைத்திருந்த `XDG_RUNTIME_DIR` மதிப்புக்குப் பதிலாக தனிப்பட்ட `XDG_RUNTIME_DIR` பயன்படுத்தப்படும்.

`onComplete` hooks முடியும் வரை display server இயங்கிக்கொண்டே இருக்கும். இதனால் services மூடப்படும்போதும் அதைப் பயன்படுத்த முடியும். அதன் பிறகு testrunner அதை நிறுத்தி, முந்தைய மதிப்புகளை மீட்டமைக்கிறது. Ctrl+C உட்பட, process முன்கூட்டியே வெளியேறினால், display server-உம் அதனுடன் சேர்ந்து நிறுத்தப்படும்.

பின்வரும் அனைத்தும் உண்மையாக இருக்கும்போது மட்டுமே testrunner display server-ஐத் தொடங்கும்:

- அது Linux-இல் இயங்குகிறது.
- `DISPLAY`, `WAYLAND_DISPLAY` ஆகிய இரண்டில் எதுவும் அமைக்கப்படவில்லை.
- `displayServerEnabled` ஆனது `false` அல்ல.

ஏற்கனவே ஒரு display இருந்தால், testrunner அதையே பயன்படுத்தும், புதிதாக எதையும் தொடங்காது. எடுத்துக்காட்டாக, உங்கள் CI தொடங்கும் Weston மூலம் `WAYLAND_DISPLAY` மட்டும் அமைக்கப்பட்டிருந்தால், testrunner அப்போதும் அந்த run-க்காக `XDG_SESSION_TYPE`, `GDK_BACKEND` மற்றும் `ELECTRON_OZONE_PLATFORM_HINT` ஆகியவற்றை `wayland` என அமைக்கிறது. SSH login-இலிருந்து வரும் `XDG_SESSION_TYPE=tty` போன்ற மரபுரிமையாகப் பெறப்பட்ட மதிப்புகள், server இல்லாத X11-க்கு browsers-ஐ அனுப்பக்கூடும். அவற்றை மேலெழுதுவதன் மூலம், browsers சரியான display-ஐப் பயன்படுத்துவதை இது உறுதி செய்கிறது. `displayServerEnabled: false` இருந்தாலும் இது நடக்கும். அந்த option, display server தொடங்குகிறதா இல்லையா என்பதை மட்டுமே கட்டுப்படுத்துகிறது.

### எந்த display server பயன்படுத்தப்படுகிறது {#which-display-server-is-used}

இயல்புநிலை `displayServer: 'auto'` அமைப்பில், testrunner முதலில் Weston-ஐயும், அடுத்து Xvfb-ஐயும் முயற்சிக்கிறது. எதையும் நிறுவுவதற்கு முன், ஏற்கனவே நிறுவப்பட்ட servers முயற்சிக்கப்படும். எனவே Weston-ஐ நிறுவுவதற்குப் பதிலாக, ஏற்கனவே உள்ள Xvfb பயன்படுத்தப்படும். Weston தொடங்கத் தவறினால், testrunner Xvfb-க்கு மாறுகிறது. எந்த display server-உம் தொடங்காவிட்டால், testrunner ஓர் எச்சரிக்கையைப் பதிவுசெய்து, display இல்லாமலேயே run-ஐத் தொடர்கிறது. `displayServer: 'wayland'` அல்லது `displayServer: 'xvfb'` அமைப்பில், testrunner அந்த server-ஐ மட்டுமே முயற்சிக்கும்.

Weston 10 மற்றும் அதற்குப் பிந்தைய பதிப்புகள் ஆதரிக்கப்படுகின்றன. Ubuntu 22.04 மற்றும் Debian 11 ஆகியவை Weston 9-ஐ வழங்குகின்றன. EPEL இயக்கப்பட்ட Enterprise Linux 9-க்கு Weston 8 கிடைக்கிறது. எனவே அவற்றில் `displayServer: 'xvfb'` என அமைக்கவும். Weston ஆனது Xwayland இல்லாமல் தொடங்குவதால், அது `DISPLAY`-ஐ வழங்காது. உங்கள் tests அல்லது கருவிகளுக்கு X11 தேவைப்பட்டால் (எடுத்துக்காட்டாக `xdotool`, `xclip` அல்லது ஒரு Java app), `displayServer: 'xvfb'` என அமைக்கவும்.

### Window focus {#window-focus}

எல்லா workers-உம் ஒரே display-ஐப் பயன்படுத்துகின்றன. WebdriverIO v9-இல், ஒவ்வொரு worker-உம் `xvfb-run`-இல் இயக்கப்பட்டு, அதற்கென தனி display பெற்றது. எனவே அதன் browser-க்கு எப்போதும் focus இருந்தது. இப்போது Chrome மற்றும் Edge போன்ற Chromium அடிப்படையிலான browsers-க்கு focus இல்லாமல் போகலாம். Weston-இல் எந்த window-க்கும் focus கிடைக்காது. Xvfb-இல், மிகச் சமீபத்தில் திறக்கப்பட்ட window-க்கு மட்டுமே focus இருக்கும். WebDriver input அப்போதும் பக்கத்தைச் சென்றடையும். ஆனால் `document.hasFocus()` ஆனது `false`-ஐத் தரும், `focus` events தூண்டப்படாது, `:focus` styles பொருந்தாது. உங்கள் tests focus-ஐச் சார்ந்திருந்தால், focus emulation-ஐ இயக்குங்கள். இது page loads முழுவதும் நீடிக்கும் ஒரு சோதனை நிலையிலான Chrome DevTools Protocol (CDP) கட்டளை:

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

Firefox இதனால் பாதிக்கப்படாது. ஏனெனில் WebDriver-இன் கீழ் அது தன் பக்கங்களை focus உள்ளவையாகவே கருதுகிறது.

### தனித்த scripts {#standalone-scripts}

testrunner தானே display server-ஐத் தொடங்குகிறது. `remote()`-ஐ அழைக்கும் ஒரு தனித்த script, `@wdio/display-server`-இலிருந்து `startDisplayDaemonFromConfig`-ஐப் பயன்படுத்தி ஒன்றைத் தொடங்கலாம். இது அதே `displayServer*` options-ஐ ஏற்கிறது. browser மரபுரிமையாகப் பெறும் வகையில் display-இன் மாறிகளை `process.env`-இல் அமைக்கிறது. `stop()`-இல் அவற்றை மீட்டமைக்கிறது:

```ts title="standalone.ts"
import { remote } from 'webdriverio'
import { startDisplayDaemonFromConfig } from '@wdio/display-server'

// Linux அல்லாத கணினிகளில், ஏற்கனவே X11 display இருக்கும்போது, அல்லது எதுவும் தொடங்காதபோது null தரும். ஏற்கனவே
// Wayland display இருந்தால், அது அமைத்த session மாறிகளை stop() மூலம் மீட்டமைக்கும் ஒரு handle-ஐத் தரும்.
const display = await startDisplayDaemonFromConfig({ displayServerAutoInstall: true })
try {
    const browser = await remote({ capabilities: { browserName: 'chrome' } })
    // ...
    await browser.deleteSession()
} finally {
    await display?.stop()
}
```

[ஏற்கனவே உள்ள display-ஐப் பயன்படுத்துதல்](#using-an-existing-display) பகுதியில் உள்ளதுபோல், script-ஐ `xvfb-run`-இன் கீழும் இயக்கலாம்.

## Browser அமைப்பு {#browser-setup}

### WebdriverIO தொடங்கும் browsers {#browsers-webdriverio-launches}

இந்த browsers-க்கு எந்தக் கட்டமைப்பும் தேவையில்லை:

- Chrome மற்றும் Edge 140 மற்றும் அதற்குப் பிந்தையவை, Chrome for Testing 135 மற்றும் அதற்குப் பிந்தையவை ஆகியவை display server அமைக்கும் `XDG_SESSION_TYPE=wayland`-ஐப் பின்பற்றுகின்றன.
- பழைய Chrome மற்றும் Edge பதிப்புகள் `XDG_SESSION_TYPE`-ஐப் புறக்கணிக்கின்றன. அவற்றுக்காக, X server இல்லாமல் Wayland இயங்கும்போது, WebdriverIO தான் தொடங்கும் ஒவ்வொரு Chrome மற்றும் Edge-இன் args-இலும் `--ozone-platform=wayland`-ஐச் சேர்க்கிறது. args-இல் ஏற்கனவே `--ozone-platform` அல்லது `--headless` அமைக்கப்பட்டிருந்தால் இது செய்யப்படாது.
- Electron apps: Electron 38 மற்றும் அதற்குப் பிந்தையவை `XDG_SESSION_TYPE`-ஐப் பின்பற்றுகின்றன. Electron 28 முதல் 37 வரையிலானவை `ELECTRON_OZONE_PLATFORM_HINT`-ஐப் பின்பற்றுகின்றன. அதையும் display server அமைக்கிறது. Electron 27 மற்றும் அதற்கு முந்தையவை `--ozone-platform=wayland` flag-ஐச் சார்ந்துள்ளன. Chromedriver மூலம் app-ஐத் தொடங்கும்போது WebdriverIO அந்த flag-ஐச் சேர்க்கிறது.
- Firefox மற்றும் Tauri apps போன்ற GTK apps, `WAYLAND_DISPLAY` மற்றும் `GDK_BACKEND` மூலம் Wayland-ஐத் தேர்ந்தெடுக்கின்றன. 120-க்கு முந்தைய Firefox பதிப்புகள் சோதிக்கப்படவில்லை.

### WebdriverIO தொடங்காத browsers {#browsers-webdriverio-doesnt-launch}

grid அல்லது cloud service-இல் உள்ள browsers-க்கு எந்தக் கட்டமைப்பும் தேவையில்லை. ஏனெனில் அவை remote host-இன் display-இல் இயங்குகின்றன.

நீங்கள் தொடங்கிய driver, Appium server அல்லது ஒரு service-இன் சொந்த launcher போன்ற வேறு ஏதோ ஒன்று தொடங்கும் உள்ளூர் browsers-க்கு, WebdriverIO-இன் `--ozone-platform=wayland` flag கிடைக்காது. Chrome மற்றும் Edge 140 மற்றும் அதற்குப் பிந்தையவை, Electron 28 மற்றும் அதற்குப் பிந்தையவை session மாறிகளைப் பின்பற்றுவதால், அவற்றுக்கு இந்த flag தேவையில்லை. ஆனால் பழைய Chrome மற்றும் Edge-க்கு இது தேவை. என்ன செய்ய வேண்டும் என்பது browser எப்போது தொடங்குகிறது என்பதைப் பொறுத்தது:

- **Run-இன் போது**, எடுத்துக்காட்டாக ஒரு service-இன் `onPrepare`-இலிருந்து தொடங்கினால்: புதிய browsers display மற்றும் session மாறிகளை மரபுரிமையாகப் பெறுவதால், அவற்றுக்கு எதுவும் தேவையில்லை. பழைய Chrome மற்றும் Edge-க்கு, பின்வருவனவற்றில் ஒன்றைச் செய்யுங்கள்:
  - Xvfb-ஐப் பயன்படுத்த `displayServer: 'xvfb'` என அமைக்கவும், அல்லது
  - Weston-ஐப் பயன்படுத்த `displayServer: 'wayland'` என அமைத்து, அவற்றின் args-இல் `--ozone-platform=wayland`-ஐச் சேர்க்கவும்.
- **WebdriverIO-க்கு முன்பே**, எடுத்துக்காட்டாக முந்தைய CI step அல்லது வேறொரு shell-இலிருந்து தொடங்கினால்: WebdriverIO தொடங்கும் display server-இன் மாறிகளை அவை மரபுரிமையாகப் பெறாததால், அவற்றால் அந்த server-ஐப் பயன்படுத்த முடியாது. [ஏற்கனவே உள்ள display-ஐப் பயன்படுத்துதல்](#using-an-existing-display) பகுதியில் உள்ளதுபோல் display-ஐ நீங்களே தொடங்கி, பின்வருவனவற்றில் ஒன்றைச் செய்யுங்கள்:
  - Xvfb-ஐப் பயன்படுத்துங்கள். அதற்கு வேறு எதுவும் தேவையில்லை. அல்லது
  - Weston-ஐப் பயன்படுத்துங்கள். பிறகு `XDG_SESSION_TYPE=wayland` (Chrome மற்றும் Edge 140 மற்றும் அதற்குப் பிந்தையவை, Electron 38 மற்றும் அதற்குப் பிந்தையவை) அல்லது `ELECTRON_OZONE_PLATFORM_HINT=wayland` (Electron 28 முதல் 37 வரை) என export செய்யுங்கள். பழைய Chrome மற்றும் Edge-இன் args-இல் `--ozone-platform=wayland`-ஐச் சேர்க்கவும்.

## கட்டமைப்பு {#configuration}

அனைத்து options-உம் [கட்டமைப்பு குறிப்பேட்டில்](/docs/configuration#displayserverenabled) பட்டியலிடப்பட்டுள்ளன. எடுத்துக்காட்டாக:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    // எதுவும் நிறுவப்படவில்லை என்றால் ஒரு display server-ஐ நிறுவவும்
    displayServerAutoInstall: true
}
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    // எப்போதும் சிறிய அளவில் Xvfb-ஐப் பயன்படுத்தவும்; root container எனக் கருதும் ஒரு தனிப்பயன் கட்டளையால் நிறுவப்படுகிறது
    displayServer: 'xvfb',
    displayServerAutoInstall: true,
    displayServerAutoInstallCommand: 'apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y xvfb',
    displayServerWidth: 1280,
    displayServerHeight: 720
}
```

இரண்டு servers-க்கும் ஒரே தனிப்பயன் கட்டளைதான் பயன்படுத்தப்படுகிறது. `displayServer: 'auto'` அமைப்பில், அது முதலில் Weston-க்காக இயங்குகிறது. Weston அப்போதும் கிடைக்கவில்லை அல்லது தொடங்கத் தவறி, Xvfb-உம் இல்லையென்றால் மட்டுமே, Xvfb-க்காக மீண்டும் இயங்குகிறது. இந்த எடுத்துக்காட்டில் உள்ளதுபோல், உங்கள் கட்டளை நிறுவும் server-க்கு `displayServer`-ஐ அமைக்கவும்.

v9 options ஆன `autoXvfb` மற்றும் `xvfb*` ஆகியவை deprecated ஆகிவிட்டன. அவை v11-இல் நீக்கப்படும். அவற்றுக்கான மாற்றுகளுக்கு [v10 இடம்பெயர்வு வழிகாட்டியைப்](/docs/v10-migration#virtual-displays-on-linux) பார்க்கவும்.

## CI மற்றும் Docker {#ci-and-docker}

உங்கள் image-இல் ஒரு display server-ஐ முன்கூட்டியே நிறுவுங்கள். அல்லது run தொடங்கும்போது ஒன்றை நிறுவ `displayServerAutoInstall: true` என அமைக்கவும்.

### Display server-ஐ முன்கூட்டியே நிறுவுதல் {#preinstalling-a-display-server}

#### Weston {#weston}

Ubuntu 24.04 அல்லது Debian 12 மற்றும் அதற்குப் பிந்தையவற்றில்:

```Dockerfile
RUN apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y weston
```

RHEL 10 மற்றும் Oracle Linux 10-இல், [EPEL ஆவணங்களைப்](https://docs.fedoraproject.org/en-US/epel/getting-started/) பின்பற்றி EPEL மற்றும் CodeReady Builder-ஐ நீங்களே இயக்குங்கள். பிறகு `weston`-ஐ நிறுவுங்கள்.

[ஏற்கனவே உள்ள display-ஐப் பயன்படுத்துதல்](#using-an-existing-display) பகுதியில் உள்ளதுபோல், உங்கள் சொந்த Weston-இல் testrunner-ஐ இயக்க, `xwayland-run`-ஐயும் நிறுவுங்கள். இது Debian 13, Ubuntu 24.04, Fedora மற்றும் openSUSE Tumbleweed-க்கு package ஆகக் கிடைக்கிறது. அது இல்லையென்றால், Weston-ஐ அதற்கென தனி `XDG_RUNTIME_DIR` மற்றும் `WAYLAND_DISPLAY`-உடன் பின்னணியில் தொடங்கி, WebdriverIO-வைத் தொடங்குவதற்கு முன் அதன் socket தயாராகும் வரை காத்திருக்க வேண்டும். மாற்றாக, Xvfb-ஐப் பயன்படுத்தலாம்.

#### Xvfb {#xvfb}

Ubuntu அல்லது Debian-இல்:

```Dockerfile
RUN apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y xvfb
```

Ubuntu 22.04 மற்றும் Debian 11 மிகப் பழைய Weston-ஐ வழங்குவதால், அவற்றில் Xvfb-ஐப் பயன்படுத்துங்கள். Xvfb மட்டும் நிறுவப்பட்டிருந்தால், கூடுதல் கட்டமைப்பு எதுவும் இல்லாமலேயே testrunner அதைப் பயன்படுத்தும்.

பிற distributions-க்கு, [தானியங்கி நிறுவல் ஆதரவு](#automatic-installation-support) பகுதியில் உள்ள package பெயர்களைப் பயன்படுத்துங்கள்.

### ஏற்கனவே உள்ள display-ஐப் பயன்படுத்துதல் {#using-an-existing-display}

உங்கள் CI ஏற்கனவே ஒரு display-ஐ வழங்கினால், testrunner அதையே பயன்படுத்தும், புதிதாக எதையும் தொடங்காது.

Weston-ஐப் பயன்படுத்த, `xwayland-run` package-இல் உள்ள `wlheadless-run` மூலம் testrunner-ஐ இயக்குங்கள். இது Weston-க்கு ஒரு தனிப்பட்ட runtime directory-ஐ வழங்கி, அதன் socket தயாராகும் வரை காத்திருக்கிறது. இதிலுள்ள flags, testrunner தொடங்கும் Weston-இன் flags-உடன் பொருந்துகின்றன:

```sh
wlheadless-run -c weston --renderer=pixman --idle-time=0 -- npx wdio run wdio.conf.ts
```

Xvfb-ஐப் பயன்படுத்த, `xvfb-run` மூலம் testrunner-ஐ இயக்குங்கள்:

```sh
xvfb-run -a npx wdio run wdio.conf.ts
```

## தானியங்கி நிறுவல் ஆதரவு {#automatic-installation-support}

`displayServerAutoInstall` கீழே உள்ள package managers-உடன் செயல்படுகிறது. நிறுவல்கள் பயனர் தலையீடு இல்லாமல் நடைபெறும், 240 விநாடிகளுக்குப் பிறகு நேரம் முடிந்துவிடும். வேறு எந்த package manager-ஐப் பயன்படுத்தினாலும், display server-ஐ நீங்களே நிறுவுங்கள்.

| Package manager | Distributions | Weston | Xvfb |
|-----------------|---------------|--------|------|
| `apt-get` | Ubuntu, Debian | `weston` | `xvfb` |
| `dnf` | Fedora, CentOS Stream, RHEL, Rocky Linux, AlmaLinux | `weston` | `xorg-x11-server-Xvfb` |
| `zypper` | openSUSE, SUSE Linux Enterprise | `weston` | `xvfb-run` |
| `pacman` | Arch Linux, Manjaro | `weston` | `xorg-server-xvfb` |
| `apk` | Alpine Linux | `weston` `weston-backend-headless` `weston-shell-desktop` | `xvfb-run` |
| `xbps-install` | Void Linux | `weston` | `xvfb-run` |

- Arch Linux பகுதியளவு மேம்படுத்தல்களை ஆதரிக்காததால், அதில் நிறுவல் `pacman -Syu` எனும் முழு system மேம்படுத்தலை இயக்குகிறது. காலாவதியான image-இல் இது 240 விநாடி வரம்பைத் தாண்டக்கூடும். எனவே அங்கு display server-ஐ முன்கூட்டியே நிறுவுங்கள்.
- Enterprise Linux 10-இல் Xvfb இல்லை. அது Weston-ஐ EPEL-இல் மட்டுமே வழங்குகிறது, அதற்கு CRB தேவை. CentOS Stream, AlmaLinux மற்றும் Rocky Linux-இல், நிறுவல் இவ்விரண்டையும் இயக்கி, இயக்கப்பட்ட நிலையிலேயே விட்டுவிடுகிறது. RHEL மற்றும் Oracle Linux-இல், [Display server-ஐ முன்கூட்டியே நிறுவுதல்](#preinstalling-a-display-server) பகுதியில் உள்ளதுபோல் அவற்றை நீங்களே அமைத்துக்கொள்ளுங்கள்.

## Logs {#logs}

Display server ஆனது launcher process-இல் இயங்குவதால், அதன் செய்திகள் launcher log-இல் இருக்கும்: உங்கள் `outputDir`-இல் உள்ள `wdio.log`, அல்லது `outputDir` அமைக்கப்படவில்லை என்றால் terminal. எந்த display server தொடங்கியது, அது எந்த மாறிகளை அமைத்தது என்பதை log காட்டுகிறது. கூடுதல் விவரங்களுக்கு, அதன் log level-ஐ உயர்த்துங்கள்:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    outputDir: './logs',
    logLevels: { '@wdio/display-server': 'debug' }
}
```

## சிக்கல் தீர்வு {#troubleshooting}

### Chrome `DevToolsActivePort file doesn't exist` பிழையுடன் தோல்வியடைகிறது {#chrome-fails-with-devtoolsactiveport-file-doesnt-exist}

முழுச் செய்தி `Chrome failed to start: exited abnormally. (DevToolsActivePort file doesn't exist)` ஆகும். window-ஐத் திறப்பதற்கு display இல்லாத headed Chrome இதற்கு ஒரு பொதுவான காரணம். எந்த display server தொடங்கியது என்பதை [launcher log](#logs)-இல் சரிபாருங்கள். எதுவும் தொடங்கவில்லை என்றால், [Launcher log-இல் `No display server could be started` காட்டப்படுகிறது](#the-launcher-log-shows-no-display-server-could-be-started) பகுதியைப் பார்க்கவும். உங்கள் tests-க்குக் காணக்கூடிய window தேவையில்லை என்றால், [மெய்நிகர் display அல்லது native headless: எப்போது எதைப் பயன்படுத்துவது](#when-to-use-a-virtual-display-vs-native-headless) பகுதியில் உள்ளதுபோல், native headless பயன்முறையைப் பயன்படுத்துங்கள்.

### Chrome `user data directory is already in use` பிழையுடன் தோல்வியடைகிறது {#chrome-fails-with-user-data-directory-is-already-in-use}

முழுச் செய்தி `session not created: probably user data directory is already in use` என்று தொடங்குகிறது. இது பெரும்பாலும் தவறான புரிதலை ஏற்படுத்தக்கூடியது: பொதுவாக browser செயலிழந்து, முந்தைய instance-இன் profile directory-உடன் மீண்டும் தொடங்கியது என்பதையே இது குறிக்கிறது. நிலையான display பெரும்பாலும் இதைத் தீர்க்கும். இல்லையென்றால், ஒவ்வொரு session-க்கும் தனித்துவமான `--user-data-dir`-ஐ வழங்குங்கள். `--user-data-dir` இல்லாதபோது, ChromeDriver ஒவ்வொரு session-க்கும் புதிய தற்காலிக profile-ஐப் பயன்படுத்துகிறது. நீங்கள் அமைக்கும் `--user-data-dir`-ஐ WebdriverIO ஒருபோதும் மாற்றவோ நீக்கவோ செய்யாது. எனவே ஒரு profile-ஐத் தக்கவைக்க விரும்பினால் அதை அமைக்கவும்.

### Launcher log-இல் `No display server could be started` காட்டப்படுகிறது {#the-launcher-log-shows-no-display-server-could-be-started}

முழுச் செய்தி `No display server could be started; continuing without a virtual display` ஆகும். எந்த display server-உம் நிறுவப்படவில்லை, அல்லது எதுவும் தொடங்கவில்லை என்பதே இதன் பொருள். அதற்கு முந்தைய செய்திகள் காரணத்தைக் கூறுகின்றன:

- `wayland not found. To enable auto-install, set 'displayServerAutoInstall: true' in your WDIO config.` அல்லது `xvfb not found. To enable auto-install, set 'displayServerAutoInstall: true' in your WDIO config.`: எதுவும் நிறுவப்படவில்லை, தானியங்கி நிறுவலும் முடக்கப்பட்டுள்ளது.
- `wayland failed to start: ...` அல்லது `xvfb failed to start: ...`: அதைத் தொடர்ந்து server-இன் பிழை வெளியீடு வரும்.
- `Failed to install Weston` அல்லது `Failed to install Xvfb`: நிறுவல் தோல்வியடைந்தது.
- `wayland still not found after installing` அல்லது `xvfb still not found after installing`: நிறுவல் வெற்றியடைந்தது, ஆனால் அந்த server கிடைக்கவில்லை. எடுத்துக்காட்டாக, தனிப்பயன் `displayServerAutoInstallCommand` மற்றொன்றை மட்டுமே நிறுவுவதால் இது நிகழலாம். உங்கள் கட்டளை நிறுவும் server-க்கு `displayServer`-ஐ அமைக்கவும்.

உங்கள் image-இல் Weston அல்லது Xvfb-ஐ நிறுவுங்கள், அல்லது `displayServerAutoInstall: true` என அமைக்கவும்.

### Xvfb `Failed to find a socket to listen on` பிழையுடன் வெளியேறுகிறது {#xvfb-exits-with-failed-to-find-a-socket-to-listen-on}

Xvfb தனது socket-ஐ `/tmp/.X11-unix`-இல் உருவாக்குகிறது. அந்த directory ஏற்கனவே இருந்தால், அது test பயனரால் எழுதக்கூடியதாக இருக்க வேண்டும். எடுத்துக்காட்டாக, mode `1777` அவ்வாறு இருக்கும்.

### Weston-இல் Chrome அல்லது Electron `Missing X server or $DISPLAY` பிழையுடன் தோல்வியடைகிறது {#chrome-or-electron-fails-under-weston-with-missing-x-server-or-display}

Browser ஆனது Wayland-க்குப் பதிலாக X11-ஐ முயற்சித்துள்ளது. WebdriverIO அதைத் தொடங்கவில்லை என்றால், [WebdriverIO தொடங்காத browsers](#browsers-webdriverio-doesnt-launch) பகுதியைப் பார்க்கவும். இல்லையென்றால், அதன் args-இலிருந்து `--ozone-platform=x11`-ஐ நீக்குங்கள்.

### Chrome அல்லது Edge-இல் focus சார்ந்த tests தோல்வியடைகின்றன {#focus-dependent-tests-fail-in-chrome-or-edge}

பகிரப்பட்ட display-இல் உள்ள பக்கங்களுக்கு focus இல்லாமல் போகலாம் என்பதால், `document.hasFocus()` ஆனது `false`-ஐத் தருகிறது. [Window focus](#window-focus) பகுதியில் உள்ளதுபோல், focus emulation-ஐ இயக்குங்கள்.

### Weston-இல் ஒரு X11 கருவி அல்லது app `cannot open display` அல்லது `Can't open display` பிழையுடன் தோல்வியடைகிறது {#an-x11-tool-or-app-fails-under-weston-with-cannot-open-display-or-cant-open-display}

Weston `DISPLAY`-ஐ வழங்குவதில்லை. testrunner அதற்குப் பதிலாக Xvfb-ஐத் தொடங்கும் வகையில் `displayServer: 'xvfb'` என அமைக்கவும். Weston-ஐ நீங்களே தொடங்கியிருந்தால், run-ஐ `xvfb-run` மூலம் இயக்குங்கள். ஏனெனில் testrunner புதிதாக ஒன்றைத் தொடங்குவதற்குப் பதிலாக, ஏற்கனவே உள்ள display-ஐப் பயன்படுத்துகிறது.

## அடுத்த படிகள் {#next-steps}

- ஒவ்வொரு `displayServer*` option-க்குமான [கட்டமைப்பு](/docs/configuration#displayserverenabled) குறிப்பேடு.
- v9 options ஆன `autoXvfb` மற்றும் `xvfb*`-க்கான மாற்றுகளுக்கு [v10 இடம்பெயர்வு வழிகாட்டி](/docs/v10-migration#virtual-displays-on-linux).
- உங்கள் test suite-ஐ CI-இல் இயக்க [Docker](/docs/docker) மற்றும் [GitHub Actions](/docs/githubactions).
- Linux-இல் Electron, Tauri மற்றும் Dioxus-க்கு [Desktop Apps](/docs/platforms/desktop#linux).
---
id: targets
title: 세션 대상
description: wdio session으로 브라우저, 모바일 앱, 데스크톱 앱, Electron 앱 또는 클라우드 디바이스를 엽니다.
---

`wdio session open`은 세션을 시작합니다. 첫 번째 인수는 대상(target)입니다. `default` 세션을 재사용하세요. 두 세션이 동시에 필요한 경우에만 `-s <name>`을 전달하세요. 대상에 Appium, 데스크톱 드라이버 또는 클라우드 자격 증명이 필요한 경우 먼저 `npx wdio session doctor <target>`을 실행하세요.

Chrome, Android, Electron 플레이어는 동일한 [WebdriverIO 데모 앱](https://github.com/webdriverio/native-demo-app)(Expo 기니피그 앱, 태그 `v2.2.0`)을 구동합니다. Chrome과 Electron은 일반 데스크톱 창에서 로컬 Expo 웹 서버를 사용합니다. Android는 [v2.2.0 릴리스 apk](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk)(`com.wdiodemoapp`)를 설치합니다. iOS는 v2.2.0 시뮬레이터 앱(`org.wdiodemoapp`)을 설치하고 `touchId`를 사용합니다. 각 플레이어는 명령을 입력한 다음 창에 결과를 보여줍니다. 일시 정지하거나 이전 또는 다음 명령으로 이동하여 창을 변경한 줄을 확인하세요.

공통 흐름은 다음과 같습니다: 앱을 열고, `alice@webdriver.io` / `supersecret`으로 로그인하고, 로봇 로고("You found me!!!")에 도달한 다음, 9조각 퍼즐을 완성합니다. Chrome과 Electron은 추가로 Weather 화면에서 위치와 야간 시계를 설정하고, WebdriverIO 첫 페이지를 보여주는 인앱 WebView를 열고, 캐러셀을 드래그합니다. Android 플레이어는 네이티브 스와이프 화면을 해당 로봇까지 스크롤합니다. `export`는 방금 구동한 세션의 Mocha 스펙을 작성합니다.

<a id="postcard"></a>

## 브라우저 {#browsers}

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session open firefox http://localhost:3000
npx wdio session open edge http://localhost:3000
npx wdio session open safari http://localhost:3000
```

Chrome은 헤드리스로 열립니다. 창을 표시하려면 `--headed`를 추가하세요. Chrome, Firefox, Edge는 설치되어 있지 않으면 처음 사용할 때 다운로드됩니다. 로컬 Safari는 macOS가 필요합니다. 클라우드 또는 원격 Safari는 모든 호스트에서 작동합니다.

### 헤드리스 모드의 User agent {#user-agent-in-headless-mode}

헤드리스 Chrome과 Edge는 user agent에서 자신을 `HeadlessChrome/<version>`으로 식별합니다. 같은 브라우저의 표시되는 창은 `Chrome/<version>`을 보냅니다. 많은 사이트가 헤드리스 토큰이 포함된 요청을 거부합니다: Akamai는 "Access Denied"로 응답하고 Cloudflare는 "Just a moment..."를 표시합니다. 이들은 페이지 스크립트가 실행되기 전에 요청을 보고 판단합니다. 그러면 에이전트는 같은 사이트를 여는 사람은 결코 보지 않는 차단 페이지를 보게 됩니다.

따라서 헤드리스 Chrome 또는 Edge 세션은 같은 브라우저의 표시되는 창이 보낼 user agent를 보냅니다. 이는 토큰만 변경할 뿐이며 자동화를 숨기지는 않습니다:

- `navigator.webdriver`는 `true`로 유지됩니다.
- chromedriver 자체의 표식은 여전히 페이지에 남아 있습니다.
- 자동화 여부를 검사하는 사이트는 여전히 이를 감지합니다.

user agent가 재정의되는 동안 Chrome은 user agent client hints를 보내지 않으므로 `navigator.userAgentData.brands`는 비어 있습니다. 이 재정의에는 WebDriver BiDi가 필요하므로, `--no-bidi`로 연 세션은 헤드리스 user agent를 유지합니다.

특정 user agent를 보내려면 브라우저 인수로 전달하세요. 그러면 세션은 user agent를 변경하지 않습니다:

```sh
npx wdio session open chrome https://example.com --arg=--user-agent="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/154.0.0.0 Safari/537.36"
```

사이트에서 여전히 봇 검사가 표시되면 `--headed`로 표시되는 창을 사용해 보세요. 그것도 차단된다면 해당 사이트는 자동화된 브라우저의 접근을 허용하지 않는 것입니다. 검사를 우회하려 하지 말고 그 사실을 보고하세요.

헤드 모드 Chrome 창은 탭 표시줄과 주소 표시줄을 유지하며, 이것으로 Electron 창과 구별할 수 있습니다. `--viewport 1280x800`은 일반 브라우저 페이지입니다. 웹에서 앱은 왼쪽 사이드바를 사용합니다. WebdriverIO 로고는 해당 사이드바 상단에 있습니다. 항목은 Home, Weather, Web, Login, Forms, Swipe, Drag, Perms, Data입니다. 홈 화면에는 iOS 및 Android와 함께 browser와 desktop이 나열됩니다.

Weather는 `navigator.geolocation`과 `Date`를 읽습니다. `geolocation 35.6762 139.6503`은 도쿄입니다. 이는 다음 로드 시 적용되므로 `click "aria/Weather"` 전에 `reload`를 실행하세요. 그러면 위젯에 도쿄, 21°, 비가 표시됩니다. `emulate clock 2026-06-21T23:30:00Z`는 같은 카드를 낮 하늘에서 밤 하늘로 바꾸고 시계를 오후 11:30으로 설정합니다. 두 번째 `emulate clock`은 첫 번째를 대체합니다.

WebView 탭은 앱 내부에서 `https://webdriver.io/`를 로드합니다. Login은 약 1.5초 기다린 다음 `Success` 및 `You are logged in!` 텍스트가 있는 대화 상자를 엽니다. 이 대기가 화면에 표시되는 동안 LOGIN 버튼은 200×50 주황색 컨트롤로 유지됩니다. `dialog accept`는 대화 상자를 닫습니다. `swipe`는 모바일 전용입니다. 캐러셀을 넘기려면 `[data-testid=Carousel]`을 `aria/Next card`로 두 번 드래그하세요. 녹화된 웹 빌드는 `document`에서 `pointerup`을 수신하므로, 드래그는 캐러셀에서 시작하고 포인터는 캐러셀 바깥에 있는 `Next card`에서 놓을 수 있습니다. `scroll down --px 560`은 WebdriverIO 로봇을 화면에 표시합니다. 그 아래의 캡션은 "You found me!!!"입니다. 퍼즐 조각은 `aria/drag-l2`부터 `aria/drag-l3`까지이며, 일치하는 `aria/drop-…` 대상에 놓습니다. 트레이 순서는 `l2`, `r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1`, `l3`입니다.

```sh
npx wdio session open chrome http://127.0.0.1:8081 --headed --viewport 1280x800
npx wdio session geolocation 35.6762 139.6503
npx wdio session reload
npx wdio session click "aria/Weather"
npx wdio session emulate clock 2026-06-21T23:30:00Z
npx wdio session click "aria/Webview"
npx wdio session click "aria/Login"
npx wdio session fill "aria/input-email" "alice@webdriver.io"
npx wdio session fill "aria/input-password" "supersecret"
npx wdio session click "aria/button-LOGIN"
npx wdio session dialog accept
npx wdio session click "aria/Swipe"
npx wdio session drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session scroll down --px 560
npx wdio session click "aria/Drag"
npx wdio session drag "aria/drag-l2" "aria/drop-l2"
```

`r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1`, `l3`에 대해 `drag`를 반복하세요.

<SessionTarget id="browser" />

`--viewport 1280x720`은 초기 크기를 설정합니다. `--arg`는 브라우저 인수를 추가하며 반복해서 사용할 수 있습니다. `--profile <dir>`은 여러 번 열 때 프로필을 유지합니다.

<a id="boarding-pass"></a>
<a id="on-your-laptop"></a>
<a id="on-a-phone"></a>

## Android 및 iOS {#android-and-ios}

Android와 iOS는 Appium 3을 통해 실행됩니다. `doctor android`는 누락된 서버나 드라이버를 설치 명령과 함께 보고합니다.

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`. 설치된 Android 패키지는 `--package`와 `--activity`를 사용합니다. 모바일 웹은 앱 대신 `--browser chrome` 또는 `--browser safari`를 사용합니다. `--appium-url http://127.0.0.1:4723/`은 이미 실행 중인 서버에 연결합니다. `bs://…`와 같은 클라우드 앱 URL은 `--app`으로 그대로 전달되며 로컬 파일로 취급되지 않습니다.

<a id="native-boarding-pass"></a>

### 네이티브 데모 앱 {#native-demo-app}

에뮬레이터나 디바이스에서는 같은 기니피그 앱이 v2.2.0 apk입니다:

```sh
curl -fsSL -o android.wdio.native.app.v2.2.0.apk \
    https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk
adb install -r android.wdio.native.app.v2.2.0.apk
```

`open`은 최대 8분 동안 기다립니다. UiAutomator2는 앱을 사용할 수 있기 전에 서버를 설치하고 instrumentation을 시작하는데, 이는 브라우저를 실행하는 것보다 느립니다. 첫 번째 요청은 재시도되지 않습니다: 재시도하면 첫 번째 세션이 아직 설치 중인 동안 같은 디바이스에서 두 번째 Appium 세션이 시작되기 때문입니다. `tap "~Login"`, `fill`, 그리고 `tap "~button-LOGIN"`으로 같은 이메일과 비밀번호로 로그인합니다. 화면이 짧으면 LOGIN 버튼이 화면 아래쪽에 가려지므로, 그 탭 전에 `~Login-screen`을 스크롤하세요. `dialog accept`는 성공 알림을 닫으며, 해당 알림이 화면에 표시된 후에 실행해야 합니다. 알림 텍스트는 `Success` / `You are logged in!`입니다.

지문 버튼은 `~button-biometric`입니다. 이 버튼은 지문이 등록된 후에만 로그인 양식에 나타나므로 이 플레이어는 이를 탭하지 않습니다. `exec -e "await browser.fingerPrint(1)"`은 시스템 프롬프트에 응답합니다(`fingerPrint`는 Android 전용이며, 이를 위한 `wdio session` 하위 명령은 없습니다).

`tap "~Webview"`는 `https://webdriver.io/`의 인앱 WebView입니다. CPU가 하나인 소프트웨어 에뮬레이터에서는 LOADING 레이블 이후 WebView 렌더러가 `libmonochrome`에서 `SIGTRAP`으로 종료되어 페이지가 렌더링되지 않습니다. 플레이어는 이 탭을 건드리지 않습니다.

`tap "~Swipe"`는 캐러셀을 엽니다. `swipe left`로는 페이지가 넘어가지 않습니다: 캐러셀이 `react-native-reanimated-carousel`이고, UIAutomator 스와이프는 첫 번째 카드로 되돌아가기 때문입니다. 스크롤 뷰에 대해 `mobile: swipeGesture`를 `exec`로 반복 실행해야 로봇과 "You found me!!!" 캡션이 나타납니다. 하단 가장자리에서 시작하는 전체 화면 `swipe up`은 대신 Android의 스크린샷 UI를 엽니다. `drag "~drag-l2" "~drop-l2"`(및 나머지 여덟 쌍을 트레이 순서대로)로 퍼즐을 완성합니다. 마지막 프레임은 조립된 로봇과 재시도 컨트롤입니다.

`-s android`는 이 세션을 브라우저 세션과 나란히 유지합니다. 세션이 이것 하나뿐이라면 `-s android`를 생략하세요. `open`은 apk로 이미 설치된 패키지와 액티비티를 사용하며, 등록된 지문이 유지되도록 `--no-reset`을 사용합니다. `"~Login"`은 탭의 접근성 레이블입니다. `wait`는 네이티브 세션에는 적용되지 않습니다.

```sh
npx wdio session -s android open android --package com.wdiodemoapp --activity com.wdiodemoapp.MainActivity --no-reset
npx wdio session -s android tap "~Login"
npx wdio session -s android fill "~input-email" "alice@webdriver.io"
npx wdio session -s android fill "~input-password" "supersecret"
npx wdio session -s android exec -e 'await browser.execute("mobile: scrollGesture", { elementId: (await $("~Login-screen")).elementId, direction: "down", percent: 0.75 }); return "scrolled the login form"'
npx wdio session -s android tap "~button-LOGIN"
npx wdio session -s android dialog accept
npx wdio session -s android tap "~Swipe"
npx wdio session -s android exec -e 'for (let i = 0; i < 6; i++) { await browser.execute("mobile: swipeGesture", { left: 80, top: 180, width: 560, height: 320, direction: "up", percent: 0.95 }) } for (let i = 0; i < 4; i++) { await browser.execute("mobile: swipeGesture", { left: 40, top: 700, width: 640, height: 280, direction: "up", percent: 0.9 }) } return "revealed the robot"'
npx wdio session -s android tap "~Drag"
npx wdio session -s android drag "~drag-l2" "~drop-l2"
```

`r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1`, `l3`에 대해 `drag`를 반복하세요.

<SessionTarget id="android" />

### iOS 시뮬레이터 {#ios-simulator}

같은 화면이 v2.2.0 시뮬레이터 빌드 [ios.simulator.wdio.native.app.v2.2.0.zip](https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/ios.simulator.wdio.native.app.v2.2.0.zip)에도 있습니다. 압축을 풀고 부팅된 시뮬레이터에 `wdiodemoapp.app`을 설치하세요(`xcrun simctl install booted`). 번들 id는 `org.wdiodemoapp`입니다. 이 바이너리는 iPhone Simulator 앱(arm64, iOS 15.1 이상)입니다. macOS와 Xcode가 필요합니다. 이 페이지에는 iOS 플레이어가 없습니다.

로그인, 스와이프, 드래그는 Android와 같은 접근성 레이블을 사용합니다. `swipe left`는 시뮬레이터에서 실행해 보지 않았습니다. Android apk에서는 이 캐러셀의 페이지가 넘어가지 않습니다. 생체 인증 호출은 `fingerPrint`가 아닌 `browser.touchId(true)`입니다. `touchId`를 사용하려면 capability `appium:allowTouchIdEnroll`을 `true`로 설정해야 합니다(`--capabilities`로 전달하세요). 로그인 양식을 열기 전에 시뮬레이터에서 Touch ID를 등록하세요. 그렇지 않으면 생체 인증 버튼이 숨겨진 상태로 유지됩니다.

```sh
npx wdio session -s ios open ios --bundle-id org.wdiodemoapp --capabilities '{"appium:allowTouchIdEnroll":true}'
npx wdio session -s ios tap "~Webview"
npx wdio session -s ios tap "~Login"
npx wdio session -s ios fill "~input-email" "alice@webdriver.io"
npx wdio session -s ios fill "~input-password" "supersecret"
npx wdio session -s ios tap "~button-LOGIN"
npx wdio session -s ios dialog accept
npx wdio session -s ios tap "~button-biometric"
npx wdio session -s ios exec -e "await browser.touchId(true)"
npx wdio session -s ios dialog accept
npx wdio session -s ios tap "~Swipe"
npx wdio session -s ios swipe left
npx wdio session -s ios swipe left
npx wdio session -s ios swipe up
npx wdio session -s ios tap "~Drag"
npx wdio session -s ios drag "~drag-l2" "~drop-l2"
```

나머지 여덟 조각에 대해 Android와 같은 트레이 순서로 `drag`를 반복하세요.

## 데스크톱 앱 {#desktop-apps}

```sh
npx wdio session open macos --bundle-id com.example.shop
npx wdio session open windows --app Root
```

`macos`는 macOS가 필요합니다. `windows`는 Windows가 필요합니다. `--app Root`는 데스크톱에 연결합니다. 설치된 Windows 앱은 애플리케이션 id로 지정합니다. 예: `--app Microsoft.WindowsCalculator`. 경로나 `.exe`는 파일로 해석됩니다.

<a id="launch-console"></a>

## Electron, Tauri 및 Dioxus {#electron-tauri-and-dioxus}

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

앱 경로 없이 `open electron`(또는 `open electron <dir>`, 또는 `--root-dir <dir>`)을 사용하면 `@wdio/electron-service`가 해당 디렉터리의 Electron Forge 또는 electron-builder 설정에서 패키징된 앱을 찾습니다. 경로 대신 `--capabilities '{"wdio:electronServiceOptions":{"appBinaryPath":"…"}}'`를 사용할 수도 있습니다. 엔트리 포인트를 사용하려면 루트 디렉터리에 `electron` 패키지가 설치되어 있어야 합니다.

`open tauri ./my-app`과 `open dioxus ./my-app`은 서비스 패키지가 직접 세션을 시작하지 않는 한 해당 드라이버가 `PATH`에 있어야 합니다. `DISPLAY`나 `WAYLAND_DISPLAY`가 없는 Linux에서는 Xvfb 또는 weston을 설치하세요. Electron은 클래식 WebDriver 프로토콜을 유지합니다. 앱에 플래그를 전달하려면 `--app-arg`를 사용하세요. 환경에서 필요한 경우 `--app-arg=--no-sandbox`도 포함됩니다. `-`로 시작하는 값은 `=`를 사용해야 합니다. 그렇지 않으면 엄격한 파서가 이를 별도의 옵션으로 취급합니다.

여는 디렉터리에 `electron`과 `@wdio/electron-service`를 설치하고, 해당 프로젝트 디렉터리에서 `doctor electron`을 실행하여 둘 다 확인하세요. `main.js`는 `import`를 사용하므로 해당 디렉터리의 `package.json`에 `"type": "module"`이 필요합니다(또는 파일 이름을 `main.mjs`로 지정하세요). 작은 디스플레이에서 제목 표시줄이 화면 밖에 배치되지 않도록 창 크기를 작업 영역에 맞추세요:

```json
{ "type": "module" }
```

```js
import { app, BrowserWindow, screen } from 'electron'

app.whenReady().then(() => {
    const area = screen.getPrimaryDisplay().workArea
    const width = Math.min(1280, area.width)
    const height = Math.min(800, area.height)
    const win = new BrowserWindow({
        width,
        height,
        x: area.x + Math.max(0, Math.round((area.width - width) / 2)),
        y: area.y + Math.max(0, Math.round((area.height - height) / 2)),
        autoHideMenuBar: true,
        webPreferences: { contextIsolation: true, sandbox: true }
    })
    win.loadURL('http://127.0.0.1:8081/')
})
```

아래의 open 명령은 렌더러 샌드박스를 비활성화하지 않습니다. 일부 Linux 컨테이너처럼 환경에서 샌드박스로 Electron을 시작할 수 없는 경우에만 `--app-arg=--no-sandbox`를 추가하세요. Electron 플레이어는 주소 표시줄이 없는 1280×800 창에서 같은 Expo URL을 로드합니다. 로고, 사이드바, 날씨 카드, 로그인 카드, 캐러셀, 퍼즐은 브라우저와 동일합니다. `-s electron`은 브라우저 데모와 나란히 사용되는 세션 이름입니다. Electron은 클래식 프로토콜을 유지하므로 `geolocation`과 `emulate clock`은 BiDi 대신 Chromedriver를 통해 처리됩니다. 명령은 Weather 전의 `reload`를 포함하여 Chrome과 동일하지만, 성공 대화 상자는 예외입니다. Linux에서 `dialog accept`는 네이티브 알림을 수락하지만 말풍선은 화면에 그려진 채로 남아 있습니다. 그 말풍선은 페이지의 일부가 아니므로 이후의 클릭이 닿지 않습니다. 녹화에서는 `window.alert`를 페이지 내 대화 상자로 대체하고 `click "aria/OK"`를 실행합니다. LOGIN 버튼은 대기하는 동안 200×50 주황색 컨트롤로 유지됩니다. 캐러셀, 스크롤, 퍼즐은 Chrome과 같은 명령을 사용합니다.

```sh
npx wdio session -s electron open electron ./main.js
npx wdio session -s electron geolocation 35.6762 139.6503
npx wdio session -s electron reload
npx wdio session -s electron click "aria/Weather"
npx wdio session -s electron emulate clock 2026-06-21T23:30:00Z
npx wdio session -s electron click "aria/Webview"
npx wdio session -s electron click "aria/Login"
npx wdio session -s electron fill "aria/input-email" "alice@webdriver.io"
npx wdio session -s electron fill "aria/input-password" "supersecret"
npx wdio session -s electron click "aria/button-LOGIN"
npx wdio session -s electron click "aria/OK"
npx wdio session -s electron click "aria/Swipe"
npx wdio session -s electron drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session -s electron drag "[data-testid=Carousel]" "aria/Next card"
npx wdio session -s electron scroll down --px 560
npx wdio session -s electron click "aria/Drag"
npx wdio session -s electron drag "aria/drag-l2" "aria/drop-l2"
```

`r3`, `r1`, `c1`, `c3`, `r2`, `c2`, `l1`, `l3`에 대해 `drag`를 반복하세요.

<SessionTarget id="electron" />

## 클라우드 디바이스 {#cloud-devices}

```sh
npx wdio session open chrome https://webdriver.io --provider browserstack
```

`--provider`는 `browserstack`, `saucelabs`, `testingbot` 또는 `testmu`입니다. 제공업체의 사용자 이름과 액세스 키를 export하세요. `doctor <provider>`는 이 값들이 설정되어 있는지 확인하며 값을 출력하지는 않습니다. `--tunnel true`는 테스트 대상 앱이 로컬 머신에 있을 때 제공업체의 터널을 자동으로 시작합니다: BrowserStack Local, Sauce Connect, TestingBot Tunnel 또는 LambdaTest Tunnel. 각각 프로젝트에 해당 패키지(`browserstack-local`, `saucelabs`, `testingbot-tunnel-launcher`, `@lambdatest/node-tunnel`)가 필요하며, TestingBot 터널은 Java도 필요합니다. `--tunnel <name>`은 해당 이름으로 터널을 시작합니다. `--tunnel external`은 아무것도 시작하지 않습니다: 터널을 직접 실행할 때 사용하고, `--tunnel-name <name>`을 전달하여 터널이 실행 중인 이름을 보내세요.

이름 없이 `--tunnel true`를 사용하면 터널에 생성된 이름(`wdio-session-<id>`)이 부여되므로 두 세션이 실수로 터널을 공유하지 않습니다. 같은 프로세스에서 같은 터널 이름을 지정한 세션들은 터널을 공유하며, 그중 마지막 세션이 닫힌 후 터널이 중지됩니다. 각 CLI 세션은 자체 데몬 프로세스에서 실행되고 자체 터널을 시작하므로, 동시에 실행되는 CLI 세션에는 서로 다른 터널 이름을 지정하세요. BrowserStack Local은 생성된 이름으로 `force` 없이 시작되므로, 동시에 실행되는 이름 없는 세션은 각각 자체 터널을 유지합니다. 이름이 지정된 BrowserStack 터널(`--tunnel <name>` 또는 `--tunnel-name <name>`)은 `force`로 시작되며, 이 경우 BrowserStack은 시작하기 전에 같은 키로 실행 중인 다른 Local 인스턴스를 종료합니다. 따라서 해당 인스턴스들이 오래된(stale) 것일 때만 이름이 지정된 터널을 사용하세요.

## WebdriverIO 설정 파일 {#a-webdriverio-config}

`open`은 대상 이름 대신 설정 파일과 capability 인덱스를 받을 수 있습니다:

```sh
npx wdio session open ./wdio.conf.ts 0
```

프로젝트에 `tsx`가 있으면 TypeScript 설정은 `tsx`로 로드됩니다. `tsx`는 선택 사항입니다: 없으면 설정은 Node 타입 스트리핑 또는 jiti를 통해 로드되며, 로드에 실패한 설정은 설치 명령과 함께 `MISSING_DEPENDENCY`를 보고합니다.

`--hostname`, `--port`, `--path`, `--protocol`은 세션을 이미 실행 중인 WebDriver 엔드포인트로 지정합니다. 세션을 닫아도 해당 엔드포인트는 중지되지 않습니다.

## 문제 해결 {#troubleshooting}

| 메시지 | 해결 방법 |
| --- | --- |
| `MISSING_DEPENDENCY` | 오류에 명시된 패키지를 설치하세요. `doctor <target>`도 같은 설치 명령을 출력합니다. Electron은 여는 디렉터리에 `@wdio/electron-service`와 `electron`이 필요합니다. |
| `MISSING_APPIUM_DRIVER` | 오류에 표시된 `npx appium driver install …` 명령을 실행하세요. |
| `MISSING_BINARY` | 명시된 드라이버(`tauri-driver` 또는 `wdio-dioxus-driver`)를 `PATH`에 추가하세요. |
| `MISSING_CREDENTIALS` | 오류에 명시된 변수를 export하세요. |
| `NOT_SUPPORTED` | `macos`는 macOS 전용이고 `windows`는 Windows 전용입니다. `swipe`는 모바일 전용입니다. Chrome과 Electron에서는 `[data-testid=Carousel]`을 `aria/Next card`로 드래그하세요. |
| `No dialog open.` | 알림이 열려 있지 않습니다. Android에서는 `dialog accept` 전에 성공 알림이 표시될 때까지 기다리세요. Linux Electron에서는 `acceptAlert` 후에도 네이티브 말풍선이 화면에 그려진 채로 남아 있으면서 대화 상자가 없다고 보고할 수 있습니다. 플레이어는 대신 페이지 내 대화 상자와 `click "aria/OK"`를 사용합니다. |
| `The instrumentation process cannot be initialized` | UiAutomator2가 제시간에 수신 대기를 시작하지 못했습니다. 세션은 서버 설치에 최대 180초를 허용한 후, 해당 실행에 240초를 허용합니다. 소프트웨어 에뮬레이터에서는 CPU 하나와 720×1280 스킨을 사용하면 v2.2.0 apk가 홈 화면까지 도달합니다. CPU 두 개의 1080×2400 이미지에서는 `system_server`가 ANR을 일으켜 서버가 수신 대기를 시작하지 못합니다. |
| `Request timed out! Consider increasing the "connectionRetryTimeout" option.` | Appium이 아직 세션을 생성하는 동안 클라이언트가 포기했습니다. Android와 iOS는 첫 번째 요청에 대해 480초를 기다리며 다시 보내지 않습니다. |
| `"wait" is not supported for android (UiAutomator2) sessions.` | `wait`는 브라우저 세션용입니다. |
| `The fingerPrint command is only available for Android.` | `browser.fingerPrint`는 Android용 호출입니다. iOS는 `browser.touchId`를 사용합니다. |
| `App not found:` | 존재하는 apk 경로를 전달하거나, 이미 설치된 앱에는 `--package`와 `--activity`를 사용하세요. |
| `Pass --package <id>.` | Android에서 `deeplink`는 `--package`가 필요합니다. |

## 다음 단계 {#next-steps}

- [스냅샷과 ref](/docs/session/snapshots) — `open` 후 화면 읽기
- [명령어](/docs/session-commands) — 모든 `open` 플래그
- [wdio session](/docs/session) — 기본 루프
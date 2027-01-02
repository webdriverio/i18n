---
id: emulation
title: 에뮬레이션
description: "emulate 명령어를 사용하여 지리적 위치, 미디어 기능, 사용자 에이전트, 네트워크, 로케일, 시간대, 화면 및 디바이스를 에뮬레이션합니다."
---

WebdriverIO에서는 [`emulate`](/docs/api/browser/emulate) 명령어를 사용하여 브라우저 동작을 에뮬레이션할 수 있습니다. 이 명령어는 현재 최상위 브라우징 컨텍스트에 대해 [WebDriver BiDi 에뮬레이션 모듈](https://w3c.github.io/webdriver-bidi/#module-emulation)을 구동합니다. 재정의는 즉시 적용되며, 페이지를 다시 로드할 필요가 없습니다. 단, `clock`은 예외입니다. BiDi에는 clock 명령어가 없으므로 이 범위는 여전히 가짜 타이머를 설치합니다.

<LiteYouTubeEmbed
    id="2bQXzIB_97M"
    title="WebdriverIO Tutorials: The Emulate Command - Emulate Web APIs at Runtime with WebdriverIO"
/>

:::info

이 기능은 브라우저의 WebDriver Bidi 지원이 필요합니다. 최신 버전의 Chrome, Edge 및 Firefox는 이를 지원하지만, Safari는 __지원하지 않습니다__. 업데이트 사항은 [wpt.fyi](https://wpt.fyi/results/webdriver/tests/bidi/emulation?label=experimental&label=master&aligned)에서 확인하세요. 또한 브라우저를 실행하기 위해 클라우드 공급업체를 사용하는 경우, 해당 공급업체도 WebDriver Bidi를 지원하는지 확인하세요.

테스트에서 WebDriver Bidi를 활성화하려면 capabilities에 `webSocketUrl: true`가 설정되어 있는지 확인하세요.

명령어를 구현하지 않은 브라우저는 자체 오류인 `unknown command` 또는 `unsupported operation`으로 호출을 거부합니다. WebdriverIO는 해당 오류를 그대로 반환하며, 프리로드 스크립트나 CDP로 대체(fallback)하지 않습니다.

:::

`emulate`는 해당 범위를 해제하는 함수를 반환합니다. [`browser.restore()`](/docs/api/browser/restore)는 활성화된 모든 범위 또는 지정한 범위를 해제합니다.

## Geolocation {#geolocation}

브라우저의 지리적 위치를 특정 지역으로 변경합니다. 예:

```ts
await browser.emulate('geolocation', {
    latitude: 52.52,
    longitude: 13.39,
    accuracy: 100
})
await browser.setPermissions({ name: 'geolocation' }, 'granted')
await browser.url('https://www.google.com/maps')
await browser.$('aria/Show Your Location').click()
await browser.pause(5000)
console.log(await browser.getUrl()) // outputs: "https://www.google.com/maps/@52.52,13.39,16z?entry=ttu"
```

이는 `getCurrentPosition` 및 `watchPosition`을 포함한 브라우저의 지리적 위치 스택을 사용합니다. 예제에서처럼 페이지에서 여전히 geolocation 권한 부여가 필요할 수 있습니다. 선택적 필드는 `accuracy`, `altitude`, `altitudeAccuracy`, `heading` 및 `speed`입니다.

페이지가 위치를 읽지 못하도록 하려면:

```ts
await browser.emulate('geolocation', { error: 'positionUnavailable' })
```

## Color Scheme 및 기타 미디어 기능 {#color-scheme-and-other-media-features}

`prefers-color-scheme` 미디어 기능을 변경합니다:

```ts
await browser.emulate('colorScheme', 'light')
await browser.url('https://webdriver.io')
const backgroundColor = await browser.$('nav').getCSSProperty('background-color')
console.log(backgroundColor.parsed.hex) // outputs: "#efefef"

await browser.emulate('colorScheme', 'dark')
const backgroundColorDark = await browser.$('nav').getCSSProperty('background-color')
console.log(backgroundColorDark.parsed.hex) // outputs: "#000000"
```

이는 CSS `@media (prefers-color-scheme)`뿐만 아니라 [`window.matchMedia`](https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia)도 업데이트합니다. 다시 로드할 필요가 없습니다.

`media`는 나머지 미디어 기능 맵을 설정합니다. 예를 들어 reduced motion의 경우:

```ts
await browser.emulate('media', { prefersReducedMotion: 'reduce', hover: 'none' })
```

`colorScheme`과 `media`는 하나의 맵을 공유합니다. BiDi 명령어는 전체 맵을 교체하므로 나중에 호출한 것이 우선합니다. 두 범위 중 하나를 복원하면 맵이 해제됩니다.

`forcedColors`는 별개의 명령어입니다. 이는 `forced-colors` 미디어 기능이 아니라 강제 색상 테마(`'light'` 또는 `'dark'`)를 설정합니다. 해당 미디어 기능은 `media`에서 `forcedColors: 'none' | 'active'`로 유지됩니다.

## User Agent {#user-agent}

다음과 같이 브라우저의 사용자 에이전트를 변경합니다:

```ts
await browser.emulate('userAgent', 'Chrome/1.2.3.4 Safari/537.36')
```

이는 브라우저의 사용자 에이전트 재정의이며, 패치된 `navigator.userAgent` 속성이 아닙니다. 브라우저 공급업체들은 User Agent를 점진적으로 폐기하고 있습니다.

## 온라인 상태 {#online-state}

브라우징 컨텍스트를 오프라인으로 전환합니다:

```ts
await browser.emulate('onLine', false)
```

`false`는 `{ type: 'offline' }`과 함께 `emulation.setNetworkConditions`를 전송합니다. Fetch, WebSocket 및 WebTransport가 실패하며, [`navigator.onLine`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine)도 이를 따릅니다. `true` 및 범위 복원은 해당 조건을 해제합니다. 처리량과 지연 시간은 [`throttleNetwork`](/docs/api/browser/throttleNetwork)에서 다룹니다. BiDi 네트워크 조건은 오프라인만 지원합니다.

## 로케일, 시간대 및 터치 {#locale-timezone-and-touch}

```ts
await browser.emulate('locale', 'fr-FR')
await browser.emulate('timezone', 'Pacific/Honolulu')
await browser.emulate('touch', 1)
```

`locale`은 BCP 47 태그입니다. `timezone`은 IANA 이름 또는 `+02:00`과 같은 오프셋입니다. `touch`는 `maxTouchPoints`이며 `>= 1`인 정수여야 합니다. `touch`를 복원하면 재정의가 해제됩니다. `0`으로 설정할 수는 없습니다.

## 화면, 방향 및 레이아웃 {#screen-orientation-and-layout}

```ts
await browser.emulate('screen', { width: 390, height: 844 })
await browser.emulate('orientation', { natural: 'portrait', type: 'portrait-primary' })
await browser.emulate('viewportMeta', true)
await browser.emulate('textLayout', 'mobile')
await browser.emulate('scrollbar', 'overlay')
await browser.emulate('scripting', false)
```

`screen`은 뷰포트가 아니라 웹에 노출되는 화면 영역입니다. `orientation.natural`은 `'portrait'` 또는 `'landscape'`입니다. `orientation.type`은 `'portrait-primary'`, `'portrait-secondary'`, `'landscape-primary'` 또는 `'landscape-secondary'`입니다.

`viewportMeta`는 `true`만 허용합니다. 스펙 값이 `true | null`이므로 `false`는 없습니다. 복원하면 해제됩니다. `textLayout`은 `'mobile'`만 허용합니다. `scripting`은 비활성화만 가능합니다. 스펙상 스크립팅을 강제로 켤 수는 없습니다. `scrollbar`는 `'classic'` 또는 `'overlay'`입니다.

## Clock {#clock}

[`emulate`](/docs/emulation) 명령어를 사용하여 브라우저 시스템 시계를 수정할 수 있습니다. 이는 시간 관련 네이티브 전역 함수를 재정의하여 `clock.tick()` 또는 반환된 clock 객체를 통해 동기적으로 제어할 수 있게 합니다. 제어 대상은 다음과 같습니다:

- `setTimeout`
- `clearTimeout`
- `setInterval`
- `clearInterval`
- `Date Objects`

시계는 유닉스 에포크(타임스탬프 0)에서 시작합니다. 즉, `emulate` 명령어에 다른 옵션을 전달하지 않으면 애플리케이션에서 새 Date를 인스턴스화할 때 1970년 1월 1일의 시간을 갖게 됩니다.

##### 예제 {#example}

`browser.emulate('clock', { ... })`를 호출하면 현재 페이지와 이후의 모든 페이지에 대해 전역 함수를 즉시 덮어씁니다. 예:

```ts
const clock = await browser.emulate('clock', { now: new Date(1989, 7, 4) })

console.log(await browser.execute(() => (new Date()).toString()))
// returns "Fri Aug 04 1989 00:00:00 GMT-0700 (Pacific Daylight Time)"

await browser.url('https://webdriverio')
console.log(await browser.execute(() => (new Date()).toString()))
// returns "Fri Aug 04 1989 00:00:00 GMT-0700 (Pacific Daylight Time)"

await clock.restore()

console.log(await browser.execute(() => (new Date()).toString()))
// returns "Thu Aug 01 2024 17:59:59 GMT-0700 (Pacific Daylight Time)"

await browser.url('https://guinea-pig.webdriver.io/pointer.html')
console.log(await browser.execute(() => (new Date()).toString()))
// returns "Thu Aug 01 2024 17:59:59 GMT-0700 (Pacific Daylight Time)"
```

[`setSystemTime`](/docs/api/clock/setSystemTime) 또는 [`tick`](/docs/api/clock/tick)을 호출하여 시스템 시간을 수정할 수 있습니다.

`FakeTimerInstallOpts` 객체는 다음 속성을 가질 수 있습니다:

 ```ts
interface FakeTimerInstallOpts {
    // 지정된 유닉스 에포크로 가짜 타이머를 설치합니다
    // @default: 0
    now?: number | Date | undefined;

    // 가짜로 만들 전역 메서드 및 API 이름의 배열입니다. 기본적으로 WebdriverIO는
    // `nextTick()`과 `queueMicrotask()`를 대체하지 않습니다. 예를 들어,
    // `browser.emulate('clock', { toFake: ['setTimeout', 'nextTick'] })`는
    // `setTimeout()`과 `nextTick()`만 가짜로 만듭니다
    toFake?: FakeMethod[] | undefined;

    // runAll()을 호출할 때 실행될 최대 타이머 수 (기본값: 1000)
    loopLimit?: number | undefined;

    // 실제 시스템 시간 변화에 따라 모의 시간을 자동으로 증가시키도록 WebdriverIO에 지시합니다
    // (예: 실제 시스템 시간이 20ms 변할 때마다 모의 시간이 20ms씩 증가합니다)
    // @default false
    shouldAdvanceTime?: boolean | undefined;

    // shouldAdvanceTime: true와 함께 사용할 때만 관련됩니다. 실제 시스템 시간이
    // advanceTimeDelta ms 변할 때마다 모의 시간을 advanceTimeDelta ms씩 증가시킵니다
    // @default: 20
    advanceTimeDelta?: number | undefined;

    // 각 핸들러에 위임하여 '네이티브'(즉, 가짜가 아닌) 타이머를 해제하도록 FakeTimers에
    // 지시합니다. 기본적으로 이들은 해제되지 않으며, FakeTimers를 설치하기 전에 타이머가
    // 존재했다면 예기치 않은 동작이 발생할 수 있습니다.
    // @default: false
    shouldClearNativeTimers?: boolean | undefined;
}
```

## Device {#device}

`emulate` 명령어는 특정 모바일 또는 데스크톱 디바이스의 에뮬레이션도 지원합니다. 데스크톱 브라우저 엔진은 모바일 엔진과 다르므로, 이 기능은 결코 모바일 테스트에 사용해서는 안 됩니다. 애플리케이션이 작은 뷰포트 크기에서 특정 동작을 제공하는 경우에만 사용해야 합니다.

디바이스에 대해 WebdriverIO는 다음을 수행합니다:

- 디스크립터에서 사용자 에이전트를 설정합니다
- 뷰포트와 디바이스 배율(device scale factor)을 설정합니다
- 디스크립터에 터치가 있으면 `maxTouchPoints`를 `1`로 설정하고, 그렇지 않으면 터치를 해제합니다
- 디스크립터가 모바일이면 모바일 텍스트 레이아웃과 뷰포트 메타 태그를 설정하고, 그렇지 않으면 이를 해제합니다

Chrome과 Edge에서 모바일 디바이스는 뷰포트 메타 태그를 설정하지 않습니다. 해당 재정의를 사용하면 Chromium은 `position: fixed` 요소를 뷰포트보다 네 배 큰 상자에 배치합니다. 페이지에 자체 뷰포트 메타 태그(예: `width=1024`)가 필요한 경우 `browser.emulate('viewportMeta', true)`도 호출하세요. 그러면 fixed 요소가 다시 너무 커집니다.

디바이스 이름으로부터 화면 크기나 방향을 임의로 만들어내지 않습니다. 뷰포트는 `screen.width`가 아닙니다. 이러한 경우에는 `screen` 및 `orientation` 범위를 사용하세요.

뷰포트 변경은 `emulate`가 호출되었을 때 현재였던 최상위 컨텍스트로 전송됩니다. 디바이스를 복원하면 다른 창으로 전환한 이후에도 해당 컨텍스트의 크기가 조정됩니다.

브라우저가 이러한 명령어 중 하나를 거부하면, 이전의 사용자 에이전트, 뷰포트, 터치, 텍스트 레이아웃 및 뷰포트 메타가 원래대로 복원되고 오류가 반환됩니다. 사용자 정의 사용자 에이전트나 `setViewport` 크기는 기본값으로 대체되지 않습니다.

```ts
const restore = await browser.emulate('device', 'iPhone 15')
// test your application ...

// reset user agent, viewport, touch, text layout and viewport meta
await restore()
```

WebdriverIO는 [정의된 모든 디바이스](https://github.com/webdriverio/webdriverio/blob/main/packages/webdriverio/src/deviceDescriptorsSource.ts)의 고정된 목록을 유지 관리합니다.
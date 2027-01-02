---
id: console-logs
title: 콘솔 로그
description: "테스트 실행 중 DevTools가 기록한 브라우저 콘솔 메시지와 WebdriverIO 프레임워크 로그를 캡처하고 검사합니다."
---

테스트 실행 중 모든 브라우저 콘솔 출력을 캡처하고 검사할 수 있습니다. DevTools는 애플리케이션의 콘솔 메시지(`console.log()`, `console.warn()`, `console.error()`, `console.info()`, `console.debug()`)뿐만 아니라 `wdio.conf.ts`에 설정된 `logLevel`에 따라 WebDriverIO 프레임워크 로그도 기록합니다.

**기능:**
- 테스트 실행 중 실시간 콘솔 메시지 캡처
- 브라우저 콘솔 로그(log, warn, error, info, debug)
- 설정된 `logLevel`(trace, debug, info, warn, error, silent)에 따라 필터링된 WebDriverIO 프레임워크 로그
- 각 메시지가 기록된 정확한 시점을 보여주는 타임스탬프
- 맥락 파악을 위해 테스트 단계 및 브라우저 스크린샷과 함께 표시되는 콘솔 로그

**설정:**
```js
// wdio.conf.ts
export const config = {
    // 로그 상세 수준: trace | debug | info | warn | error | silent
    logLevel: 'info', // 캡처할 프레임워크 로그를 제어합니다
    // ...
};
```

이를 통해 테스트 실행 중 JavaScript 오류를 쉽게 디버깅하고, 애플리케이션 동작을 추적하며, WebDriverIO의 내부 작업을 확인할 수 있습니다.

## 데모 {#demo}

### >_ 콘솔 로그 {#_-console-logs}
![Console Logs](/img/devtools/console-logs.gif)
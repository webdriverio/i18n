---
id: debug
title: 세션으로 테스트 디버그하기
description: 실패한 WebdriverIO 실행을 일시 중지하고 wdio session으로 검사한 다음, 재개하거나 닫습니다.
---

`wdio run --debug=agent`는 `await browser.debug()` 지점과 테스트가 실패한 후에 워커를 일시 중지하고, 프레임워크 타임아웃을 24시간으로 늘립니다. 일시 중지는 Mocha 테스트와 Cucumber 스텝 모두에 적용됩니다. 실행 시 세션 이름이 출력됩니다(첫 번째 워커의 경우 `debug-0-0`):

```sh
npx wdio run wdio.conf.ts --debug=agent
npx wdio session -s debug-0-0 snapshot
npx wdio session -s debug-0-0 exec -e "await browser.getTitle()"
npx wdio session -s debug-0-0 resume
```

해당 세션에서 `close`를 실행하면 일시 중지된 테스트가 `Session closed from wdio session` 메시지와 함께 실패합니다. 테스트를 계속 진행해야 할 때는 resume을 사용하세요. 일시 중지 지점에서 실행을 실패시키려면 close를 사용하세요.

`--debug=agent` 없이 `browser.debug()`를 사용하면 여전히 테스트 내부에서 [REPL](/docs/repl)이 열립니다. `--debug=agent`는 코딩 에이전트를 포함한 다른 프로세스가 `wdio session`으로 일시 중지된 워커를 제어할 수 있게 해주는 방법입니다.

## REPL 연결하기 {#attach-a-repl}

`wdio repl --session <name>`은 이미 열려 있는 세션에 연결하며, 종료할 때 세션을 계속 실행 상태로 둡니다:

```sh
npx wdio session open chrome https://webdriver.io
npx wdio repl --session default
```

각 REPL 줄은 `wdio session exec`로 실행됩니다. `.exit`를 입력하면 `Detached from "default" (still running)`이 출력됩니다.

## Doctor {#doctor}

`npx wdio session doctor`는 세션을 열기 전에 Node.js, 브라우저, Appium, SDK 및 클라우드 자격 증명을 확인합니다. `doctor <target>`은 해당 대상에 필요한 항목만 확인합니다. 검사에 실패하면 프로세스가 종료 코드 1로 종료됩니다. 아직 시작 중인 세션은 그대로 유지됩니다. 프로세스가 사라진 세션은 제거됩니다.

## 문제 해결 {#troubleshooting}

| 메시지 | 해결 방법 |
| --- | --- |
| `Session closed from wdio session` | 디버그 세션을 닫았습니다. 테스트를 계속 진행해야 할 때는 `resume`을 사용하세요. |
| `debug-0-0` 세션이 없음 | 실행이 아직 일시 중지되지 않았거나 다른 워커 id를 사용했습니다. `wdio session list`로 이름을 확인할 수 있습니다. |
| 일시 중지가 발생하지 않음 | 명령은 `wdio run --debug=agent`여야 합니다. 통과하는 테스트는 `browser.debug()`를 호출하지 않는 한 일시 중지되지 않습니다. |

## 다음 단계 {#next-steps}

- [디버깅](/docs/debugging) — `browser.debug()`, 중단점 및 불안정한 테스트
- [REPL](/docs/repl) — 대화형 셸
- [wdio session](/docs/session) — 테스트 실행에 연결되지 않은 세션 열기
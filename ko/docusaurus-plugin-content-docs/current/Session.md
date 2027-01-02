---
id: session
title: wdio session
description: 짧은 wdio session 명령으로 셸에서 브라우저, 모바일 앱 또는 데스크톱 앱을 조작한 다음, 그 단계를 테스트로 내보냅니다.
---

`wdio session`은 여러 개의 짧은 셸 명령에 걸쳐 하나의 WebdriverIO 세션을 유지합니다. UI를 탐색하고, 변경 사항을 확인하고, 성공한 단계를 테스트로 만드는 데 사용하세요. `@wdio/cli`(WebdriverIO v10)의 일부입니다.

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session snapshot --interactive
npx wdio session click e3
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio session close
```

세션 이름은 `default`입니다. 두 개의 세션이 동시에 필요한 경우에만 `-s <name>`을 전달하세요. [타깃](/docs/session/targets) 페이지에서는 하나의 Expo 기니피그 앱을 헤드 모드 Chrome 창과 Electron 창에서 모두 데스크톱 크기로 조작합니다. 같은 앱에 대한 Android 및 iOS 명령도 해당 페이지에 있습니다.

## 설치 {#install}

`wdio session`은 WebdriverIO CLI의 일부입니다. `npx wdio`는 스코프가 없는 [`wdio`](https://www.npmjs.com/package/wdio) 패키지를 설치하고 해당 CLI를 실행합니다. `@wdio/session`을 직접 설치할 필요는 없습니다.

```sh
npx wdio session --help
npx wdio session click --help
```

`--help`는 워크플로, 그룹별 액션, 전역 플래그 및 종료 코드를 출력합니다. `<action> --help`는 해당 액션의 인수, 플래그, 플랫폼, 예제 및 관련 액션을 출력합니다. 동일한 내용이 [명령](/docs/session-commands) 페이지에도 있습니다. 에이전트 스킬은 핵심 루프만 담고 나머지는 에이전트가 `--help`를 참조하도록 하므로, CLI가 변경되어도 내용이 오래되지 않습니다.

다음 명령으로 프로젝트를 스캐폴딩하세요:

```sh
npm init wdio@latest
```

"Set up coding agent support"를 수락하면 `.agents/skills/wdio-session/SKILL.md`, `AGENTS.md` 섹션, 그리고 `.wdio/session/` gitignore 항목이 작성됩니다. 나중에 스킬을 설치하려면 다음을 실행하세요:

```sh
npx wdio session skill --install .
```

`npx wdio session doctor`는 Node.js, 브라우저, Appium, SDK 및 클라우드 자격 증명을 확인합니다. `doctor <target>`은 해당 타깃에 필요한 항목만 확인합니다. 확인에 실패하면 프로세스는 1로 종료됩니다.

## 페이지를 열고 조작하기 {#open-a-page-and-act-on-it}

헤드리스 Chrome을 엽니다(창을 표시하려면 `--headed`를 추가하세요). `open`은 페이지의 상호작용 가능한 요소를 출력합니다:

```sh
npx wdio session open chrome http://localhost:3000
```

요소는 `button "Add to cart" [ref=e3]`처럼 표시됩니다. 해당 ref를 사용하세요. 모든 액션은 페이지에서 변경된 내용을 새 요소의 ref와 함께 보고하므로, 별도의 `snapshot`이 필요한 경우는 드뭅니다:

```sh
npx wdio session click e3
npx wdio session exec -e "await expect($('aria/Cart (1)')).toBeDisplayed()"
```

`open firefox`, `open edge`, `open safari`도 동일한 URL을 받습니다. Chrome, Firefox, Edge는 설치되어 있지 않으면 처음 사용할 때 다운로드됩니다. 로컬 Safari는 macOS가 필요합니다. 클라우드 또는 원격 Safari는 어떤 호스트에서도 동작합니다.

### Android {#android}

Android와 iOS는 Appium 3을 통해 실행됩니다. `doctor android`는 서버나 드라이버가 없을 경우 설치 명령과 함께 알려줍니다.

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`. 네이티브 데스크톱: `open macos --bundle-id com.example.shop` 및 `open windows --app Root`.

### Electron {#electron}

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

`open tauri ./my-app`과 `open dioxus ./my-app`은 해당 드라이버가 `PATH`에 있어야 합니다. `DISPLAY` 또는 `WAYLAND_DISPLAY`가 없는 Linux에서는 Xvfb 또는 weston을 설치하세요.

## 관찰과 ref {#observation-and-refs}

| 명령 | 용도 |
| --- | --- |
| `snapshot --interactive` | 조작할 수 있는 요소와 각 요소의 ref |
| `snapshot --compact` | 이름 없는 빈 래퍼를 제거한 동일한 트리 |
| `snapshot --urls` | 각 링크의 링크 주소 |
| `find "Add to cart"` | 새 스냅샷에서 찾은 한 줄 |
| `diff`, `snapshot --diff` | 이전 스냅샷 이후 변경된 내용 |
| `screenshot` | 레이아웃. 스냅샷으로 답을 얻을 수 있다면 생략하세요 |
| `pdf` | 현재 페이지의 PDF(`pdf report.pdf`). BiDi 세션은 헤드 모드와 헤드리스 모드 모두에서 출력합니다 |
| `source` | 페이지 HTML 또는 네이티브 XML |

ref는 최신 스냅샷에서 가져옵니다. 페이지 이동 후에는 다시 스냅샷을 찍으세요. 오래된 ref는 `REF_STALE`로 실패합니다. 알 수 없는 ref는 `REF_NOT_FOUND`로 실패합니다.

## `exec` {#exec}

`exec`는 WebdriverIO 코드를 실행합니다. 명령에는 항상 `await`를 사용하세요. `$`는 하나의 요소를 반환하며, 요소가 없으면 예외를 발생시킵니다. 동기 모드와 `browser.element`는 없습니다.

```sh
npx wdio session exec -e "await browser.getTitle()"
npx wdio session <<'JS'
await $('aria/Cart (1)').waitForDisplayed()
JS
```

어설션은 `expect-webdriverio`를 사용하여 `exec`에 작성하세요. 화면이 어떻게 보이는지가 관심사라면 `visual check <tag>`(`@wdio/visual-service` 필요)를 사용하세요.

## 내보내기 {#export}

`export`는 기록된 단계로부터 스펙을 작성합니다. ref는 안정적인 셀렉터로 대체됩니다.

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
npx wdio session close
```

`open firefox`, `open edge`, `open safari`도 동일한 URL을 받습니다. 기타 타깃, 스냅샷, `exec`, 내보내기, 일시 정지된 테스트 실행은 이 섹션의 별도 페이지에서 다룹니다.

## 이 섹션 {#this-section}

| 페이지 | 용도 |
| --- | --- |
| [타깃](/docs/session/targets) | 브라우저, Android, iOS, 데스크톱, Electron, Tauri, Dioxus 및 클라우드 기기. Chrome, Android, Electron에서의 데모 앱 포함 |
| [스냅샷과 ref](/docs/session/snapshots) | 화면에 무엇이 있는지, 그리고 클릭할 ref |
| [코드 실행](/docs/session/exec) | `exec`, 어설션 및 시각적 검사 |
| [테스트 내보내기](/docs/session/export) | 스펙, 페이지 객체 및 `.wdio/helpers` |
| [테스트 디버그](/docs/session/debug) | `wdio run --debug=agent` 및 `wdio repl --session` |
| [명령](/docs/session-commands) | 모든 액션과 플래그 |

## 문제 해결 {#troubleshooting}

| 메시지 | 조치 방법 |
| --- | --- |
| `SESSION_EXISTS` | 해당 이름의 세션이 이미 실행 중입니다. `-s`로 다른 이름을 사용하거나 `open --replace`를 사용하세요. |
| `REF_STALE` / `REF_NOT_FOUND` | `snapshot`을 다시 실행하고 그 출력의 ref를 사용하세요. |
| `NOT_EDITABLE` | `fill` 대상이 편집 가능한 필드가 아니며, 내부에(또는 `aria-controls`/`aria-owns`/label 뒤에) 단일 편집 가능 필드도 없습니다. `snapshot --scope <target>`을 실행하고 필드의 ref에 입력하세요. |
| `MISSING_DEPENDENCY` | 오류에 명시된 패키지를 설치하거나 `wdio session doctor <target>`을 실행하세요. |
| `MISSING_APPIUM_DRIVER` | 오류에 표시된 `npx appium driver install …` 줄을 실행하세요. |
| `MISSING_CREDENTIALS` | 명시된 변수를 export하세요. doctor는 해당 값을 절대 출력하지 않습니다. |
| `Session closed from wdio session` | 디버그 세션이 닫혔습니다. 테스트를 계속해야 한다면 close 대신 resume을 사용하세요. |

종료 코드: 0 성공, 1 액션 실패, 2 사용법 오류, 3 의존성 또는 자격 증명 누락, 4 해당 이름의 세션 없음.

## 다음 단계 {#next-steps}

- [타깃](/docs/session/targets) — 브라우저, Android 또는 iOS 앱, Electron 창 열기
- [코딩 에이전트를 위한 WebdriverIO](/docs/ai-agents) — 스킬, 문서 및 프로젝트 규칙
- [wdio session 명령](/docs/session-commands) — 모든 액션과 플래그
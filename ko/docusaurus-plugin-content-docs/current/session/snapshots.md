---
id: snapshots
title: 스냅샷과 ref
description: wdio session snapshot으로 페이지를 읽은 다음, 출력된 ref를 사용해 동작을 수행합니다.
---

클릭하기 전에 스냅샷을 찍으세요. 스냅샷은 동작을 수행할 수 있는 요소의 목록입니다. 각 인터랙티브 줄은 `[ref=e3]`과 같은 ref로 끝납니다.

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session snapshot --interactive
```

한 줄은 `button "Add to cart" [ref=e3]`과 같은 형태입니다. 다음 명령은 그 ref를 사용합니다:

```sh
npx wdio session click e3
```

ref는 가장 최근 스냅샷에서 가져옵니다. 페이지를 이동한 후에는 스냅샷을 다시 찍으세요. 오래된 ref는 `REF_STALE`로 실패합니다. 알 수 없는 ref는 `REF_NOT_FOUND`로 실패합니다.

:::caution 실험적 기능

스냅샷의 텍스트 레이아웃과 `--json`이 출력하는 형태는 실험적입니다. 예를 들어 [DevTools trace](/docs/devtools/wdio/trace-mode)와 하나의 스냅샷 엔진을 공유하기 위해 마이너 릴리스에서 변경될 수 있습니다. ref 문법(`e3`, `@e3`), ref를 받는 동작, 그리고 이들이 기록하는 코드는 안정적으로 유지됩니다. 스냅샷에서는 ref만 가져오고 나머지 줄 내용은 파싱하지 마세요.

:::

## 무엇을 실행할까 {#what-to-run}

| 명령 | 용도 |
| --- | --- |
| `snapshot --interactive` | 동작을 수행할 수 있는 요소들과 각각의 ref |
| `find "Add to cart"` | 각 일치 항목과 그 주변 노드(예: 목록 항목 전체)를 보여주므로, 일치 항목 옆의 값도 함께 확인할 수 있습니다. `-A`, `-B`, `-C`는 grep처럼 일반 줄 컨텍스트를 출력합니다 |
| `diff`, `snapshot --diff` | 이전 스냅샷 이후 변경된 내용. `snapshot --diff`에서 1보다 큰 `--offset`과 웹 `--viewport`는 사용 오류이며, `--max-chars`보다 긴 diff는 줄 단위로 잘리고 스냅샷 파일 이름을 표시합니다 |
| `screenshot` | 레이아웃. 스냅샷으로 답을 얻을 수 있다면 건너뛰세요 |
| `source` | 페이지 HTML 또는 네이티브 XML |

`--interactive` 없이 `snapshot`을 실행하면 트리의 더 많은 부분이 포함됩니다. 클릭하거나 입력하려는 경우에는 `--interactive`를 사용하는 것이 좋습니다.

## 동작이 변경한 내용 {#what-an-action-changed}

웹 세션에서 `open`은 연 페이지의 인터랙티브 스냅샷을 출력하며, 페이지를 변경할 수 있는 모든 동작(`click`, `fill`, `type`, `press`, `select`, `check`, `navigate`, `frame`, …)은 변경된 내용을 보고합니다:

```text
Clicked e6 (button "Start subscription")
Changes:
+ - status "Subscription started. Confirmation code: 4F2A9C"
```

동작으로 인해 탭이 열리면 보고서에 그 사실이 표시되며(`Opened a new tab [1]: https://…`), `tabs switch`를 실행하기 전까지 세션은 현재 탭에 머뭅니다. 페이지가 사이트가 아니라 봇 검사(Cloudflare, DataDome, Akamai, …)인 경우에도 페이지당 한 번 보고서에 표시됩니다. 세션은 이를 통과하려고 시도하지 않으며, 헤드리스 브라우저에서는 `--headed`로 다시 열 것을 제안합니다.

같은 페이지에서는 위의 status처럼 인터랙티브하지 않은 텍스트를 포함하여, 새로 생기거나 변경된 줄을 ref와 함께 받습니다. 페이지 이동 후에는 새 페이지의 인터랙티브 요소를 받거나, 큰 페이지의 경우 `find`를 안내하는 한 줄 요약을 받습니다. 따라서 동작 후에 별도로 `snapshot`을 실행할 필요는 거의 없습니다. 보고서를 끄려면 `WDIO_SESSION_CHANGES=0`을 설정하고, `open` 후의 스냅샷을 건너뛰려면 `open --no-snapshot`을 전달하세요.

## 프레임 {#frames}

WebDriver BiDi 세션에서 스냅샷은 교차 출처(cross-origin) iframe을 포함하여 페이지 iframe의 콘텐츠를 해당 iframe 아래에 보여줍니다:

```text
- iframe "Payment" [ref=e4]
  - textbox "Card number" [ref=e5]
  - button "Pay" [ref=e6]
```

이러한 ref에 대한 동작은 프레임에 들어가서 동작을 수행하고 페이지로 돌아오며, 출력되는 코드도 동일하게 동작합니다. 최대 5개의 iframe이 표시되며, 각각 300개 요소에서 잘립니다. `frame e4`와 `snapshot`은 잘린 프레임의 전체 내용을 보여줍니다. 트래킹 픽셀처럼 100제곱픽셀보다 작은 iframe은 제외됩니다.

## Shadow DOM과 role이 없는 클릭 가능한 요소 {#shadow-dom-and-clickable-elements-without-a-role}

WebDriver BiDi에서는 스냅샷이 닫힌 shadow root도 포함하며, 클릭 리스너만 있는 요소(`addEventListener`로 연결된 아이콘)도 ref를 받습니다. 이러한 요소는 접근 가능한 이름이 없으므로, 스냅샷이 대신 이를 설명합니다:

```text
- generic [ref=e8] (icon 3 of 3 in "Invoice #1002 · Contoso Ltd · $860.00")
```

Android, iOS, macOS, Windows에서는 스냅샷이 Appium 페이지 소스에서 생성됩니다. accessibility id를 공유하는 두 컨트롤은 나머지 셀렉터가 다르면 별도의 ref로 유지됩니다. `snapshot --scope e3`은 트리를 해당 ref로 제한합니다.

## 반복되는 컨트롤 {#repeated-controls}

상품 테이블의 모든 행에 있는 "Add to cart" 버튼처럼 여러 컨트롤이 같은 role과 이름을 공유하는 경우, ref 줄은 `∈ "<text>"`로 끝납니다. 이는 해당 컨트롤을 포함하면서 같은 이름의 다른 컨트롤은 포함하지 않는 행, 카드 또는 목록 항목의 텍스트입니다:

```text
- button "Add to cart" [ref=e9] ∈ "Desk lamp · Brass · In stock · $49.00"
```

텍스트는 80자에서 잘립니다. 해당 항목이 페이지 랜드마크인 컨트롤(헤더와 푸터 모두에 있는 "Sign in" 링크)에는 표시되지 않습니다. 보이는 폼 컨트롤의 레이블은 나열되지 않습니다. 컨트롤 자체가 이름을 가지고 있기 때문입니다.

## 네이티브 탭 {#native-taps}

웹 세션은 `click`을 사용합니다. 모바일 및 네이티브 데스크톱 세션은 같은 ref에 `tap`을 사용합니다:

```sh
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

## 문제 해결 {#troubleshooting}

| 메시지 | 해결 방법 |
| --- | --- |
| `REF_STALE` | 마지막 스냅샷의 요소가 사라졌습니다. `snapshot`을 실행하고 새 ref를 사용하세요. |
| `REF_NOT_FOUND` | 해당 id는 이 세션에 존재한 적이 없습니다. 명령의 ref가 최신 스냅샷과 일치하지 않습니다. |
| `NO_MATCH` | `find`가 해당 텍스트를 찾지 못했습니다. 스냅샷을 찍고 실제로 존재하는 이름을 확인하세요. |
| `NOT_EDITABLE` | `fill` 대상이 편집 가능한 필드가 아니며, 내부에(또는 `aria-controls`/`aria-owns`/label 뒤에) 단일 편집 가능 필드도 없습니다. `snapshot --scope <target>`을 실행하고 필드 ref에 입력하세요. |

## 다음 단계 {#next-steps}

- [코드 실행](/docs/session/exec) — 단일 명령 이상의 단언(assertion)과 단계
- [명령](/docs/session-commands) — `snapshot`, `find`, `diff`, `screenshot`, `source` 플래그
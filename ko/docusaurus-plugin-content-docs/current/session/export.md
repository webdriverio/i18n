---
id: export
title: 세션을 테스트로 내보내기
description: wdio session에서 실행한 단계를 spec, 페이지 객체 및 사용자 정의 명령으로 변환합니다.
---

`export`는 기록된 단계로부터 spec을 작성합니다. ref는 안정적인 선택자로 대체됩니다. 웹 페이지의 경우, 다음 중 정확히 하나의 요소와 일치하는 첫 번째 항목이 사용됩니다: test id(`data-testid`, `data-test`, `data-qa`), `role/button[name="Add to cart"]`와 같은 [role 선택자](/docs/selectors#role-selector), 접근 가능한 이름(`aria/Add to cart`), id, 버튼이나 링크의 텍스트, 폼 필드 이름, 그리고 마지막으로 CSS 경로입니다.

스냅샷이 계산한 이름이 드라이버가 계산하는 이름과 다를 수 있는 경우, 예를 들어 아이콘 옆에 있는 이름, 줄바꿈 없는 공백(non-breaking space)이 포함된 이름, 또는 여러 블록 요소에 걸쳐 있는 이름인 경우에는 role 선택자나 접근 가능한 이름을 건너뜁니다. 이는 WebDriver BiDi와 classic 세션 모두에서 발생하며, 대신 텍스트나 CSS 경로가 사용됩니다. 섀도 루트 내부에 있는 이름 없는 여러 버튼 중 하나처럼 요소에 선택자가 전혀 없는 경우에도 액션은 여전히 ref에 대해 실행됩니다. 해당 단계는 주석과 함께 `ref('e12')`로 기록됩니다. 이 단계는 세션에서 재실행되지만, 해당 단계를 제거하거나 선택자로 다시 작성하기 전까지 `export`는 `Step N still contains ref()`와 함께 중단됩니다.

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

`history`는 내보내기 전에 단계를 출력합니다. `history clear`는 단계를 삭제합니다.

## 페이지 객체 {#page-objects}

`--page-objects`는 spec 옆에 페이지 객체를 작성합니다. 선택자는 실행된 경로별로 그룹화됩니다. 기록된 단계에 있는 리터럴 `$('…')`는 getter가 됩니다. `$$`, 우연히 `$('…')`를 포함하는 문자열, 그리고 동적 `$(selector)`는 그대로 유지됩니다.

```sh
npx wdio session export --page-objects --out test/specs/cart.e2e.ts
```

이 명령은 출력 디렉터리에 이미 있는 페이지 객체를 덮어쓰지 않습니다. 먼저 `--out` 위치를 변경하거나 해당 파일을 제거하세요. spec 파일 자체는 다시 작성됩니다.

`exec` 단계 맨 위에 있는 `import`는 테스트 함수 외부인 spec의 맨 위로 끌어올려집니다.

## 헬퍼 {#helpers}

단계가 `exec`에 넣기에 너무 길 경우 `.wdio/helpers/` 아래에 파일을 추가하세요. 각 파일은 browser를 받아 `addCommand`로 명령을 등록하는 함수를 default export합니다. 상대 import는 해당 파일을 기준으로 유지됩니다. 패키지 이름만 사용한 import는 프로젝트에서 확인됩니다.

```js title=".wdio/helpers/login.js"
import { mark } from './util.js'

export default function login (browser) {
    browser.addCommand('fillLogin', async (email) => {
        await browser.$('#email').setValue(email + mark)
    })
}
```

헬퍼는 세션이 열릴 때 로드되며, `npx wdio session helpers --reload`로 다시 로드할 수 있습니다. `.wdio/helpers`가 아직 존재하지 않으면 세션이 해당 디렉터리를 감시합니다. 헬퍼는 내보낸 테스트에서 사용자 정의 명령이 됩니다.

## 다음 단계 {#next-steps}

- [코드 실행](/docs/session/exec) — `export`가 기록하는 단계
- [명령](/docs/session-commands) — `export`, `history` 및 `helpers` 플래그
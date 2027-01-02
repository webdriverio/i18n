---
id: exec
title: 세션에서 코드 실행하기
description: exec를 사용해 실행 중인 wdio 세션에서 WebdriverIO 코드와 어설션을 실행합니다.
---

`exec`는 열려 있는 세션에서 WebdriverIO 코드를 실행합니다. 단계가 단일 `click`이나 `fill`보다 복잡할 때, 그리고 모든 어설션에 사용하세요.

```sh
npx wdio session exec -e "await browser.getTitle()"
npx wdio session <<'JS'
await $('aria/Cart (1)').waitForDisplayed()
JS
```

명령에는 항상 `await`를 사용하세요. `$`는 하나의 요소를 반환하며, 요소가 없으면 예외를 발생시킵니다. `$$`는 목록을 반환합니다. 동기 모드와 `browser.element`는 없습니다.

선언한 이름은 다음 `exec`에서도 계속 사용할 수 있습니다. 최상위 `import`는 프로젝트 디렉터리에서 로드됩니다.

## 인수 {#arguments}

`--args`는 코드에서 `args`로 읽을 수 있는 JSON 배열을 전달합니다. 기록되고 내보낸 코드에는 값이 직접 작성되어 있으므로, 각 단계는 인수 없이 실행됩니다:

```sh
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'
```

인수가 전달되는 동안 `args`를 선언하거나 할당하는 코드는 거부됩니다. `args`의 각 사용은 새로운 값으로 인라인되므로, 동일성 비교나 `args.push(1)`과 같은 메서드를 통한 변경은 기록되고 내보낸 코드에서 유지되지 않습니다.

## 어설션 {#assertions}

어설션은 `expect-webdriverio`와 함께 `exec`에 작성하세요. 프로젝트에 설치해야 합니다. 설치되어 있지 않으면 `expect(...)`는 설치 안내와 함께 실패합니다.

```sh
npx wdio session exec -e "await expect($('h1')).toHaveText('Cart')"
```

화면이 어떻게 보이는지 확인하려면 `visual check <tag>`를 사용하세요. 이 명령에는 `@wdio/visual-service`가 필요합니다:

```sh
npx wdio session visual check cart
```

`visual accept cart`는 해당 태그의 최신 실제 이미지를 기준 이미지 위에 복사합니다. 태그 접두사를 공유하는 이전 이미지는 복사하지 않습니다.

## 대신 단축 명령을 사용해야 하는 경우 {#when-to-use-a-shortcut-instead}

단일 상호작용에는 `click`, `fill`, `type`, `press`, `tap`이 `exec`보다 간단하며, 실행한 WebdriverIO 코드 줄을 출력합니다. 최신 [스냅샷](/docs/session/snapshots)의 ref와 함께 이 명령들을 우선적으로 사용하세요. 대기, 어설션, 그리고 둘 이상의 명령이 필요한 작업에는 `exec`를 사용하세요.

## 다음 단계 {#next-steps}

- [테스트 내보내기](/docs/session/export) — `exec`를 포함한 단계 저장하기
- [명령](/docs/session-commands) — `exec` 및 `visual` 플래그
---
id: session-commands
title: wdio session 명령어
description: open부터 doctor, skill까지 모든 wdio session 액션과 플래그를 설명합니다.
slug: /session-commands
---

<!-- packages/wdio-session/src/actions/specs.ts에서 `pnpm run docs:session-commands`로 생성되었습니다. 직접 편집하지 마세요. -->

모든 `wdio session` 액션을 설명합니다. 전역 플래그는 모든 액션에 적용됩니다. 같은 내용을 `npx wdio session <action> --help`로도 출력할 수 있습니다. [WebdriverIO Session](/docs/session) 섹션의 나머지 문서에서는 [타깃](/docs/session/targets), [스냅샷](/docs/session/snapshots), [`exec`](/docs/session/exec), [내보내기](/docs/session/export), [디버깅](/docs/session/debug)을 다룹니다.

```sh
npx wdio session <action> [arguments] [flags]
```

## 전역 플래그 {#global-flags}

| 플래그 | 설명 |
| --- | --- |
| `-s, --session` | 세션 이름 (환경 변수 WDIO_SESSION, 기본값 "default") |
| `--json` | JSON 객체 하나를 출력 (환경 변수 WDIO_SESSION_JSON=1) |
| `--timeout` | 요청 타임아웃(ms) (wait을 제외하고 최대 60000) |
| `-q, --quiet` | 성공 시 요청한 데이터 외에는 아무것도 출력하지 않음 |
| `--color` | 색상을 끄려면 --no-color 사용 |

종료 코드: 0 성공, 1 액션 또는 작성한 코드 실패, 2 사용법 오류, 3 의존성 또는 자격 증명 누락, 4 해당 이름의 세션 없음.

## `open` {#open}

세션을 시작합니다: browser, android, ios, macos, windows, electron, tauri, dioxus 또는 wdio 설정 파일.

`close`할 때까지, 또는 --idle-timeout(기본값 30m) 동안 유휴 상태가 될 때까지 세션을 유지하는 백그라운드 데몬을 시작합니다. 브라우저는 --headed를 전달하지 않으면 헤드리스로 실행됩니다. 세션 이름, 타깃, 스냅샷·스크린샷·내보내기 파일이 저장되는 아티팩트 디렉터리를 출력하며, URL로 연 브라우저의 경우 해당 페이지의 인터랙티브 스냅샷도 출력합니다.

이름당 하나의 세션만 가능합니다. 이미 실행 중인 이름으로 열면 실패합니다. 그 세션을 사용하거나, 닫거나, --replace를 전달하세요. 두 세션을 동시에 사용해야 할 때만 `-s <name>`을 전달하세요.

```sh
npx wdio session open <target> [url]
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `target` | 예 | chrome \| firefox \| edge \| safari \| android \| ios \| macos \| windows \| electron [app\|dir] \| tauri `<app>` \| dioxus `<app>` \| `<wdio.conf>` |
| `url` | 아니요 | 열 URL(브라우저), 앱 경로 또는 프로젝트 디렉터리(데스크톱 앱), 또는 capability(설정 파일) |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--replace` | 같은 이름으로 실행 중인 세션을 먼저 닫음 |
| `--launch-timeout <n>` | 세션이 준비될 때까지 기다릴 시간(밀리초) |
| `--idle-timeout <value>` | 요청이 없는 상태로 이 시간이 지나면 종료 (예: 30m, 0이면 비활성화) |
| `--capabilities <value>` | JSON 또는 JSON 파일 경로로 지정하는 추가 capabilities |
| `--hostname <value>` | 원격 WebDriver 호스트 |
| `--port <n>` | 원격 WebDriver 포트 |
| `--path <value>` | 원격 WebDriver 경로 |
| `--protocol <value>` | 원격 WebDriver 프로토콜 |
| `--log-level <value>` | daemon.log에 기록되는 WebdriverIO 로그 레벨 |
| `--bidi` | WebDriver BiDi 요청 (비활성화하려면 --no-bidi 사용) |
| `--headed` | 브라우저 창 표시 |
| `--headless` | 창 없이 실행 (브라우저의 기본값, --headed보다 우선) |
| `--snapshot` | 열린 페이지의 인터랙티브 스냅샷 출력 (건너뛰려면 --no-snapshot 사용) |
| `--selector-provider <value>` | 스냅샷 셀렉터 프로바이더를 내보내는 모듈 (반복 가능) |
| `--viewport <value>` | 초기 뷰포트, 예: 1280x720 |
| `--browser-version <value>` | 브라우저 버전 |
| `--binary <value>` | 브라우저 바이너리 |
| `--arg <value>` | 추가 브라우저 인수. `-`로 시작하는 값은 `=`가 필요함, 예: `--arg=--disable-gpu` (반복 가능) |
| `--profile <value>` | 영구 프로필 디렉터리 |
| `--attach <value>` | 실행 중인 Chrome/Edge에 연결 (디버깅 포트 또는 URL) |
| `--app <value>` | 앱 파일 또는 클라우드 앱 URL |
| `--package <value>` | Android 앱 패키지 |
| `--activity <value>` | Android 앱 액티비티 |
| `--bundle-id <value>` | iOS/macOS 번들 ID |
| `--browser <value>` | 모바일 웹 브라우저 (chrome, safari) |
| `--device <value>` | 디바이스 이름 |
| `--platform-version <value>` | 플랫폼 버전 |
| `--udid <value>` | 디바이스 UDID |
| `--reset` | 앱 상태를 유지하려면 --no-reset 사용 (appium:noReset) |
| `--full-reset` | appium:fullReset |
| `--orientation <portrait\|landscape>` | 초기 화면 방향 |
| `--appium-url <value>` | 실행 중인 Appium 서버 사용 |
| `--app-arg <value>` | 데스크톱 앱에 전달할 인수. `-`로 시작하는 값은 `=`가 필요함, 예: `--app-arg=--no-sandbox` (반복 가능) |
| `--chromedriver <value>` | Electron: Chromedriver 바이너리 |
| `--electron-version <value>` | Electron: 버전 감지 재정의 |
| `--root-dir <value>` | Electron: @wdio/electron-service가 package.json과 Forge 또는 electron-builder 설정을 읽는 프로젝트 루트 (기본값: 작업 디렉터리) |
| `--provider <browserstack\|saucelabs\|testingbot\|testmu>` | 클라우드 프로바이더 |
| `--os <value>` | 클라우드: 데스크톱 OS |
| `--os-version <value>` | 클라우드: 데스크톱 OS 버전 |
| `--region <value>` | 클라우드: Sauce Labs 리전 |
| `--tunnel <value>` | 클라우드: 프로바이더 터널 시작 (또는 "external") |
| `--tunnel-name <value>` | 클라우드: 터널 식별자 |
| `--project <value>` | 클라우드: 프로젝트 레이블 |
| `--build <value>` | 클라우드: 빌드 레이블 |
| `--name <value>` | 클라우드: 세션 이름 레이블 |

**예시**

```sh
# 로컬 앱에서 헤드리스 Chrome 열기
npx wdio session open chrome http://localhost:3000

# 창이 보이는 Firefox 열기
npx wdio session open firefox http://localhost:3000 --headed

# Appium을 통해 Android 앱 열기
npx wdio session open android --app ./app.apk

# 설치된 iOS 앱 열기
npx wdio session open ios --bundle-id com.example.shop

# Electron 앱 열기
npx wdio session open electron ./main.js

# 이 프로젝트에서 빌드한 Forge 또는 electron-builder 앱 열기
npx wdio session open electron .

# 설정 파일의 첫 번째 capability 열기
npx wdio session open ./wdio.conf.ts 0

# 클라우드 그리드에서 Chrome 열기
npx wdio session open chrome https://example.com --provider browserstack
```

참고: [`snapshot`](#snapshot), [`close`](#close), [`doctor`](#doctor).

## `close` {#close}

세션을 종료하고 데몬을 중지합니다.

`wdio run --debug=agent`로 열린 세션에서는 일시 정지된 테스트를 실패시킵니다. 테스트를 계속 진행하려면 `resume`을 사용하세요.

```sh
npx wdio session close
```

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--all` | 모든 세션 닫기 |
| `--clean` | 아티팩트 디렉터리도 삭제 |

**예시**

```sh
# 기본 세션 닫기
npx wdio session close

# 모든 세션을 닫고 아티팩트 삭제
npx wdio session close --all --clean
```

참고: [`open`](#open), [`list`](#list).

## `list` {#list}

실행 중인 세션을 나열합니다.

세션마다 이름, 타깃, URL, 경과 시간을 한 줄로 출력합니다. 비정상 종료된 세션이 남긴 상태를 제거합니다.

```sh
npx wdio session list
```

**예시**

```sh
# 실행 중인 모든 세션 표시
npx wdio session list
```

참고: [`info`](#info), [`status`](#status).

## `info` {#info}

세션 세부 정보를 표시합니다.

타깃, 브라우저와 버전, BiDi 지원 여부, 아티팩트 디렉터리, 그리고 현재 URL, 제목, 창 크기와 프레임(웹) 또는 컨텍스트와 액티비티(모바일)를 출력합니다.

```sh
npx wdio session info
```

**예시**

```sh
# 세션의 현재 위치와 실행 대상 표시
npx wdio session info
```

참고: [`list`](#list), [`get`](#get).

## `restart` {#restart}

같은 타깃과 플래그로 닫았다가 다시 엽니다.

기록된 히스토리를 유지하므로 `export`는 재시작 이전 단계도 포함합니다.

```sh
npx wdio session restart
```

**예시**

```sh
# 새 브라우저로 다시 시작
npx wdio session restart
```

참고: [`open`](#open), [`close`](#close).

## `status` {#status}

세션이 실행 중이면 0, 아니면 4로 종료합니다.

```sh
npx wdio session status
```

**예시**

```sh
# 실행 중인 세션이 없을 때만 세션 열기
npx wdio session status || npx wdio session open chrome http://localhost:3000
```

참고: [`list`](#list), [`open`](#open).

## `exec` {#exec}

stdin, -e 또는 파일에서 WebdriverIO 코드를 실행합니다.

`browser`, `$`, `$$`, `expect`, `ref('e3')`를 스코프에 둔 async 함수로 실행됩니다. 최상위 변수는 호출 사이에 유지됩니다. 액션 없이 `wdio session`을 실행하고 stdin으로 코드를 파이프하면 `exec`가 실행됩니다.

명령어에는 항상 `await`을 사용하세요. `$`는 정확히 하나의 요소를 반환하며, 둘 이상이 일치하면 StrictSelectorError를 던집니다. 단일 액션(click, fill, …)으로 충분하다면 그것을 우선 사용하고, 반복문, 조건문, 어설션에는 `exec`를 사용하세요.

args를 사용하면 `args`는 JSON 값의 배열이 되며, 기록된 코드에는 값이 인라인으로 들어갑니다.

```sh
npx wdio session exec [file]
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `file` | 아니요 | 스크립트 파일 (.js, .ts, .mjs) |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `-e, --eval <value>` | 실행할 코드 |
| `--history` | 코드를 히스토리에 기록 (건너뛰려면 --no-history 사용) |
| `--args <value>` | 코드에서 args로 읽는 JSON 배열, 예: --args '["a@b.c", 3]' |

**예시**

```sh
# 한 줄짜리 코드 실행
npx wdio session exec -e "await browser.getTitle()"

# 페이지에 대해 어설션 (작은따옴표로 셸이 $를 해석하지 않도록 함)
npx wdio session exec -e 'await expect($("h1")).toHaveText("Cart")'

# 여러 단계를 stdin으로 파이프
npx wdio session <<'JS'
await $('aria/Sign in').click()
await expect(browser).toHaveUrl(expect.stringContaining('/dashboard'))
JS

# args로 값 전달
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'

# 스크립트 파일 실행
npx wdio session exec ./scripts/login.ts
```

참고: [`helpers`](#helpers), [`history`](#history), [`export`](#export).

## `helpers` {#helpers}

.wdio/helpers의 프로젝트 헬퍼를 나열합니다.

.wdio/helpers 아래의 각 파일은 browser를 받아 addCommand로 커스텀 명령어를 등록하는 함수를 default export합니다. 헬퍼는 세션이 열릴 때 로드되며, 내보낸 테스트에서는 커스텀 명령어가 됩니다.

```sh
npx wdio session helpers
```

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--reload` | 헬퍼를 다시 import |

**예시**

```sh
# 헬퍼와 헬퍼가 추가하는 명령어 나열
npx wdio session helpers

# 헬퍼의 수정 사항 반영
npx wdio session helpers --reload
```

참고: [`exec`](#exec), [`export`](#export).

## `snapshot` {#snapshot}

ref가 포함된 접근성 스냅샷. 적용 대상: 웹, 네이티브 모바일, 네이티브 데스크톱.

접근성 트리를 한 줄에 노드 하나씩 출력합니다. 예: `button "Add to cart" [ref=e3]`. ref를 click, fill, get 및 기타 액션에 전달하세요. ref는 요소가 존재하는 동안 유효하며, 제거된 요소에 대한 액션은 REF_STALE로 실패합니다.

모든 스냅샷은 아티팩트 디렉터리에 저장됩니다. --max-chars보다 긴 출력은 여러 부분으로 나뉘어 출력됩니다. 첫 번째 부분이 출력되고, 다음 부분은 `--offset <line>`으로 볼 수 있습니다. `find`는 전체를 검색합니다.

텍스트 레이아웃과 --json 형식은 실험적이며 마이너 릴리스에서 변경될 수 있습니다. ref 문법과 ref를 받는 액션은 안정적으로 유지됩니다.

`--diff`는 전체 트리 대신 이전 스냅샷(`diff`가 사용하는 기준선)과의 unified diff를 출력합니다. 해당 스냅샷과 같은 --scope, -i, --all, --urls가 필요하며, 그렇지 않으면 전체 트리가 출력됩니다. 1보다 큰 --offset과 웹의 --viewport는 사용법 오류입니다. --max-chars보다 긴 diff는 줄 단위로 잘리며 스냅샷 파일 이름이 표시됩니다. 이전 스냅샷이 없으면 전체 트리가 출력됩니다. 파일에는 여전히 전체 스냅샷이 저장됩니다.

```sh
npx wdio session snapshot
```

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--depth <n>` | 최대 깊이 |
| `--scope <value>` | 이 ref 또는 셀렉터 아래만 스냅샷 |
| `-i, --interactive` | 인터랙티브 요소만 |
| `--all` | 숨겨진 요소 포함 |
| `--boxes` | 바운딩 박스 추가 |
| `--viewport` | 뷰포트에 보이는 것만 (웹: diff 기준선을 갱신하지 않음) |
| `--selectors` | 각 ref 줄 끝에 가장 적합한 셀렉터 표시 |
| `--diff` | 이전 스냅샷 이후 변경된 부분만 unified diff로 출력 |
| `--compact` | 내용이 없는 이름 없는 노드 제외 |
| `-u, --urls` | 링크 href 포함 |
| `--file-only` | 파일만 작성 |
| `--max-chars <n>` | 한 번에 출력할 최대 문자 수 (기본값 8000) |
| `--offset <n>` | 긴 스냅샷의 다음 부분을 보기 위해 이 줄부터 출력 |

**예시**

```sh
# 인터랙티브 요소만, 일반적인 첫 확인
npx wdio session snapshot -i

# 링크 대상이 포함된 전체 페이지
npx wdio session snapshot --compact --urls

# 페이지의 일부만
npx wdio session snapshot --scope "#checkout" --depth 4

# 현재 화면에 보이는 것
npx wdio session snapshot --viewport -i

# 테스트에 넣을 셀렉터가 포함된 각 ref
npx wdio session snapshot --selectors -i

# 액션을 수행한 뒤 다시 확인
npx wdio session click e3 && npx wdio session snapshot -i

# 액션을 수행한 뒤 변경된 부분만 확인
npx wdio session click e3 && npx wdio session snapshot -i --diff
```

참고: [`find`](#find), [`diff`](#diff), [`screenshot`](#screenshot).

## `read` {#read}

페이지 텍스트를 Markdown으로 읽습니다. 적용 대상: 웹.

제목, 단락, 목록 항목, 표 행, URL이 포함된 링크를 읽습니다. 페이지가 메인 콘텐츠(main, article)를 표시하면 그 부분에서, 그렇지 않으면 전체 페이지에서 읽으며, 내비게이션, 푸터, 숨겨진 텍스트는 제외됩니다. --max-chars(기본값 6000)에서 잘리며, 잘린 위치에 다음 부분을 읽을 --offset이 표시됩니다. --scope를 사용하면 해당 섹션이 보이도록 스크롤됩니다. "페이지에 무슨 내용이 있는가"에 답할 때 사용하고, 액션에 사용할 ref가 필요하면 snapshot이나 find를 사용하세요.

```sh
npx wdio session read
```

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--scope <value>` | 이 ref 또는 셀렉터 아래만 읽기 |
| `--max-chars <n>` | 출력할 최대 문자 수 (기본값 6000) |
| `--offset <n>` | 긴 페이지의 다음 부분을 위해 텍스트의 이 문자 위치부터 시작 |

**예시**

```sh
# 메인 콘텐츠 읽기
npx wdio session read

# 한 섹션 읽기
npx wdio session read --scope e12
```

참고: [`find`](#find), [`snapshot`](#snapshot), [`get`](#get).

## `find` {#find}

새 스냅샷에서 텍스트를 검색합니다. 적용 대상: 웹, 네이티브 모바일, 네이티브 데스크톱.

새 스냅샷을 찍고 각 일치 항목을 주변 노드(예: 전체 목록 항목이므로 일치 항목 옆의 값도 포함됨)와 함께 줄 번호, ref와 함께 출력하며, 첫 번째 일치 항목이 보이도록 스크롤합니다. 일치 판정은 대소문자를 무시하고, 그다음 공백을 무시하며("SO2"는 "SO 2"를 찾음), 그다음 모든 단어와 유사한 단어를 찾습니다. 페이지의 숨겨진 부분(닫힌 메뉴, 탭, "더 보기")에만 있는 텍스트는 그렇다고 표시됩니다. 큰 페이지의 전체 스냅샷을 읽는 것보다 비용이 적게 듭니다. -A/-B/-C는 grep처럼 일반 줄 컨텍스트를 출력합니다.

```sh
npx wdio session find <text>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `text` | 예 | 검색할 텍스트 |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--regex` | 텍스트를 정규 표현식으로 처리 |
| `--scope <value>` | 이 ref 또는 셀렉터 아래만 검색 |
| `-C, --context <n>` | 주변 노드 대신 앞뒤 컨텍스트 줄 수 |
| `-A, --after-context <n>` | 각 일치 항목 뒤의 컨텍스트 줄 수 |
| `-B, --before-context <n>` | 각 일치 항목 앞의 컨텍스트 줄 수 |
| `--offset <n>` | 출력이 잘렸을 때 다음 항목을 보기 위해 건너뛸 일치 항목 수 |

**예시**

```sh
# 버튼의 ref 찾기
npx wdio session find "Add to cart"

# 모든 링크 나열
npx wdio session find "^\s*link" --regex --context 0
```

참고: [`snapshot`](#snapshot), [`wait`](#wait).

## `diff` {#diff}

새 스냅샷을 이전 스냅샷과 비교합니다. 적용 대상: 웹, 네이티브 모바일, 네이티브 데스크톱.

마지막 스냅샷 이후 변경된 부분을 unified diff로 출력하거나 "No changes"를 출력합니다. 첫 호출은 기준선을 저장합니다. 액션 후에 사용하면 페이지 전체를 다시 읽지 않고도 액션이 무엇을 했는지 확인할 수 있습니다. 웹에서는 `--viewport` 없이 찍은 마지막 스냅샷이 기준선입니다.

```sh
npx wdio session diff
```

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--baseline <value>` | 비교할 스냅샷 파일 |
| `--scope <value>` | `snapshot --scope`처럼 이 ref 또는 셀렉터 내부만 스냅샷 |
| `--interactive` | `snapshot -i`처럼 인터랙티브 요소만 |

**예시**

```sh
# 클릭으로 무엇이 바뀌었는지 확인
npx wdio session click e7 && npx wdio session diff

# 저장된 스냅샷과 비교
npx wdio session diff --baseline before.yml
```

참고: [`snapshot`](#snapshot), [`find`](#find).

## `screenshot` {#screenshot}

뷰포트, 요소 또는 전체 페이지의 PNG를 저장합니다. 적용 대상: 웹, 네이티브 모바일, 네이티브 데스크톱.

파일 경로와 이미지 크기를 출력합니다. 레이아웃이나 외관에 관한 질문일 때 스크린샷을 찍고, 텍스트와 상태는 `snapshot`과 `get`으로 읽으세요.

```sh
npx wdio session screenshot [target]
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `target` | 아니요 | 캡처할 요소의 ref 또는 셀렉터 |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--full` | 전체 페이지 (웹) |
| `--path <value>` | 출력 파일 |

**예시**

```sh
# 뷰포트 캡처
npx wdio session screenshot

# 요소 하나 캡처
npx wdio session screenshot e5 --path card.png

# 전체 페이지 캡처
npx wdio session screenshot --full
```

참고: [`visual`](#visual), [`pdf`](#pdf), [`snapshot`](#snapshot).

## `pdf` {#pdf}

현재 페이지를 PDF로 저장합니다. 적용 대상: 웹.

`browser.savePDF`를 호출합니다. BiDi 세션은 Chrome, Edge, Firefox에서 headed든 headless든 `browsingContext.print`로 인쇄합니다. Classic 세션은 `printPage`를 사용하며, 이전 버전의 Chrome은 headless에서만 이를 지원합니다.

```sh
npx wdio session pdf [file]
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `file` | 아니요 | 출력 파일 (.pdf로 끝나야 함) |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--path <value>` | 출력 파일 (.pdf로 끝나야 함) |

**예시**

```sh
# 현재 디렉터리에 report.pdf 작성
npx wdio session pdf report.pdf
```

참고: [`screenshot`](#screenshot).

## `source` {#source}

페이지 HTML 또는 앱 XML을 저장합니다. 적용 대상: 웹, 네이티브 모바일, 네이티브 데스크톱.

파일을 작성하고 경로와 크기를 출력합니다. 셀렉터에 필요한 속성처럼 스냅샷에 드러나지 않는 정보가 필요할 때 사용하세요.

```sh
npx wdio session source
```

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--path <value>` | 출력 파일 |

**예시**

```sh
# 현재 위치에 HTML 저장
npx wdio session source --path page.html
```

참고: [`snapshot`](#snapshot), [`get`](#get).

## `get` {#get}

text, html, value, 속성, 제목, URL, 개수 또는 박스를 읽습니다. 적용 대상: 웹.

값을 출력한 뒤 실행한 WebdriverIO 코드(`→ …`)를 출력합니다. 값만 출력하려면 -q를 전달하세요. 예를 들어 셸 변수에 담을 때 유용합니다. 어설션을 작성하기 전에 값을 먼저 읽어 보세요.

```sh
npx wdio session get <sub> [target] [name]
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `sub` | 예 | text \| html \| value \| attr \| title \| url \| count \| box |
| `target` | 아니요 | ref 또는 셀렉터 (title과 url에는 사용하지 않음) |
| `name` | 아니요 | 속성 이름 (attr 전용) |

**예시**

```sh
# ref의 텍스트
npx wdio session get text e1

# 현재 URL
npx wdio session get url

# 셸 변수용으로 값만 출력
url=$(npx wdio session get url -q)

# 링크의 href
npx wdio session get attr e3 href

# 일치하는 요소 개수
npx wdio session get count "aria/Remove"
```

참고: [`is`](#is), [`wait`](#wait), [`exec`](#exec).

## `is` {#is}

요소가 보이는지, 활성화되어 있는지, 체크되어 있는지 확인합니다. 적용 대상: 웹.

true 또는 false를 출력한 뒤 실행한 WebdriverIO 코드를 출력합니다. 값만 출력하려면 -q를 전달하세요. 종료 코드는 어느 경우든 0입니다.

```sh
npx wdio session is <sub> <target>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `sub` | 예 | visible \| enabled \| checked |
| `target` | 예 | ref 또는 셀렉터 |

**예시**

```sh
# true 또는 false 출력
npx wdio session is visible e1

# 레이블로 버튼 확인
npx wdio session is enabled "aria/Place order"
```

참고: [`get`](#get), [`wait`](#wait).

## `logs` {#logs}

마지막 호출 이후의 콘솔, 페이지 오류, 네트워크, 디바이스 로그를 출력합니다. 적용 대상: 웹, 네이티브 모바일.

호출할 때마다 읽기 커서가 이동하므로 다음 호출에서는 새 항목만 표시됩니다. 액션 후에 실행하면 해당 액션으로 발생한 오류를 확인할 수 있습니다.

```sh
npx wdio session logs
```

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--errors` | 오류만 |
| `--network` | 네트워크 항목만 |
| `--since <value>` | 이 기간보다 최근 항목만 (예: 30s) |
| `--peek` | 읽기 커서를 이동하지 않음 |
| `--source <browser\|driver\|logcat\|syslog\|main>` | 로그 소스 |

**예시**

```sh
# 클릭으로 발생한 오류
npx wdio session click e4 && npx wdio session logs --errors

# 최근 항목을 보고 다음 호출을 위해 유지
npx wdio session logs --since 30s --peek
```

참고: [`requests`](#requests).

## `navigate` {#navigate}

URL을 엽니다. 적용 대상: 웹.

`example.com`, 전체 URL, baseUrl 기준 상대 경로를 받습니다. 먼저 프레임에서 빠져나옵니다. 새 URL과 제목을 출력합니다.

```sh
npx wdio session navigate <url>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `url` | 예 | URL (상대 URL은 baseUrl 사용) |

**예시**

```sh
# 페이지로 이동해 확인
npx wdio session navigate /cart && npx wdio session snapshot -i

# 다른 사이트 열기
npx wdio session navigate example.com
```

참고: [`back`](#back), [`reload`](#reload), [`wait`](#wait).

## `back` {#back}

뒤로 이동합니다. 적용 대상: 웹.

```sh
npx wdio session back
```

**예시**

```sh
# 한 페이지 뒤로 이동
npx wdio session back
```

참고: [`forward`](#forward), [`navigate`](#navigate).

## `forward` {#forward}

앞으로 이동합니다. 적용 대상: 웹.

```sh
npx wdio session forward
```

**예시**

```sh
# 한 페이지 앞으로 이동
npx wdio session forward
```

참고: [`back`](#back), [`navigate`](#navigate).

## `reload` {#reload}

페이지를 새로 고칩니다. 적용 대상: 웹.

```sh
npx wdio session reload
```

**예시**

```sh
# 새로 고친 뒤 네트워크가 조용해질 때까지 대기
npx wdio session reload && npx wdio session wait --load networkidle
```

참고: [`navigate`](#navigate), [`wait`](#wait).

## `wait` {#wait}

요소, 텍스트, URL, 로드 상태, 조건 또는 몇 밀리초를 기다립니다. 적용 대상: 웹.

ref 또는 셀렉터, --text, --url, --load, --fn, 밀리초 중 정확히 하나를 전달하세요. --limit이 지나면 종료 코드 1로 실패합니다.

여기서든 체인 안의 `sleep`이든 일시 정지보다 조건을 우선 사용하세요. 30초보다 긴 일시 정지는 거부됩니다.

```sh
npx wdio session wait [target]
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `target` | 아니요 | ref, 셀렉터 또는 밀리초 |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--text <value>` | 페이지에 이 텍스트가 포함될 때까지 대기 |
| `--url <value>` | URL이 일치할 때까지 대기 (부분 문자열 또는 * 및 ** glob) |
| `--load <value>` | domcontentloaded, load 또는 networkidle |
| `--fn <value>` | 이 JavaScript 표현식이 true가 될 때까지 대기 |
| `--state <value>` | 타깃과 함께 사용: visible(기본값), hidden, enabled 또는 disabled |
| `--limit <n>` | 대기할 밀리초 (기본값 10000) |

**예시**

```sh
# ref가 보일 때까지 대기
npx wdio session wait e1

# 스피너가 사라질 때까지 대기
npx wdio session wait "aria/Loading" --state hidden

# 액션 수행, 결과 대기, 다시 확인
npx wdio session click e3 && npx wdio session wait --text "Cart (1)" && npx wdio session snapshot -i

# URL 대기
npx wdio session wait --url "**/dashboard"

# 진행 중인 요청이 없을 때까지 대기
npx wdio session wait --load networkidle

# 500ms 일시 정지
npx wdio session wait 500
```

참고: [`find`](#find), [`is`](#is), [`get`](#get).

## `click` {#click}

요소를 클릭합니다. 적용 대상: 웹, 네이티브 모바일, 네이티브 데스크톱.

클릭한 대상을 출력하며, 클릭으로 페이지가 이동했다면 새 URL도 출력합니다. 다음 페이지에서 ref를 사용하기 전에 새 스냅샷을 찍으세요. 숨겨져 있거나 가려진 요소는 무엇이 가리고 있는지와 함께 즉시 실패합니다. `x,y`는 캔버스나 지도처럼 ref가 없는 대상을 위해 뷰포트의 한 지점(스크린샷과 같이 왼쪽 위 기준 픽셀)을 클릭합니다.

```sh
npx wdio session click <target>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `target` | 예 | ref(e12), WebdriverIO 셀렉터 또는 x,y 뷰포트 좌표 |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--double` | 더블 클릭 |
| `--right` | 우클릭 |
| `--new-tab` | 링크를 새 탭에서 열고 그 탭으로 전환 |

**예시**

```sh
# 최신 스냅샷의 ref 클릭
npx wdio session click e3

# 접근 가능한 이름으로 클릭
npx wdio session click "aria/Add to cart"

# 클릭, 대기, 다시 확인
npx wdio session click e3 && npx wdio session wait --load networkidle && npx wdio session snapshot -i

# 링크를 새 탭에서 열기
npx wdio session click e8 --new-tab

# 뷰포트의 한 지점 클릭, 예: 지도 위
npx wdio session click 320,480
```

참고: [`tap`](#tap), [`fill`](#fill), [`wait`](#wait), [`snapshot`](#snapshot).

## `tap` {#tap}

요소를 탭합니다(모바일). 적용 대상: 네이티브 모바일.

```sh
npx wdio session tap <target>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `target` | 예 | ref(e12) 또는 WebdriverIO 셀렉터 |

**예시**

```sh
# 최신 스냅샷의 ref 탭
npx wdio session tap e2
```

참고: [`click`](#click), [`long-press`](#long-press), [`swipe`](#swipe).

## `fill` {#fill}

입력 필드의 값을 교체합니다. 적용 대상: 웹, 네이티브 모바일, 네이티브 데스크톱.

먼저 필드를 비웁니다. 포커스된 곳에 입력하려면 `type`을, Enter 같은 키를 보내려면 `press`를 사용하세요.

```sh
npx wdio session fill <target> <text..>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `target` | 예 | ref(e12) 또는 WebdriverIO 셀렉터 |
| `text` | 예 | 텍스트 (타깃 뒤의 단어들은 공백으로 연결됨) |

**예시**

```sh
# 필드 채우기
npx wdio session fill e2 ada@example.com

# 폼을 채우고 제출
npx wdio session fill e2 ada@example.com && npx wdio session fill e4 secret && npx wdio session press Enter
```

참고: [`type`](#type), [`press`](#press), [`select`](#select), [`check`](#check).

## `type` {#type}

요소 또는 포커스된 요소에 입력합니다. 적용 대상: 웹, 네이티브 모바일, 네이티브 데스크톱.

아무것도 지우지 않고 텍스트를 키 입력으로 보냅니다. `type e2 Ada`는 e2에, `type Ada`는 포커스된 곳에 입력합니다. 값을 교체하려면 `fill`을 사용하세요.

```sh
npx wdio session type <text..>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `text` | 예 | 텍스트 (단어들은 공백으로 연결됨). 포커스된 요소 대신 특정 요소에 입력하려면 ref로 시작, 예: `type e2 Ada` |

**예시**

```sh
# 필드에 입력
npx wdio session type e5 hello

# 포커스된 곳에 입력
npx wdio session focus e5 && npx wdio session type "hello"
```

참고: [`fill`](#fill), [`press`](#press), [`focus`](#focus).

## `press` {#press}

키를 누릅니다. 예: Enter, Control+a. 적용 대상: 웹, 네이티브 데스크톱.

키는 +로 조합합니다. 이름은 대소문자를 구분하지 않으며, ctrl, cmd, esc, up, down, left, right를 축약형으로 사용할 수 있습니다.

```sh
npx wdio session press <keys>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `keys` | 예 | 키 조합 |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--times <n>` | 이 횟수만큼 누름 (최대 100), 예: 슬라이더 이동 |

**예시**

```sh
# 폼 제출
npx wdio session press Enter

# 포커스된 슬라이더를 다섯 단계 이동
npx wdio session press ArrowRight --times 5

# 모두 선택
npx wdio session press Control+a

# 포커스를 뒤로 이동
npx wdio session press Shift+Tab
```

참고: [`type`](#type), [`fill`](#fill).

## `select` {#select}

`<select>`의 옵션을 선택합니다. 적용 대상: 웹.

```sh
npx wdio session select <target> <value>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `target` | 예 | ref(e12) 또는 WebdriverIO 셀렉터 |
| `value` | 예 | 옵션 텍스트, 값 또는 인덱스 |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--by <text\|value\|index>` | 옵션을 일치시키는 방법 (기본값 text) |

**예시**

```sh
# 보이는 텍스트로 선택
npx wdio session select e6 Germany

# 값으로 선택
npx wdio session select e6 de --by value
```

참고: [`fill`](#fill), [`check`](#check).

## `upload` {#upload}

파일 입력을 설정합니다. 적용 대상: 웹.

경로는 작업 디렉터리 기준 상대 경로입니다. 파일 선택기를 여는 버튼이 아니라 `<input type="file">` 자체를 타깃으로 지정하세요.

```sh
npx wdio session upload <target> <file>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `target` | 예 | ref(e12) 또는 WebdriverIO 셀렉터 |
| `file` | 예 | 업로드할 파일 |

**예시**

```sh
# 파일 첨부
npx wdio session upload e9 ./fixtures/avatar.png
```

참고: [`fill`](#fill).

## `hover` {#hover}

포인터를 요소 위로 이동합니다. 적용 대상: 웹, 네이티브 데스크톱.

```sh
npx wdio session hover <target>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `target` | 예 | ref(e12) 또는 WebdriverIO 셀렉터 |

**예시**

```sh
# 호버 메뉴를 열고 확인
npx wdio session hover e4 && npx wdio session snapshot -i
```

참고: [`click`](#click).

## `focus` {#focus}

요소에 포커스를 줍니다. 적용 대상: 웹.

```sh
npx wdio session focus <target>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `target` | 예 | ref(e12) 또는 WebdriverIO 셀렉터 |

**예시**

```sh
# `type` 전에 필드에 포커스
npx wdio session focus e5
```

참고: [`type`](#type), [`press`](#press).

## `check` {#check}

체크박스 또는 라디오를 체크합니다. 적용 대상: 웹.

이미 체크되어 있으면 아무것도 하지 않으며, 결과적으로 체크되지 않으면 실패합니다.

```sh
npx wdio session check <target>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `target` | 예 | ref(e12) 또는 WebdriverIO 셀렉터 |

**예시**

```sh
# 약관 동의
npx wdio session check e7
```

참고: [`uncheck`](#uncheck), [`is`](#is).

## `uncheck` {#uncheck}

체크박스의 체크를 해제합니다. 적용 대상: 웹.

이미 해제되어 있으면 아무것도 하지 않습니다. 선택된 라디오 버튼은 해제할 수 없습니다.

```sh
npx wdio session uncheck <target>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `target` | 예 | ref(e12) 또는 WebdriverIO 셀렉터 |

**예시**

```sh
# 뉴스레터 수신 거부
npx wdio session uncheck e7
```

참고: [`check`](#check), [`is`](#is).

## `drag` {#drag}

요소를 다른 요소 위로 드래그합니다. 적용 대상: 웹, 네이티브 모바일, 네이티브 데스크톱.

```sh
npx wdio session drag <from> <to>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `from` | 예 | 드래그할 ref 또는 셀렉터 |
| `to` | 예 | 드롭할 대상의 ref 또는 셀렉터 |

**예시**

```sh
# 카드를 다른 열로 이동
npx wdio session drag e3 e9
```

참고: [`scroll`](#scroll).

## `scroll` {#scroll}

요소가 보이도록 스크롤하거나 페이지를 스크롤합니다. 적용 대상: 웹.

타깃이 없으면 아래로 600px 스크롤합니다. 지연 로드된 콘텐츠는 다음 스냅샷에 나타납니다.

```sh
npx wdio session scroll [target]
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `target` | 아니요 | ref, 셀렉터, up, down, top 또는 bottom |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--px <n>` | up/down에 사용할 픽셀 (기본값 600) |

**예시**

```sh
# 요소가 보이도록 스크롤
npx wdio session scroll e40

# 더 많은 결과를 로드하고 확인
npx wdio session scroll bottom && npx wdio session snapshot -i

# 두 화면 스크롤
npx wdio session scroll down --px 1200
```

참고: [`swipe`](#swipe), [`snapshot`](#snapshot).

## `swipe` {#swipe}

화면을 스와이프합니다(모바일). 적용 대상: 네이티브 모바일.

```sh
npx wdio session swipe <direction>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `direction` | 예 | up \| down \| left \| right |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--percent <n>` | 스와이프 길이 0..1 |

**예시**

```sh
# 목록을 스크롤하고 확인
npx wdio session swipe up && npx wdio session snapshot
```

참고: [`scroll`](#scroll), [`tap`](#tap).

## `long-press` {#long-press}

요소를 길게 누릅니다(모바일). 적용 대상: 네이티브 모바일.

```sh
npx wdio session long-press <target>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `target` | 예 | ref(e12) 또는 WebdriverIO 셀렉터 |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--duration <n>` | 밀리초 |

**예시**

```sh
# 컨텍스트 메뉴 열기
npx wdio session long-press e4 --duration 1500
```

참고: [`tap`](#tap).

## `tabs` {#tabs}

탭을 나열, 열기, 전환 또는 닫습니다. 적용 대상: 웹.

하위 명령어가 없으면 인덱스와 함께 탭을 나열하며, 현재 탭이 표시됩니다. `new`는 탭을 열고 그 탭으로 전환합니다. `switch`와 `close`는 인덱스 또는 핸들을 받습니다.

```sh
npx wdio session tabs [sub] [arg]
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `sub` | 아니요 | switch \| new \| close |
| `arg` | 아니요 | 인덱스, 핸들 또는 URL |

**예시**

```sh
# 탭 나열
npx wdio session tabs

# 탭 열기
npx wdio session tabs new http://localhost:3000/help

# 첫 번째 탭으로 돌아가기
npx wdio session tabs switch 0

# 두 번째 탭 닫기
npx wdio session tabs close 1
```

참고: [`windows`](#windows), [`frame`](#frame).

## `windows` {#windows}

창을 나열하거나 전환합니다. 적용 대상: 웹, 네이티브 데스크톱.

```sh
npx wdio session windows [sub] [arg]
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `sub` | 아니요 | switch |
| `arg` | 아니요 | 인덱스 또는 핸들 |

**예시**

```sh
# 창 나열
npx wdio session windows

# 두 번째 창으로 전환
npx wdio session windows switch 1
```

참고: [`tabs`](#tabs).

## `frame` {#frame}

iframe 안으로, 상위 프레임으로, 또는 최상위로 전환합니다. 적용 대상: 웹.

페이지 스냅샷은 이미 iframe의 내용을 액션에서 바로 사용할 수 있는 ref와 함께 보여 주므로, `frame`은 한동안 하나의 프레임 안에서 작업하거나 스냅샷에서 잘린 프레임을 볼 때만 필요합니다. 스냅샷과 액션은 다시 전환할 때까지 현재 프레임에 적용됩니다. `navigate`는 최상위 문서로 돌아갑니다.

```sh
npx wdio session frame <target>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `target` | 예 | ref, 셀렉터, parent 또는 top |

**예시**

```sh
# iframe에 들어가 내부 확인
npx wdio session frame e12 && npx wdio session snapshot -i

# 페이지로 돌아가기
npx wdio session frame top
```

참고: [`tabs`](#tabs), [`snapshot`](#snapshot).

## `contexts` {#contexts}

네이티브/웹뷰 컨텍스트를 나열하거나 전환합니다. 적용 대상: 네이티브 모바일.

```sh
npx wdio session contexts [sub] [name]
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `sub` | 아니요 | switch |
| `name` | 아니요 | 컨텍스트 이름 |

**예시**

```sh
# NATIVE_APP 및 WEBVIEW 컨텍스트 나열
npx wdio session contexts

# 웹뷰 조작
npx wdio session contexts switch WEBVIEW_com.example.shop
```

참고: [`snapshot`](#snapshot).

## `dialog` {#dialog}

열린 대화 상자를 수락, 닫기 또는 보고합니다. 적용 대상: 웹, 네이티브 모바일.

열린 alert, confirm 또는 prompt는 다른 액션을 차단하며, 그 액션들은 이 명령어를 실행하라는 힌트와 함께 실패합니다.

```sh
npx wdio session dialog <sub>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `sub` | 예 | accept \| dismiss \| status |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--text <value>` | 프롬프트 텍스트 (accept 전용) |

**예시**

```sh
# 열린 대화 상자 표시
npx wdio session dialog status

# 확인
npx wdio session dialog accept

# 프롬프트에 응답
npx wdio session dialog accept --text "Ada"
```

참고: [`click`](#click).

## `app` {#app}

앱을 실행, 종료, 설치 또는 조회합니다. 적용 대상: 네이티브 모바일, 네이티브 데스크톱.

```sh
npx wdio session app <sub> <id>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `sub` | 예 | launch \| terminate \| install \| state |
| `id` | 예 | 앱 ID, 번들 ID 또는 파일 |

**예시**

```sh
# 앱 재시작
npx wdio session app terminate com.example.shop && npx wdio session app launch com.example.shop

# 실행 중인가?
npx wdio session app state com.example.shop
```

참고: [`deeplink`](#deeplink), [`background`](#background).

## `deeplink` {#deeplink}

딥 링크를 엽니다. 적용 대상: 네이티브 모바일.

```sh
npx wdio session deeplink <url>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `url` | 예 | URL |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--package <value>` | Android 패키지 또는 iOS 번들 ID |

**예시**

```sh
# 상품 화면 열기
npx wdio session deeplink shop://product/42 --package com.example.shop
```

참고: [`app`](#app).

## `rotate` {#rotate}

디바이스를 회전합니다. 적용 대상: 네이티브 모바일.

```sh
npx wdio session rotate <orientation>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `orientation` | 예 | portrait \| landscape |

**예시**

```sh
# 디바이스를 가로로 돌리기
npx wdio session rotate landscape
```

## `keyboard` {#keyboard}

화면 키보드를 숨깁니다. 적용 대상: 네이티브 모바일.

```sh
npx wdio session keyboard <sub>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `sub` | 예 | hide |

**예시**

```sh
# 키보드에 가려진 요소 드러내기
npx wdio session keyboard hide
```

## `background` {#background}

앱을 백그라운드로 보냅니다. 적용 대상: 네이티브 모바일.

```sh
npx wdio session background <seconds>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `seconds` | 예 | 초 (-1이면 백그라운드에 유지) |

**예시**

```sh
# 앱을 3초 동안 백그라운드로 보내기
npx wdio session background 3
```

참고: [`app`](#app).

## `lock` {#lock}

디바이스를 잠급니다. 적용 대상: 네이티브 모바일.

```sh
npx wdio session lock
```

**예시**

```sh
# 화면 잠금
npx wdio session lock
```

참고: [`unlock`](#unlock).

## `unlock` {#unlock}

디바이스 잠금을 해제합니다. 적용 대상: 네이티브 모바일.

```sh
npx wdio session unlock
```

**예시**

```sh
# 화면 잠금 해제
npx wdio session unlock
```

참고: [`lock`](#lock).

## `geolocation` {#geolocation}

위치 정보를 설정합니다. 적용 대상: 웹, 네이티브 모바일.

```sh
npx wdio session geolocation <lat> <lon>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `lat` | 예 | 위도 |
| `lon` | 예 | 경도 |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--accuracy <n>` | 정확도(미터) |

**예시**

```sh
# 베를린에 있는 것처럼 설정
npx wdio session geolocation 52.52 13.405
```

참고: [`emulate`](#emulate).

## `emulate` {#emulate}

디바이스, 뷰포트, 네트워크, CPU, 시계 또는 BiDi 에뮬레이션 범위를 에뮬레이션합니다. 적용 대상: 웹.

에뮬레이션은 `emulate reset`을 실행하거나 세션이 끝날 때까지 유지되며, 같은 종류를 다시 설정하면 교체됩니다. 값 없이 `emulate device`를 실행하면 디바이스 이름 목록이 표시됩니다. 네트워크 프리셋과 CPU 스로틀링에는 Chromium 브라우저가 필요합니다.

```sh
npx wdio session emulate <sub> [value]
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `sub` | 예 | device \| viewport \| network \| cpu \| clock \| color-scheme \| user-agent \| media \| locale \| timezone \| touch \| orientation \| screen \| viewport-meta \| text-layout \| scripting \| scrollbar \| forced-colors \| reset |
| `value` | 아니요 | 에뮬레이션 값 |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--dpr <n>` | 디바이스 픽셀 비율 (viewport) |
| `--tick <n>` | 에뮬레이션된 시계를 ms만큼 진행 (clock) |

**예시**

```sh
# 휴대폰 에뮬레이션
npx wdio session emulate device "iPhone 15"

# 뷰포트 설정
npx wdio session emulate viewport 375x812 --dpr 3

# 오프라인으로 전환
npx wdio session emulate network offline

# 다크 모드
npx wdio session emulate color-scheme dark

# 날짜 고정
npx wdio session emulate clock 2030-01-01T00:00:00Z

# 모션 줄이기
npx wdio session emulate media prefersReducedMotion=reduce

# 모든 에뮬레이션 되돌리기
npx wdio session emulate reset
```

참고: [`geolocation`](#geolocation), [`screenshot`](#screenshot).

## `requests` {#requests}

캡처된 네트워크 요청을 나열합니다(BiDi). 적용 대상: 웹.

```sh
npx wdio session requests
```

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--filter <value>` | 부분 문자열 또는 glob |
| `--failed` | 실패한 요청만 |
| `--since <value>` | 이 기간보다 최근 요청만 |
| `--limit <n>` | 최대 줄 수 (기본값 50) |

**예시**

```sh
# API 호출만
npx wdio session requests --filter "**/api/**"

# 클릭으로 인해 실패한 요청
npx wdio session click e3 && npx wdio session requests --failed --since 10s
```

참고: [`mock`](#mock), [`logs`](#logs).

## `mock` {#mock}

URL 패턴에 대한 응답을 모킹합니다(BiDi). 적용 대상: 웹.

모크 ID(m1, m2, …)를 출력합니다. 같은 패턴을 다시 모킹하면 이전 모크가 교체됩니다.

```sh
npx wdio session mock <pattern>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `pattern` | 예 | URL 패턴 |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--status <n>` | 상태 코드 |
| `--body <value>` | JSON/텍스트 또는 파일 경로로 지정하는 본문 |
| `--header <value>` | 헤더 k:v (반복 가능) |
| `--abort` | 일치하는 요청 중단 |
| `--method <value>` | 이 메서드만 |
| `--once` | 다음 요청 하나만 |

**예시**

```sh
# 고정 JSON 반환
npx wdio session mock "**/api/user" --body '{"name":"Mocked"}'

# 다음 요청을 실패시키기
npx wdio session mock "**/api/cart" --status 500 --once

# 이미지 차단
npx wdio session mock "**/*.png" --abort
```

참고: [`unmock`](#unmock), [`requests`](#requests).

## `unmock` {#unmock}

모크를 제거합니다. 적용 대상: 웹.

```sh
npx wdio session unmock [pattern]
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `pattern` | 아니요 | 패턴 또는 모크 ID |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--all` | 모든 모크 제거 |

**예시**

```sh
# 모크 하나 제거
npx wdio session unmock m1

# 모든 모크 제거
npx wdio session unmock --all
```

참고: [`mock`](#mock).

## `cookies` {#cookies}

쿠키를 조회, 설정 또는 삭제합니다. 적용 대상: 웹.

하위 명령어가 없으면 모든 쿠키를 name=value 형식으로 출력합니다. 이름 없이 `clear`를 실행하면 모든 쿠키가 삭제됩니다.

```sh
npx wdio session cookies [sub] [name] [value]
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `sub` | 아니요 | get \| set \| clear |
| `name` | 아니요 | 쿠키 이름 |
| `value` | 아니요 | 쿠키 값 |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--domain <value>` | 쿠키 도메인 (set) |
| `--path <value>` | 쿠키 경로 (set) |
| `--http-only` | HttpOnly 쿠키 (set) |
| `--secure` | Secure 쿠키 (set) |
| `--same-site <value>` | lax, strict, none 또는 default (set) |
| `--expiry <n>` | 초 단위 Unix 타임스탬프로 지정하는 만료 시각 (set) |

**예시**

```sh
# 쿠키 나열
npx wdio session cookies

# 쿠키 하나의 값
npx wdio session cookies get session

# 쿠키를 설정하고 새로 고침
npx wdio session cookies set session abc && npx wdio session reload

# 모든 쿠키 삭제
npx wdio session cookies clear
```

참고: [`storage`](#storage), [`state`](#state).

## `storage` {#storage}

localStorage(또는 sessionStorage)를 조회, 설정 또는 비웁니다. 적용 대상: 웹.

하위 명령어가 없으면 모든 항목을 출력합니다. 키 없이 `clear`를 실행하면 저장소가 비워집니다.

```sh
npx wdio session storage [sub] [key] [value]
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `sub` | 아니요 | get \| set \| clear |
| `key` | 아니요 | 키 |
| `value` | 아니요 | 값 |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--session-storage` | sessionStorage 사용 |

**예시**

```sh
# localStorage 나열
npx wdio session storage

# 키 설정
npx wdio session storage set token abc

# sessionStorage 비우기
npx wdio session storage clear --session-storage
```

참고: [`cookies`](#cookies), [`state`](#state).

## `state` {#state}

쿠키와 스토리지를 저장하거나 불러옵니다. 적용 대상: 웹.

`save`는 현재 오리진의 쿠키, localStorage, sessionStorage를 JSON 파일에 기록합니다. `load`는 해당 오리진을 열고 이를 복원합니다. 예를 들어 로그인을 건너뛸 때 사용합니다.

```sh
npx wdio session state <sub> <file>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `sub` | 예 | save \| load |
| `file` | 예 | 상태 파일 |

**예시**

```sh
# 로그인된 상태 저장
npx wdio session state save .wdio/logged-in.json

# 로그인된 상태로 시작
npx wdio session state load .wdio/logged-in.json && npx wdio session reload
```

참고: [`cookies`](#cookies), [`storage`](#storage).

## `visual` {#visual}

@wdio/visual-service를 통한 시각적 스냅샷. 적용 대상: 웹, 네이티브 모바일, 네이티브 데스크톱.

`save`는 .wdio/visual/baseline 아래에 기준선을 저장하고, `check`는 기준선과 비교해 불일치를 출력하며, `accept`는 마지막 실제 이미지를 기준선으로 만들고, `list`는 태그를 표시합니다. 프로젝트에 @wdio/visual-service가 필요합니다.

```sh
npx wdio session visual <sub> [tag]
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `sub` | 예 | save \| check \| accept \| list |
| `tag` | 아니요 | 이미지 태그 |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--element <value>` | 이 요소만 |
| `--full` | 전체 페이지 |
| `--tabbable` | 탭 이동 가능한 페이지 |
| `--threshold <n>` | 허용되는 불일치 비율(%) (기본값 0) |
| `--all` | accept: 모든 태그 |

**예시**

```sh
# 기준선 저장
npx wdio session visual save cart

# 기준선과 비교
npx wdio session visual check cart --threshold 0.5

# 의도한 변경 수락
npx wdio session visual accept cart
```

참고: [`screenshot`](#screenshot).

## `trace` {#trace}

스크린샷과 스냅샷으로 모든 단계를 기록합니다.

`stop`은 트레이스 디렉터리와 단계의 기록을 출력합니다.

```sh
npx wdio session trace <sub>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `sub` | 예 | start \| stop |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--screenshots` | 각 단계 후 스크린샷 (건너뛰려면 --no-screenshots 사용) |
| `--snapshots` | 각 단계 후 스냅샷 (건너뛰려면 --no-snapshots 사용) |

**예시**

```sh
# 트레이싱 시작
npx wdio session trace start

# 중지하고 기록 출력
npx wdio session trace stop
```

참고: [`record`](#record), [`history`](#history).

## `record` {#record}

동영상을 녹화합니다. 적용 대상: 웹, 네이티브 모바일.

```sh
npx wdio session record <sub>
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `sub` | 예 | start \| stop |

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--fps <n>` | 초당 프레임 수 (기본값 5) |
| `--path <value>` | 출력 파일 |

**예시**

```sh
# 녹화 시작
npx wdio session record start

# 중지하고 동영상 저장
npx wdio session record stop --path checkout.mp4
```

참고: [`trace`](#trace), [`screenshot`](#screenshot).

## `history` {#history}

기록된 단계를 출력합니다.

페이지를 변경하는 모든 액션은 실행한 WebdriverIO 코드를 기록합니다. `export`는 이 히스토리를 스펙으로 변환합니다.

```sh
npx wdio session history
```

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--clear` | 히스토리 지우기 |

**예시**

```sh
# 지금까지의 단계 표시
npx wdio session history

# 유지하려는 단계 전에 기록을 새로 시작
npx wdio session history --clear
```

참고: [`export`](#export), [`exec`](#exec).

## `export` {#export}

히스토리로부터 스펙을 생성합니다.

기록된 단계로 describe/it 스펙을 작성합니다. ref는 안정적인 셀렉터가 되고 헬퍼는 커스텀 명령어가 됩니다. --out이 없으면 파일은 아티팩트 디렉터리에 저장됩니다. `wdio run`으로 실행해 통과하는지 확인하세요.

```sh
npx wdio session export
```

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--out <value>` | 출력 파일 |
| `--title <value>` | 스위트 제목 |
| `--page-objects` | 페이지 오브젝트 생성 |
| `--framework <mocha\|jasmine>` | 프레임워크 (기본값 mocha) |

**예시**

```sh
# 스펙 작성
npx wdio session export --out test/specs/cart.e2e.ts

# 스펙을 작성하고 실행
npx wdio session export --out test/specs/cart.e2e.ts && npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

참고: [`history`](#history), [`helpers`](#helpers).

## `resume` {#resume}

wdio run --debug=agent로 일시 정지된 테스트를 계속 진행합니다.

`wdio run --debug=agent`는 실패한 테스트를 일시 정지하고 debug-`<worker>` 세션으로 노출합니다. 아무 액션으로나 검사한 뒤 resume하세요. 해당 세션에서 `close`를 실행하면 대신 테스트가 실패합니다.

```sh
npx wdio session resume
```

**예시**

```sh
# 일시 정지된 테스트를 확인한 뒤 계속 진행
npx wdio session -s debug-0-0 snapshot -i && npx wdio session -s debug-0-0 resume
```

참고: [`close`](#close), [`list`](#list).

## `doctor` {#doctor}

환경을 점검합니다.

점검 항목마다 한 줄씩 출력하며, 실패한 항목에는 해결 방법을 함께 표시합니다. 점검이 실패하면 1로 종료합니다.

```sh
npx wdio session doctor [target]
```

**인수**

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `target` | 아니요 | 이 타깃에 필요한 것만 점검 |

**예시**

```sh
# 전체 점검
npx wdio session doctor

# Android 세션에 필요한 것 점검
npx wdio session doctor android
```

참고: [`open`](#open).

## `skill` {#skill}

에이전트 스킬을 출력합니다.

```sh
npx wdio session skill
```

**플래그**

| 플래그 | 설명 |
| --- | --- |
| `--install <value>` | .agents/skills/wdio-session/SKILL.md(또는 이 디렉터리)에 작성 |

**예시**

```sh
# 스킬 출력
npx wdio session skill

# 이 프로젝트에 추가
npx wdio session skill --install .
```
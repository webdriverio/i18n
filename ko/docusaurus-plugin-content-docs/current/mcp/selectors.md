---
id: selectors
title: 선택자
description: "WebdriverIO MCP 서버로 자동화할 때 웹 페이지와 모바일 앱에서 요소를 찾기 위한 선택자를 선택합니다."
---

WebdriverIO MCP 서버는 웹 페이지와 모바일 앱에서 요소를 찾기 위한 여러 선택자 전략을 지원합니다.

:::info

모든 WebdriverIO 선택자 전략을 포함한 종합적인 선택자 문서는 메인 [선택자](/docs/selectors) 가이드를 참조하세요. 이 페이지는 MCP 서버에서 일반적으로 사용되는 선택자에 중점을 둡니다.

:::

## 웹 선택자 {#web-selectors}

브라우저 자동화의 경우 MCP 서버는 모든 표준 WebdriverIO 선택자를 지원합니다. 가장 일반적으로 사용되는 선택자는 다음과 같습니다:

| 선택자 | 예시                        | 설명                  |
| -------- | ------------------------------ | ---------------------------- |
| CSS      | `#login-button`, `.submit-btn` | 표준 CSS 선택자       |
| XPath    | `//button[@id='submit']`       | XPath 표현식            |
| Text     | `button=Submit`, `a*=Click`    | WebdriverIO 텍스트 선택자   |
| ARIA     | `aria/Submit Button`           | 접근성 이름 선택자 |
| Test ID  | `[data-testid="submit"]`       | 테스트에 권장됨      |

자세한 예시와 모범 사례는 [선택자](/docs/selectors) 문서를 참조하세요.

## 모바일 선택자 {#mobile-selectors}

모바일 선택자는 Appium을 통해 iOS와 Android 플랫폼 모두에서 작동합니다.

### Accessibility ID (권장) {#accessibility-id-recommended}

Accessibility ID는 **가장 신뢰할 수 있는 크로스 플랫폼 선택자**입니다. iOS와 Android 모두에서 작동하며 앱 업데이트 간에도 안정적입니다.

```text
# 구문
~accessibilityId

# 예시
~loginButton
~submitForm
~usernameField
```

:::tip 모범 사례
사용 가능한 경우 항상 Accessibility ID를 우선적으로 사용하세요. 다음과 같은 이점을 제공합니다:
- 크로스 플랫폼 호환성 (iOS + Android)
- UI 변경에 대한 안정성
- 더 나은 테스트 유지보수성
- 앱의 접근성 향상
:::

### Android 선택자 {#android-selectors}

#### UiAutomator {#uiautomator}

UiAutomator 선택자는 Android에서 강력하고 빠릅니다.

```text
# 텍스트로
android=new UiSelector().text("Login")

# 부분 텍스트로
android=new UiSelector().textContains("Log")

# Resource ID로
android=new UiSelector().resourceId("com.example:id/login_button")

# 클래스 이름으로
android=new UiSelector().className("android.widget.Button")

# 설명으로 (접근성)
android=new UiSelector().description("Login button")

# 조건 결합
android=new UiSelector().className("android.widget.Button").text("Login")

# 스크롤 가능한 컨테이너
android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().text("Item"))
```

#### Resource ID {#resource-id}

Resource ID는 Android에서 안정적인 요소 식별을 제공합니다.

```text
# 전체 Resource ID
id=com.example.app:id/login_button

# 부분 ID (앱 패키지 추론)
id=login_button
```

#### XPath (Android) {#xpath-android}

XPath는 Android에서 작동하지만 UiAutomator보다 느립니다.

```text
# 클래스와 텍스트로
//android.widget.Button[@text='Login']

# Resource ID로
//android.widget.EditText[@resource-id='com.example:id/username']

# Content Description으로
//android.widget.ImageButton[@content-desc='Menu']

# 계층 구조
//android.widget.LinearLayout/android.widget.Button[1]
```

### iOS 선택자 {#ios-selectors}

#### Predicate String {#predicate-string}

iOS Predicate String은 iOS 자동화에서 빠르고 강력합니다.

```text
# 레이블로
-ios predicate string:label == "Login"

# 부분 레이블로
-ios predicate string:label CONTAINS "Log"

# 이름으로
-ios predicate string:name == "loginButton"

# 타입으로
-ios predicate string:type == "XCUIElementTypeButton"

# 값으로
-ios predicate string:value == "ON"

# 조건 결합
-ios predicate string:type == "XCUIElementTypeButton" AND label == "Login"

# 가시성
-ios predicate string:label == "Login" AND visible == 1

# 대소문자 구분 없음
-ios predicate string:label ==[c] "login"
```

**Predicate 연산자:**

| 연산자     | 설명        |
| ------------ | ------------------ |
| `==`         | 같음             |
| `!=`         | 같지 않음         |
| `CONTAINS`   | 부분 문자열 포함 |
| `BEGINSWITH` | 다음으로 시작        |
| `ENDSWITH`   | 다음으로 끝남          |
| `LIKE`       | 와일드카드 일치     |
| `MATCHES`    | 정규식 일치        |
| `AND`        | 논리 AND        |
| `OR`         | 논리 OR         |

#### Class Chain {#class-chain}

iOS Class Chain은 좋은 성능으로 계층적 요소 탐색을 제공합니다.

```text
# 직계 자식
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# 모든 하위 요소
-ios class chain:**/XCUIElementTypeButton

# 인덱스로
-ios class chain:**/XCUIElementTypeCell[3]

# Predicate와 결합
-ios class chain:**/XCUIElementTypeButton[`name == "submit" AND visible == 1`]

# 계층 구조
-ios class chain:**/XCUIElementTypeTable/XCUIElementTypeCell[`label == "Settings"`]

# 마지막 요소
-ios class chain:**/XCUIElementTypeButton[-1]
```

#### XPath (iOS) {#xpath-ios}

XPath는 iOS에서 작동하지만 Predicate String보다 느립니다.

```text
# 타입과 레이블로
//XCUIElementTypeButton[@label='Login']

# 이름으로
//XCUIElementTypeTextField[@name='username']

# 값으로
//XCUIElementTypeSwitch[@value='1']

# 계층 구조
//XCUIElementTypeTable/XCUIElementTypeCell[1]
```

## 크로스 플랫폼 선택자 전략 {#cross-platform-selector-strategy}

iOS와 Android 모두에서 작동해야 하는 테스트를 작성할 때는 다음 우선순위를 따르세요:

### 1. Accessibility ID (최선) {#1-accessibility-id-best}

```text
# 두 플랫폼 모두에서 작동
~loginButton
```

### 2. 조건부 로직을 사용한 플랫폼별 선택자 {#2-platform-specific-with-conditional-logic}

Accessibility ID를 사용할 수 없는 경우 플랫폼별 선택자를 사용하세요:

**Android:**
```text
android=new UiSelector().text("Login")
```

**iOS:**
```text
-ios predicate string:label == "Login"
```

### 3. XPath (최후의 수단) {#3-xpath-last-resort}

XPath는 두 플랫폼 모두에서 작동하지만 요소 타입이 다릅니다:

**Android:**
```text
//android.widget.Button[@text='Login']
```

**iOS:**
```text
//XCUIElementTypeButton[@label='Login']
```

## 요소 타입 참조 {#element-types-reference}

### Android 요소 타입 {#android-element-types}

| 타입                          | 설명      |
| ----------------------------- | ---------------- |
| `android.widget.Button`       | 버튼           |
| `android.widget.EditText`     | 텍스트 입력       |
| `android.widget.TextView`     | 텍스트 레이블       |
| `android.widget.ImageView`    | 이미지            |
| `android.widget.ImageButton`  | 이미지 버튼     |
| `android.widget.CheckBox`     | 체크박스         |
| `android.widget.RadioButton`  | 라디오 버튼     |
| `android.widget.Switch`       | 토글 스위치    |
| `android.widget.Spinner`      | 드롭다운         |
| `android.widget.ListView`     | 리스트 뷰        |
| `android.widget.RecyclerView` | 리사이클러 뷰    |
| `android.widget.ScrollView`   | 스크롤 컨테이너 |

### iOS 요소 타입 {#ios-element-types}

| 타입                             | 설명     |
| -------------------------------- | --------------- |
| `XCUIElementTypeButton`          | 버튼          |
| `XCUIElementTypeTextField`       | 텍스트 입력      |
| `XCUIElementTypeSecureTextField` | 비밀번호 입력  |
| `XCUIElementTypeStaticText`      | 텍스트 레이블      |
| `XCUIElementTypeImage`           | 이미지           |
| `XCUIElementTypeSwitch`          | 토글 스위치   |
| `XCUIElementTypeSlider`          | 슬라이더          |
| `XCUIElementTypePicker`          | 피커 휠    |
| `XCUIElementTypeTable`           | 테이블 뷰      |
| `XCUIElementTypeCell`            | 테이블 셀      |
| `XCUIElementTypeCollectionView`  | 컬렉션 뷰 |
| `XCUIElementTypeScrollView`      | 스크롤 뷰     |

## 모범 사례 {#best-practices}

### 해야 할 것 {#do}

- 안정적인 크로스 플랫폼 선택자를 위해 **Accessibility ID를 사용하세요**
- 테스트를 위해 웹 요소에 **data-testid 속성을 추가하세요**
- Accessibility ID를 사용할 수 없는 경우 Android에서 **Resource ID를 사용하세요**
- iOS에서는 XPath보다 **Predicate String을 우선적으로 사용하세요**
- **선택자를 간단하고** 구체적으로 유지하세요

### 하지 말아야 할 것 {#dont}

- **긴 XPath 표현식을 피하세요** - 느리고 깨지기 쉽습니다
- 동적 리스트에서 **인덱스에 의존하지 마세요**
- 현지화된 앱에서는 **텍스트 기반 선택자를 피하세요**
- **절대 XPath를 사용하지 마세요** (루트부터 시작하는 경로)

### 좋은 선택자와 나쁜 선택자의 예시 {#examples-of-good-vs-bad-selectors}

```text
# 좋음 - 안정적인 Accessibility ID
~loginButton

# 나쁨 - 인덱스를 사용한 깨지기 쉬운 XPath
//div[3]/form/button[2]

# 좋음 - Test ID를 사용한 구체적인 CSS
[data-testid="submit-button"]

# 나쁨 - 변경될 수 있는 클래스
.btn-primary-lg-v2

# 좋음 - Resource ID를 사용한 UiAutomator
android=new UiSelector().resourceId("com.app:id/submit")

# 나쁨 - 현지화될 수 있는 텍스트
android=new UiSelector().text("Submit")
```

## 선택자 디버깅 {#debugging-selectors}

### 웹 (Chrome DevTools) {#web-chrome-devtools}

1. Chrome DevTools를 엽니다 (F12)
2. Elements 패널을 사용하여 요소를 검사합니다
3. 요소를 마우스 오른쪽 버튼으로 클릭 → Copy → Copy selector
4. Console에서 선택자를 테스트합니다: `document.querySelector('your-selector')`

### 모바일 (Appium Inspector) {#mobile-appium-inspector}

1. Appium Inspector를 시작합니다
2. 실행 중인 세션에 연결합니다
3. 요소를 클릭하여 사용 가능한 모든 속성을 확인합니다
4. "Search for element" 기능을 사용하여 선택자를 테스트합니다

### `get_elements` 사용하기 {#using-get_elements}

iOS, Android 및 Electron 세션에서 `get_elements` 도구는 각 요소에 대해 여러 선택자 전략을 반환합니다:

```text
Ask: "Get all visible elements on the screen"
```

이는 바로 사용할 수 있도록 미리 생성된 선택자와 함께 요소를 반환합니다.

#### 고급 옵션 {#advanced-options}

요소 탐색을 더 세밀하게 제어하려면:

```text
# 레이아웃 디버깅을 위해 좌표와 함께 요소 가져오기
Get visible elements with includeBounds enabled

# 다음 20개 요소 가져오기 (페이지네이션)
Get visible elements with limit 20 and offset 20

# 디버깅을 위해 레이아웃 컨테이너 포함
Get visible elements with includeContainers enabled
```

응답은 페이지네이션되어 있으며, `total`, `showing`, `hasMore`, `elements` 필드를 가진 객체로 JSON이 아닌 TOON으로 인코딩됩니다.

### `snapshot` 사용하기 (브라우저) {#using-snapshot-browser}

브라우저에서는 `get_elements`가 제공되지 않으므로 `snapshot`을 사용하세요. 이 도구는 페이지를 `button "Save" [ref=e3]`과 같은 ref가 포함된 접근성 트리로 반환합니다. ref를 `click_element`, `set_value` 또는 `select_option`에 전달하거나, 여러 ref를 `perform_actions`에 전달하세요.

```text
# 상호작용 가능한 요소 (기본값)
Take a snapshot

# "Save"를 포함하는 페이지 부분만
Take a snapshot with find "Save"

# 상호작용 가능한 요소와 함께 텍스트도 포함
Take a snapshot with full enabled
```

### `get_accessibility_tree` 사용하기 (Electron 세션) {#using-get_accessibility_tree-electron-sessions}

`get_accessibility_tree`는 Electron 세션에서만 제공됩니다. ARIA 역할로 필터링하고 페이지네이션을 지원합니다:

```text
# 이름이 있는 모든 접근성 노드 가져오기
Get accessibility tree

# 버튼과 링크만 필터링
Get accessibility tree filtered to button and link roles

# 결과의 다음 페이지 가져오기
Get accessibility tree with limit 50 and offset 50
```
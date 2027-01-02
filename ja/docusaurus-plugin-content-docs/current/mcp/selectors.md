---
id: selectors
title: セレクター
description: "WebdriverIO MCP サーバーで自動化を行う際に、Web ページやモバイルアプリ上の要素を特定するためのセレクターを選択します。"
---

WebdriverIO MCP サーバーは、Web ページやモバイルアプリ上の要素を特定するための複数のセレクター戦略をサポートしています。

:::info

すべての WebdriverIO セレクター戦略を含む包括的なセレクターのドキュメントについては、メインの [Selectors](/docs/selectors) ガイドを参照してください。このページでは、MCP サーバーでよく使用されるセレクターに焦点を当てています。

:::

## Web セレクター {#web-selectors}

ブラウザ自動化において、MCP サーバーはすべての標準的な WebdriverIO セレクターをサポートしています。最もよく使用されるものは以下のとおりです：

| セレクター | 例                             | 説明                           |
| ---------- | ------------------------------ | ------------------------------ |
| CSS        | `#login-button`, `.submit-btn` | 標準的な CSS セレクター        |
| XPath      | `//button[@id='submit']`       | XPath 式                       |
| Text       | `button=Submit`, `a*=Click`    | WebdriverIO テキストセレクター |
| ARIA       | `aria/Submit Button`           | アクセシビリティ名セレクター   |
| Test ID    | `[data-testid="submit"]`       | テスト用に推奨                 |

詳細な例とベストプラクティスについては、[Selectors](/docs/selectors) のドキュメントを参照してください。

## モバイルセレクター {#mobile-selectors}

モバイルセレクターは、Appium を介して iOS と Android の両方のプラットフォームで動作します。

### Accessibility ID（推奨） {#accessibility-id-recommended}

Accessibility ID は**最も信頼性の高いクロスプラットフォームセレクター**です。iOS と Android の両方で動作し、アプリのアップデート後も安定しています。

```text
# Syntax
~accessibilityId

# Examples
~loginButton
~submitForm
~usernameField
```

:::tip ベストプラクティス
利用可能な場合は、常に Accessibility ID を優先してください。以下の利点があります：
- クロスプラットフォーム互換性（iOS + Android）
- UI の変更に対する安定性
- テストの保守性の向上
- アプリのアクセシビリティの向上
:::

### Android セレクター {#android-selectors}

#### UiAutomator {#uiautomator}

UiAutomator セレクターは、Android において強力かつ高速です。

```text
# By Text
android=new UiSelector().text("Login")

# By Partial Text
android=new UiSelector().textContains("Log")

# By Resource ID
android=new UiSelector().resourceId("com.example:id/login_button")

# By Class Name
android=new UiSelector().className("android.widget.Button")

# By Description (Accessibility)
android=new UiSelector().description("Login button")

# Combined Conditions
android=new UiSelector().className("android.widget.Button").text("Login")

# Scrollable Container
android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().text("Item"))
```

#### Resource ID {#resource-id}

Resource ID は、Android 上で安定した要素の識別を提供します。

```text
# Full Resource ID
id=com.example.app:id/login_button

# Partial ID (app package inferred)
id=login_button
```

#### XPath（Android） {#xpath-android}

XPath は Android で動作しますが、UiAutomator よりも低速です。

```text
# By Class and Text
//android.widget.Button[@text='Login']

# By Resource ID
//android.widget.EditText[@resource-id='com.example:id/username']

# By Content Description
//android.widget.ImageButton[@content-desc='Menu']

# Hierarchical
//android.widget.LinearLayout/android.widget.Button[1]
```

### iOS セレクター {#ios-selectors}

#### Predicate String {#predicate-string}

iOS Predicate String は、iOS 自動化において高速かつ強力です。

```text
# By Label
-ios predicate string:label == "Login"

# By Partial Label
-ios predicate string:label CONTAINS "Log"

# By Name
-ios predicate string:name == "loginButton"

# By Type
-ios predicate string:type == "XCUIElementTypeButton"

# By Value
-ios predicate string:value == "ON"

# Combined Conditions
-ios predicate string:type == "XCUIElementTypeButton" AND label == "Login"

# Visibility
-ios predicate string:label == "Login" AND visible == 1

# Case Insensitive
-ios predicate string:label ==[c] "login"
```

**Predicate 演算子：**

| 演算子       | 説明                   |
| ------------ | ---------------------- |
| `==`         | 等しい                 |
| `!=`         | 等しくない             |
| `CONTAINS`   | 部分文字列を含む       |
| `BEGINSWITH` | 前方一致               |
| `ENDSWITH`   | 後方一致               |
| `LIKE`       | ワイルドカード一致     |
| `MATCHES`    | 正規表現一致           |
| `AND`        | 論理 AND               |
| `OR`         | 論理 OR                |

#### Class Chain {#class-chain}

iOS Class Chain は、優れたパフォーマンスで階層的な要素の特定を可能にします。

```text
# Direct Child
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# Any Descendant
-ios class chain:**/XCUIElementTypeButton

# By Index
-ios class chain:**/XCUIElementTypeCell[3]

# Combined with Predicate
-ios class chain:**/XCUIElementTypeButton[`name == "submit" AND visible == 1`]

# Hierarchical
-ios class chain:**/XCUIElementTypeTable/XCUIElementTypeCell[`label == "Settings"`]

# Last Element
-ios class chain:**/XCUIElementTypeButton[-1]
```

#### XPath（iOS） {#xpath-ios}

XPath は iOS で動作しますが、Predicate String よりも低速です。

```text
# By Type and Label
//XCUIElementTypeButton[@label='Login']

# By Name
//XCUIElementTypeTextField[@name='username']

# By Value
//XCUIElementTypeSwitch[@value='1']

# Hierarchical
//XCUIElementTypeTable/XCUIElementTypeCell[1]
```

## クロスプラットフォームのセレクター戦略 {#cross-platform-selector-strategy}

iOS と Android の両方で動作する必要があるテストを作成する場合は、以下の優先順位を使用してください：

### 1. Accessibility ID（最適） {#1-accessibility-id-best}

```text
# Works on both platforms
~loginButton
```

### 2. 条件分岐によるプラットフォーム固有のセレクター {#2-platform-specific-with-conditional-logic}

Accessibility ID が利用できない場合は、プラットフォーム固有のセレクターを使用します：

**Android：**
```text
android=new UiSelector().text("Login")
```

**iOS：**
```text
-ios predicate string:label == "Login"
```

### 3. XPath（最終手段） {#3-xpath-last-resort}

XPath は両方のプラットフォームで動作しますが、要素タイプが異なります：

**Android：**
```text
//android.widget.Button[@text='Login']
```

**iOS：**
```text
//XCUIElementTypeButton[@label='Login']
```

## 要素タイプリファレンス {#element-types-reference}

### Android の要素タイプ {#android-element-types}

| タイプ                        | 説明                 |
| ----------------------------- | -------------------- |
| `android.widget.Button`       | ボタン               |
| `android.widget.EditText`     | テキスト入力         |
| `android.widget.TextView`     | テキストラベル       |
| `android.widget.ImageView`    | 画像                 |
| `android.widget.ImageButton`  | 画像ボタン           |
| `android.widget.CheckBox`     | チェックボックス     |
| `android.widget.RadioButton`  | ラジオボタン         |
| `android.widget.Switch`       | トグルスイッチ       |
| `android.widget.Spinner`      | ドロップダウン       |
| `android.widget.ListView`     | リストビュー         |
| `android.widget.RecyclerView` | リサイクラービュー   |
| `android.widget.ScrollView`   | スクロールコンテナ   |

### iOS の要素タイプ {#ios-element-types}

| タイプ                           | 説明                   |
| -------------------------------- | ---------------------- |
| `XCUIElementTypeButton`          | ボタン                 |
| `XCUIElementTypeTextField`       | テキスト入力           |
| `XCUIElementTypeSecureTextField` | パスワード入力         |
| `XCUIElementTypeStaticText`      | テキストラベル         |
| `XCUIElementTypeImage`           | 画像                   |
| `XCUIElementTypeSwitch`          | トグルスイッチ         |
| `XCUIElementTypeSlider`          | スライダー             |
| `XCUIElementTypePicker`          | ピッカーホイール       |
| `XCUIElementTypeTable`           | テーブルビュー         |
| `XCUIElementTypeCell`            | テーブルセル           |
| `XCUIElementTypeCollectionView`  | コレクションビュー     |
| `XCUIElementTypeScrollView`      | スクロールビュー       |

## ベストプラクティス {#best-practices}

### 推奨事項 {#do}

- 安定したクロスプラットフォームセレクターとして **Accessibility ID を使用する**
- テスト用に Web 要素へ **data-testid 属性を追加する**
- Accessibility ID が利用できない場合、Android では **Resource ID を使用する**
- iOS では XPath よりも **Predicate String を優先する**
- セレクターは **シンプルかつ具体的に保つ**

### 避けるべきこと {#dont}

- **長い XPath 式を避ける** - 低速で壊れやすいため
- 動的なリストでは **インデックスに依存しない**
- ローカライズされたアプリでは **テキストベースのセレクターを避ける**
- **絶対 XPath（ルートから始まるもの）を使用しない**

### 良いセレクターと悪いセレクターの例 {#examples-of-good-vs-bad-selectors}

```text
# Good - Stable accessibility ID
~loginButton

# Bad - Fragile XPath with indices
//div[3]/form/button[2]

# Good - Specific CSS with test ID
[data-testid="submit-button"]

# Bad - Class that might change
.btn-primary-lg-v2

# Good - UiAutomator with resource ID
android=new UiSelector().resourceId("com.app:id/submit")

# Bad - Text that might be localized
android=new UiSelector().text("Submit")
```

## セレクターのデバッグ {#debugging-selectors}

### Web（Chrome DevTools） {#web-chrome-devtools}

1. Chrome DevTools を開く（F12）
2. Elements パネルを使用して要素を調べる
3. 要素を右クリック → Copy → Copy selector
4. Console でセレクターをテストする：`document.querySelector('your-selector')`

### モバイル（Appium Inspector） {#mobile-appium-inspector}

1. Appium Inspector を起動する
2. 実行中のセッションに接続する
3. 要素をクリックして、利用可能なすべての属性を確認する
4. 「Search for element」機能を使用してセレクターをテストする

### `get_elements` の使用 {#using-get_elements}

iOS、Android、Electron のセッションでは、`get_elements` ツールが各要素に対して複数のセレクター戦略を返します：

```text
Ask: "Get all visible elements on the screen"
```

これにより、そのまま使用できる事前生成されたセレクター付きの要素が返されます。

#### 高度なオプション {#advanced-options}

要素の検出をより細かく制御するには：

```text
# Get elements with their coordinates for layout debugging
Get visible elements with includeBounds enabled

# Get the next 20 elements (pagination)
Get visible elements with limit 20 and offset 20

# Include layout containers for debugging
Get visible elements with includeContainers enabled
```

レスポンスはページネーションされており、`total`、`showing`、`hasMore`、`elements` フィールドを持つオブジェクトが、JSON ではなく TOON としてエンコードされて返されます。

### `snapshot` の使用（ブラウザ） {#using-snapshot-browser}

ブラウザでは `get_elements` がリストに含まれないため、`snapshot` を使用します。これは、`button "Save" [ref=e3]` のような ref 付きのアクセシビリティツリーとしてページを返します。ref を `click_element`、`set_value`、または `select_option` に渡すか、複数の ref を `perform_actions` に渡します。

```text
# Interactive elements (default)
Take a snapshot

# Only the parts of the page that contain "Save"
Take a snapshot with find "Save"

# Include text as well as interactive elements
Take a snapshot with full enabled
```

### `get_accessibility_tree` の使用（Electron セッション） {#using-get_accessibility_tree-electron-sessions}

`get_accessibility_tree` は Electron セッションでのみリストに含まれます。ARIA ロールによるフィルタリングとページネーションが可能です：

```text
# Get all named accessibility nodes
Get accessibility tree

# Filter to only buttons and links
Get accessibility tree filtered to button and link roles

# Get next page of results
Get accessibility tree with limit 50 and offset 50
```
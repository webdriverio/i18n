---
id: selectors
title: 选择器
description: "在使用 WebdriverIO MCP 服务器进行自动化时，选择合适的选择器来定位网页和移动应用中的元素。"
---

WebdriverIO MCP 服务器支持多种选择器策略，用于在网页和移动应用中定位元素。

:::info

有关包括所有 WebdriverIO 选择器策略在内的完整选择器文档，请参阅主 [Selectors](/docs/selectors) 指南。本页重点介绍 MCP 服务器中常用的选择器。

:::

## Web 选择器 {#web-selectors}

对于浏览器自动化，MCP 服务器支持所有标准的 WebdriverIO 选择器。最常用的包括：

| 选择器 | 示例                        | 描述                  |
| -------- | ------------------------------ | ---------------------------- |
| CSS      | `#login-button`, `.submit-btn` | 标准 CSS 选择器       |
| XPath    | `//button[@id='submit']`       | XPath 表达式            |
| Text     | `button=Submit`, `a*=Click`    | WebdriverIO 文本选择器   |
| ARIA     | `aria/Submit Button`           | 无障碍名称选择器 |
| Test ID  | `[data-testid="submit"]`       | 推荐用于测试      |

有关详细示例和最佳实践，请参阅 [Selectors](/docs/selectors) 文档。

## 移动端选择器 {#mobile-selectors}

移动端选择器通过 Appium 同时适用于 iOS 和 Android 平台。

### Accessibility ID（推荐） {#accessibility-id-recommended}

Accessibility ID 是**最可靠的跨平台选择器**。它们同时适用于 iOS 和 Android，并且在应用更新后依然保持稳定。

```text
# Syntax
~accessibilityId

# Examples
~loginButton
~submitForm
~usernameField
```

:::tip 最佳实践
在可用时，始终优先使用 accessibility ID。它们具有以下优势：
- 跨平台兼容性（iOS + Android）
- 在 UI 变化时保持稳定
- 更好的测试可维护性
- 提升应用的无障碍性
:::

### Android 选择器 {#android-selectors}

#### UiAutomator {#uiautomator}

UiAutomator 选择器在 Android 上功能强大且速度快。

```text
# 按文本
android=new UiSelector().text("Login")

# 按部分文本
android=new UiSelector().textContains("Log")

# 按 Resource ID
android=new UiSelector().resourceId("com.example:id/login_button")

# 按类名
android=new UiSelector().className("android.widget.Button")

# 按描述（无障碍）
android=new UiSelector().description("Login button")

# 组合条件
android=new UiSelector().className("android.widget.Button").text("Login")

# 可滚动容器
android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().text("Item"))
```

#### Resource ID {#resource-id}

Resource ID 可在 Android 上提供稳定的元素标识。

```text
# 完整 Resource ID
id=com.example.app:id/login_button

# 部分 ID（自动推断应用包名）
id=login_button
```

#### XPath（Android） {#xpath-android}

XPath 可在 Android 上使用，但比 UiAutomator 慢。

```text
# 按类和文本
//android.widget.Button[@text='Login']

# 按 Resource ID
//android.widget.EditText[@resource-id='com.example:id/username']

# 按内容描述
//android.widget.ImageButton[@content-desc='Menu']

# 层级结构
//android.widget.LinearLayout/android.widget.Button[1]
```

### iOS 选择器 {#ios-selectors}

#### Predicate String {#predicate-string}

iOS Predicate String 在 iOS 自动化中速度快且功能强大。

```text
# 按 Label
-ios predicate string:label == "Login"

# 按部分 Label
-ios predicate string:label CONTAINS "Log"

# 按 Name
-ios predicate string:name == "loginButton"

# 按类型
-ios predicate string:type == "XCUIElementTypeButton"

# 按值
-ios predicate string:value == "ON"

# 组合条件
-ios predicate string:type == "XCUIElementTypeButton" AND label == "Login"

# 可见性
-ios predicate string:label == "Login" AND visible == 1

# 不区分大小写
-ios predicate string:label ==[c] "login"
```

**Predicate 运算符：**

| 运算符     | 描述        |
| ------------ | ------------------ |
| `==`         | 等于             |
| `!=`         | 不等于         |
| `CONTAINS`   | 包含子字符串 |
| `BEGINSWITH` | 以……开头        |
| `ENDSWITH`   | 以……结尾          |
| `LIKE`       | 通配符匹配     |
| `MATCHES`    | 正则匹配        |
| `AND`        | 逻辑与        |
| `OR`         | 逻辑或         |

#### Class Chain {#class-chain}

iOS Class Chain 提供层级式的元素定位，并具有良好的性能。

```text
# 直接子元素
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# 任意后代元素
-ios class chain:**/XCUIElementTypeButton

# 按索引
-ios class chain:**/XCUIElementTypeCell[3]

# 与 Predicate 组合
-ios class chain:**/XCUIElementTypeButton[`name == "submit" AND visible == 1`]

# 层级结构
-ios class chain:**/XCUIElementTypeTable/XCUIElementTypeCell[`label == "Settings"`]

# 最后一个元素
-ios class chain:**/XCUIElementTypeButton[-1]
```

#### XPath（iOS） {#xpath-ios}

XPath 可在 iOS 上使用，但比 predicate string 慢。

```text
# 按类型和 Label
//XCUIElementTypeButton[@label='Login']

# 按 Name
//XCUIElementTypeTextField[@name='username']

# 按值
//XCUIElementTypeSwitch[@value='1']

# 层级结构
//XCUIElementTypeTable/XCUIElementTypeCell[1]
```

## 跨平台选择器策略 {#cross-platform-selector-strategy}

在编写需要同时在 iOS 和 Android 上运行的测试时，请按以下优先级顺序选择：

### 1. Accessibility ID（最佳） {#1-accessibility-id-best}

```text
# 适用于两个平台
~loginButton
```

### 2. 结合条件逻辑使用平台特定选择器 {#2-platform-specific-with-conditional-logic}

当 accessibility ID 不可用时，使用平台特定的选择器：

**Android：**
```text
android=new UiSelector().text("Login")
```

**iOS：**
```text
-ios predicate string:label == "Login"
```

### 3. XPath（最后手段） {#3-xpath-last-resort}

XPath 适用于两个平台，但元素类型不同：

**Android：**
```text
//android.widget.Button[@text='Login']
```

**iOS：**
```text
//XCUIElementTypeButton[@label='Login']
```

## 元素类型参考 {#element-types-reference}

### Android 元素类型 {#android-element-types}

| 类型                          | 描述      |
| ----------------------------- | ---------------- |
| `android.widget.Button`       | 按钮           |
| `android.widget.EditText`     | 文本输入框       |
| `android.widget.TextView`     | 文本标签       |
| `android.widget.ImageView`    | 图片            |
| `android.widget.ImageButton`  | 图片按钮     |
| `android.widget.CheckBox`     | 复选框         |
| `android.widget.RadioButton`  | 单选按钮     |
| `android.widget.Switch`       | 开关    |
| `android.widget.Spinner`      | 下拉框         |
| `android.widget.ListView`     | 列表视图        |
| `android.widget.RecyclerView` | Recycler 视图    |
| `android.widget.ScrollView`   | 滚动容器 |

### iOS 元素类型 {#ios-element-types}

| 类型                             | 描述     |
| -------------------------------- | --------------- |
| `XCUIElementTypeButton`          | 按钮          |
| `XCUIElementTypeTextField`       | 文本输入框      |
| `XCUIElementTypeSecureTextField` | 密码输入框  |
| `XCUIElementTypeStaticText`      | 文本标签      |
| `XCUIElementTypeImage`           | 图片           |
| `XCUIElementTypeSwitch`          | 开关   |
| `XCUIElementTypeSlider`          | 滑块          |
| `XCUIElementTypePicker`          | 选择器滚轮    |
| `XCUIElementTypeTable`           | 表格视图      |
| `XCUIElementTypeCell`            | 表格单元格      |
| `XCUIElementTypeCollectionView`  | 集合视图 |
| `XCUIElementTypeScrollView`      | 滚动视图     |

## 最佳实践 {#best-practices}

### 推荐做法 {#do}

- **使用 accessibility ID** 以获得稳定的跨平台选择器
- **为 Web 元素添加 data-testid 属性**以便测试
- 当 accessibility ID 不可用时，在 Android 上**使用 resource ID**
- 在 iOS 上**优先使用 predicate string** 而非 XPath
- **保持选择器简单**且具体

### 避免做法 {#dont}

- **避免冗长的 XPath 表达式** - 它们速度慢且脆弱
- **不要依赖索引**来定位动态列表
- 对于本地化应用，**避免使用基于文本的选择器**
- **不要使用绝对 XPath**（从根节点开始）

### 好的与不好的选择器示例 {#examples-of-good-vs-bad-selectors}

```text
# 好 - 稳定的 accessibility ID
~loginButton

# 不好 - 带索引的脆弱 XPath
//div[3]/form/button[2]

# 好 - 带 test ID 的具体 CSS
[data-testid="submit-button"]

# 不好 - 可能会变化的类名
.btn-primary-lg-v2

# 好 - 使用 resource ID 的 UiAutomator
android=new UiSelector().resourceId("com.app:id/submit")

# 不好 - 可能被本地化的文本
android=new UiSelector().text("Submit")
```

## 调试选择器 {#debugging-selectors}

### Web（Chrome DevTools） {#web-chrome-devtools}

1. 打开 Chrome DevTools（F12）
2. 使用 Elements 面板检查元素
3. 右键点击元素 → Copy → Copy selector
4. 在 Console 中测试选择器：`document.querySelector('your-selector')`

### 移动端（Appium Inspector） {#mobile-appium-inspector}

1. 启动 Appium Inspector
2. 连接到正在运行的会话
3. 点击元素查看所有可用属性
4. 使用 "Search for element" 功能测试选择器

### 使用 `get_elements` {#using-get_elements}

在 iOS、Android 和 Electron 会话中，`get_elements` 工具会为每个元素返回多种选择器策略：

```text
Ask: "Get all visible elements on the screen"
```

这会返回带有预生成选择器的元素，您可以直接使用。

#### 高级选项 {#advanced-options}

如需更精细地控制元素发现：

```text
# 获取带坐标的元素，用于布局调试
Get visible elements with includeBounds enabled

# 获取接下来的 20 个元素（分页）
Get visible elements with limit 20 and offset 20

# 包含布局容器以便调试
Get visible elements with includeContainers enabled
```

响应是分页的：一个包含 `total`、`showing`、`hasMore` 和 `elements` 字段的对象，以 TOON 而非 JSON 格式编码。

### 使用 `snapshot`（浏览器） {#using-snapshot-browser}

在浏览器中，`get_elements` 不会列出，因此请使用 `snapshot`。它会以带有 ref 的无障碍树形式返回页面，例如 `button "Save" [ref=e3]`。将 ref 传递给 `click_element`、`set_value` 或 `select_option`，或将多个 ref 传递给 `perform_actions`。

```text
# 可交互元素（默认）
Take a snapshot

# 仅包含 "Save" 的页面部分
Take a snapshot with find "Save"

# 同时包含文本和可交互元素
Take a snapshot with full enabled
```

### 使用 `get_accessibility_tree`（Electron 会话） {#using-get_accessibility_tree-electron-sessions}

`get_accessibility_tree` 仅在 Electron 会话中列出。它按 ARIA 角色进行过滤并支持分页：

```text
# 获取所有具名的无障碍节点
Get accessibility tree

# 仅筛选按钮和链接
Get accessibility tree filtered to button and link roles

# 获取下一页结果
Get accessibility tree with limit 50 and offset 50
```
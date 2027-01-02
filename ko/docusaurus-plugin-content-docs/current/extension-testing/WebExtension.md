---
id: web-extensions
title: 웹 확장 프로그램 테스트
description: "WebdriverIO 세션에서 Chrome 또는 Firefox에 웹 확장 프로그램을 로드하는 방법과 세션 도중 BiDi를 이용한 설치 및 제거 방법을 설명합니다."
---

WebdriverIO는 브라우저를 자동화하기에 이상적인 도구입니다. 웹 확장 프로그램은 브라우저의 일부이므로 동일한 방식으로 자동화할 수 있습니다. 웹 확장 프로그램이 콘텐츠 스크립트를 사용하여 웹사이트에서 JavaScript를 실행하거나 팝업 모달을 제공하는 경우, WebdriverIO를 사용하여 이에 대한 e2e 테스트를 실행할 수 있습니다.

첫 번째 탐색 전에 아래의 capability 설정으로 확장 프로그램을 로드하세요. [WebDriver BiDi](https://w3c.github.io/webdriver-bidi/#module-webExtension) 세션 도중에 확장 프로그램을 설치하고 제거하려면 [`installExtension`](/docs/api/browser/installExtension)과 [`uninstallExtension`](/docs/api/browser/uninstallExtension)을 사용하세요.

## 브라우저에 웹 확장 프로그램 로드하기 {#loading-a-web-extension-into-the-browser}

첫 번째 단계로, 테스트 대상 확장 프로그램을 세션의 일부로 브라우저에 로드해야 합니다. 이 방법은 Chrome과 Firefox에서 다르게 작동합니다.

:::info

이 문서에서는 Safari 웹 확장 프로그램을 다루지 않습니다. Safari의 지원 수준이 크게 뒤처져 있고 사용자 수요도 높지 않기 때문입니다. 또한 Safari에는 WebDriver BiDi 세션이 없으므로 [`installExtension`](/docs/api/browser/installExtension)은 Safari를 지원하지 않습니다. Safari용 웹 확장 프로그램을 개발하고 있다면 [이슈를 등록](https://github.com/webdriverio/webdriverio/issues/new?assignees=&labels=Docs+%F0%9F%93%96%2CNeeds+Triaging+%E2%8F%B3&template=documentation.yml&title=%5B%F0%9F%93%96+Docs%5D%3A+%3Ctitle%3E)하여 이 문서에 Safari 관련 내용을 포함할 수 있도록 협력해 주세요.

:::

### Chrome {#chrome}

Chrome에서 웹 확장 프로그램을 로드하려면 `crx` 파일을 `base64`로 인코딩한 문자열을 제공하거나 웹 확장 프로그램 폴더의 경로를 제공하면 됩니다. 가장 쉬운 방법은 후자로, 다음과 같이 Chrome capabilities를 정의하는 것입니다:

```js wdio.conf.js
import path from 'node:path'
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))

export const config = {
    // ...
    capabilities: [{
        browserName,
        'goog:chromeOptions': {
            // wdio.conf.js가 루트 디렉터리에 있고 컴파일된
            // 웹 확장 프로그램 파일이 `./dist` 폴더에 있다고 가정합니다
            args: [`--load-extension=${path.join(__dirname, '..', '..', 'dist')}`]
        }
    }]
}
```

:::info

Brave, Edge 또는 Opera처럼 Chrome이 아닌 다른 브라우저를 자동화하는 경우, 브라우저 옵션은 위 예제와 일치할 가능성이 높으며 `ms:edgeOptions`처럼 다른 capability 이름만 사용하면 됩니다.

:::

[crx](https://www.npmjs.com/package/crx) NPM 패키지 등을 사용하여 확장 프로그램을 `.crx` 파일로 컴파일하는 경우, 다음과 같이 번들된 확장 프로그램을 주입할 수도 있습니다:

```js wdio.conf.js
import path from 'node:path'
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))
const extPath = path.join(__dirname, `web-extension-chrome.crx`)
const chromeExtension = (await fs.readFile(extPath)).toString('base64')

export const config = {
    // ...
    capabilities: [{
        browserName,
        'goog:chromeOptions': {
            extensions: [chromeExtension]
        }
    }]
}
```

### Firefox {#firefox}

확장 프로그램이 포함된 Firefox 프로필을 만들려면 [Firefox Profile Service](/docs/firefox-profile-service)를 사용하여 세션을 적절히 설정할 수 있습니다. 하지만 로컬에서 개발한 확장 프로그램이 서명 문제로 인해 로드되지 않는 문제가 발생할 수 있습니다. 이 경우 `before` 훅에서 [`installAddOn`](/docs/api/gecko#installaddon) 명령을 통해 확장 프로그램을 로드할 수도 있습니다. 예:

```js wdio.conf.js
import path from 'node:path'
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))
const extensionPath = path.resolve(__dirname, `web-extension.xpi`)

export const config = {
    // ...
    before: async (capabilities) => {
        const browserName = (capabilities as WebdriverIO.Capabilities).browserName
        if (browserName === 'firefox') {
            const extension = await fs.readFile(extensionPath)
            await browser.installAddOn(extension.toString('base64'), true)
        }
    }
}
```

`.xpi` 파일을 생성하려면 [`web-ext`](https://www.npmjs.com/package/web-ext) NPM 패키지를 사용하는 것을 권장합니다. 다음 예제 명령으로 확장 프로그램을 번들링할 수 있습니다:

```sh
npx web-ext build -s dist/ -a . -n web-extension-firefox.xpi
```

## 세션 도중 확장 프로그램 설치하기 {#install-an-extension-during-the-session}

v10부터 [`browser.installExtension`](/docs/api/browser/installExtension)과 [`browser.uninstallExtension`](/docs/api/browser/uninstallExtension)은 WebDriver BiDi 세션 도중에 웹 확장 프로그램을 설치하고 해당 id를 반환합니다. 브라우저 실행 시점에 확장 프로그램이 존재하면 안 되는 경우, 또는 하나의 테스트에서 확장 프로그램을 설치하고, 실행해 보고, 제거하는 경우에 사용하세요.

첫 번째 탐색 전에 확장 프로그램을 로드하는 방법으로는 위의 capability 설정과 `installAddOn`이 그대로 유효합니다. `installExtension`이 이를 대체하지는 않습니다. [스펙 페이로드](https://w3c.github.io/webdriver-bidi/#command-webExtension-install)를 직접 구성하고 싶을 때는 `browser.webExtensionInstall`과 `browser.webExtensionUninstall`을 계속 사용할 수 있습니다.

```ts title="test/specs/extension.e2e.ts"
import path from 'node:path'
import url from 'node:url'
import { browser, expect } from '@wdio/globals'

const extensionPath = path.resolve(
    path.dirname(url.fileURLToPath(import.meta.url)),
    '../../dist'
)

describe('web extension', () => {
    it('installs and removes the extension', async () => {
        const extensionId = await browser.installExtension(extensionPath)
        expect(extensionId).not.toEqual('')

        await browser.url('https://webdriver.io')
        await browser.uninstallExtension(extensionId)
    })
})
```

`installExtension`은 세 가지 입력을 받습니다:

| 입력 | 브라우저로 전송되는 페이로드 |
| --- | --- |
| 디렉터리 경로 | `path.resolve` 후 `{ type: 'path', path }`. 브라우저가 해당 디렉터리를 읽을 수 있어야 합니다. |
| `.zip`, `.xpi` 또는 `.crx` 경로 | `path.resolve` 후 `{ type: 'archivePath', path }`. |
| `{ base64: string }` | `{ type: 'base64', value }`. 아카이브 바이트입니다. 그 외의 객체는 거부됩니다. |

문자열 경로는 항상 테스트 러너에서 해석됩니다. 원격 세션(`localhost`, `127.0.0.1`, `::1` 이외의 호스트 이름이거나 클라우드 `user` 및 `key`를 사용하는 경우)에서는 해당 경로가 브라우저 머신상의 경로가 아닙니다. 이 경우 명령은 아카이브를 읽거나 디렉터리를 메모리에서 zip으로 압축한 뒤 `base64`로 전송합니다. 로컬과 원격 여부에 따라 직접 분기 처리할 필요는 없습니다. 로컬 세션은 `path` 또는 `archivePath`를 전송하며 바이트를 읽지 않습니다.

디렉터리는 확장 프로그램의 루트, 즉 `manifest.json`이 포함된 폴더를 가리키도록 지정하세요.

세션은 WebDriver BiDi를 사용해야 합니다. 클래식 세션에서는 `installExtension requires a WebDriver BiDi session (webExtension.install)` 오류가 발생합니다. BiDi는 구현하지만 이 모듈은 구현하지 않은 브라우저에서는 `unsupported operation`(모듈이 없는 경우에는 `unknown command`)으로 명령이 실패합니다. 잘못된 아카이브는 `invalid web extension`으로 실패합니다. 브라우저가 알지 못하는 id를 제거하려고 하면 `no such web extension`으로 실패합니다.

`uninstallExtension`은 `installExtension`이 반환한 id 문자열을 인자로 받습니다.

### Chromium {#chromium}

Chrome과 Edge는 `webExtension.install`을 구현하지만, `--enable-unsafe-extension-debugging` 및 `--remote-debugging-pipe`와 함께 브라우저를 시작하기 전까지는 비활성화되어 있습니다. Chrome 136 이상에서는 `--remote-debugging-pipe`가 설정된 경우 `--user-data-dir`도 필요합니다. 이러한 인자가 없으면 명령은 `unknown error - Method not available`로 실패합니다.

`--remote-debugging-pipe`는 드라이버와 브라우저 간의 파이프입니다. BiDi 세션은 여전히 `webSocketUrl`을 사용합니다.

```ts title="wdio.conf.ts"
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wdio-chrome-'))

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
            args: [
                '--enable-unsafe-extension-debugging',
                '--remote-debugging-pipe',
                `--user-data-dir=${userDataDir}`
            ]
        }
    }]
}
```

Edge의 경우 `ms:edgeOptions`를 사용하세요. Firefox는 일반 BiDi 세션에서 확장 프로그램을 로드하므로 이러한 인자가 필요하지 않습니다.

## 팁과 요령 {#tips--tricks}

다음 섹션에는 웹 확장 프로그램을 테스트할 때 도움이 될 수 있는 유용한 팁과 요령이 담겨 있습니다.

### Chrome에서 팝업 모달 테스트하기 {#test-popup-modal-in-chrome}

[확장 프로그램 매니페스트](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/browser_action)에 `default_popup` 브라우저 액션 항목을 정의한 경우, 브라우저 상단 바의 확장 프로그램 아이콘을 클릭하는 방식은 작동하지 않으므로 해당 HTML 페이지를 직접 테스트할 수 있습니다. 대신 팝업 html 파일을 직접 열어야 합니다.

Chrome에서는 확장 프로그램 ID를 가져온 다음 `browser.url('...')`을 통해 팝업 페이지를 열면 됩니다. 해당 페이지에서의 동작은 팝업 내에서의 동작과 동일합니다. 이를 위해 다음과 같은 커스텀 명령을 작성하는 것을 권장합니다:

```ts customCommand.ts
export async function openExtensionPopup (this: WebdriverIO.Browser, extensionName: string, popupUrl = 'index.html') {
  if ((this.capabilities as WebdriverIO.Capabilities).browserName !== 'chrome') {
    throw new Error('This command only works with Chrome')
  }
  await this.url('chrome://extensions/')

  const extensions = await this.$$('extensions-item')
  const extension = await extensions.find(async (ext) => (
    await ext.$('#name').getText()) === extensionName
  )

  if (!extension) {
    const installedExtensions = await extensions.map((ext) => ext.$('#name').getText())
    throw new Error(`Couldn't find extension "${extensionName}", available installed extensions are "${installedExtensions.join('", "')}"`)
  }

  const extId = await extension.getAttribute('id')
  await this.url(`chrome-extension://${extId}/popup/${popupUrl}`)
}

declare global {
  namespace WebdriverIO {
      interface Browser {
        openExtensionPopup: typeof openExtensionPopup
      }
  }
}
```

`wdio.conf.js`에서 이 파일을 가져와 `before` 훅에서 커스텀 명령을 등록할 수 있습니다. 예:

```ts wdio.conf.ts
import { browser } from '@wdio/globals'

import { openExtensionPopup } from './support/customCommands'

export const config: WebdriverIO.Config = {
  // ...
  before: () => {
    browser.addCommand('openExtensionPopup', openExtensionPopup)
  }
}
```

이제 테스트에서 다음과 같이 팝업 페이지에 접근할 수 있습니다:

```ts
await browser.openExtensionPopup('My Web Extension')
```
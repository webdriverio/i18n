---
id: wdio-gmail-service
title: ஜிமெயில் சேவை
custom_edit_url: https://github.com/webdriverio-community/wdio-gmail-service/edit/main/README.md
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

> wdio-gmail-service is a 3rd party package, for more information please see [GitHub](https://github.com/webdriverio-community/wdio-gmail-service) | [npm](https://www.npmjs.com/package/wdio-gmail-service)

A WebdriverIO plugin to fetch e-mails from Google Mail using [Gmail Tester](https://github.com/levz0r/gmail-tester).

## Installation {#installation}

The easiest way is to keep `wdio-gmail-service` as a `devDependency` in your package.json.

```json
{
  "devDependencies": {
    "wdio-gmail-service": "^2.0.0"
  }
}
```

You can simply do it by:

```sh
npm install wdio-gmail-service --save-dev
```

## Usage {#usage}

### Gmail Authentication {#gmail-authentication}

You'll need to follow the instructions at [Gmail Tester](https://github.com/levz0r/gmail-tester) to create the `credentials.json` (the OAuth2 Authentication file) and `token.json` (the OAuth2 token).

### Configuration {#configuration}

Add the service by adding `gmail` to the service list, e.g.:

```js
// wdio.conf.js
import path from 'path'

export const config = {
    // ...
    services: [['gmail', {
        credentialsJsonPath: path.join(process.cwd(), './credentials.json'),
        tokenJsonPath: join(process.cwd(), './token.json'),
        intervalSec: 10,
        timeoutSec: 60
    }]]
    // ...
};
```

## Service Options {#service-options}

### credentialsJsonPath {#credentials}
Absolute path to a credentials JSON file.

Type: `string`

Required: `true`

### tokenJsonPath {#token}
Absolute path to a token JSON file.

Type: `string`

Required: `true`

### intervalSec {#intervalsec}
The interval between Gmail inbox checks.

Type: `number`

Default: `10`

Required: `false`

### timeoutSec {#timeoutsec}
The maximum time to wait for finding the email for the given filters.

Type: `number`

Default: `60`

Required: `false`


## Writing tests {#writing-tests}

In your WebdriverIO test, you can now check if an email was received.

```js
describe('Example', () => {
    it('Should check email', () => {
        // perform some actions that will send an email to setup gmail account
        const emails = await browser.checkInbox({ from: 'AccountSupport@ubi.com', subject: 'Ubisoft Password Change Request' });
        expect(emails[0].body.html).toContain('https://account-uplay.ubi.com/en-GB/action/change-password?genomeid=')
    })
})
```

## `checkInbox` parameters {#checkinbox-parameters}

The command parameters require at least one of `from`, `to`, or `subject`:

### `from` {#from}
Filter on the email address of the receiver.

Type: `String`

### `to` {#to}
Filter on the email address of the sender.

Type: `String`

### `subject` {#subject}
Filter on the subject of the email.

Type: `String`

### `includeBody` {#includebody}
Set to true to fetch decoded email bodies.

Type: `boolean`

### `includeAttachments` {#includeattachments}
Set to true to fetch the base64-encoded email attachments.

Type: `boolean`

### `before` {#before}
Filter messages received before the specified date.

Type: `Date`

### `after` {#after}
Filter messages received after the specified date.

Type: `Date`

### `label` {#label}
The default label is 'INBOX', but can be changed to 'SPAM', 'TRASH' or a custom label. For a full list of built-in labels, see https://developers.google.com/gmail/api/guides/labels?hl=en

Type: `String`

---

For more information on WebdriverIO see the [homepage](https://webdriver.io).
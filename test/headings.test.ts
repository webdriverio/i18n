import { test } from 'node:test'
import assert from 'node:assert/strict'

import { addHeadingIds, copyHeadingIds, headingIds } from '../src/headings.js'

const page = (...body: string[]) => ['---', 'title: Page', '---', '', ...body, ''].join('\n')

// expected ids: what Docusaurus 3.10 gives (remark headings plugin), checked on all
// 469 English and 6084 translated pages of the site
test('headingIds gives the Docusaurus ids', () => {
    assert.deepEqual(headingIds(page(
        '# Title',
        '## Custom Selector Strategies',
        '## Custom Selector Strategies',
        '### `browser.url()` and [links](/docs/api)',
        '### :page_facing_up: License',
        '### File Paths (appium:app)',
        '## Already set {#my-id}',
        '```md',
        '## not a heading',
        '```',
        'Setext heading',
        '--------------',
    )), [
        'title',
        'custom-selector-strategies',
        'custom-selector-strategies-1',
        'browserurl-and-links',
        'page_facing_up-license',
        'file-paths-appium',
        'my-id',
        'setext-heading',
    ])
})

test('addHeadingIds writes the ids, except on h1 and setext headings', () => {
    assert.equal(addHeadingIds(page(
        '# Title',
        '## Setup',
        '## Setup',
        '## Kept {#kept}',
        'Setext',
        '------',
    )), page(
        '# Title',
        '## Setup {#setup}',
        '## Setup {#setup-1}',
        '## Kept {#kept}',
        'Setext',
        '------',
    ))
})

test('copyHeadingIds gives the translated headings the English ids', () => {
    const english = page('# Install', '## Custom Selector Strategies', '### Usage')
    // the model translated one id and left out the other
    const translated = page('# Installation', '## Benutzerdefinierte Selektoren {#benutzerdefinierte-selektoren}', '### Verwendung')
    assert.equal(copyHeadingIds(english, translated), page(
        '# Installation',
        '## Benutzerdefinierte Selektoren {#custom-selector-strategies}',
        '### Verwendung {#usage}',
    ))
})

test('copyHeadingIds fails when the translation has other headings', () => {
    const english = page('## One', '## Two')
    assert.throws(() => copyHeadingIds(english, page('## Eins')), /Translation has 1 headings, the English page has 2/)
    assert.throws(() => copyHeadingIds(english, page('## Eins', '### Zwei')), /heading 2 is level 3, the English one is level 2/)
})

test('copyHeadingIds gives same-page links the English ids', () => {
    const english = page('## Configuration', 'See [Configuration](#configuration) and [API](/docs/api#configuration).')
    // the model translated the link fragment as the heading
    const translated = page('## Konfiguration', 'Siehe [Konfiguration](#konfiguration), [Konfiguration](#configuration) und [API](/docs/api#konfiguration).')
    assert.equal(copyHeadingIds(english, translated), page(
        '## Konfiguration {#configuration}',
        // a link to another page is not changed: its ids are not known here
        'Siehe [Konfiguration](#configuration), [Konfiguration](#configuration) und [API](/docs/api#konfiguration).',
    ))
})

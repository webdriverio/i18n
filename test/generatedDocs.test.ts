import { test } from 'node:test'
import assert from 'node:assert/strict'

process.env.ANTHROPIC_API_KEY ??= 'test'

const { normalizeGeneratedDoc } = await import('../src/download.js')
const { LANGUAGES_TO_TRANSLATE, selectLanguages } = await import('../src/constants.js')

test('normalizeGeneratedDoc removes the build time, so a page is not translated again each night', () => {
    const page = [
        '---', 'id: webdriverBidi', '---', '',
        ':::', '',
        'Last Updated: Sat Jan 02 2027 10:09:44 GMT-0500 (Eastern Standard Time)', '',
        '---', '## session.status',
    ].join('\n')
    const expected = [
        '---', 'id: webdriverBidi', '---', '',
        ':::', '',
        '---', '## session.status',
    ].join('\n')
    assert.equal(normalizeGeneratedDoc(page), expected)
})

test('normalizeGeneratedDoc keeps a page without a build time', () => {
    const page = '---\nid: url\n---\n\nOpens a URL. Last Updated: is text here, not a line start.\n'
    assert.equal(normalizeGeneratedDoc(page), page)
})

test('selectLanguages gives every language when the value is empty', () => {
    assert.deepEqual(selectLanguages(undefined), Object.keys(LANGUAGES_TO_TRANSLATE))
    assert.deepEqual(selectLanguages(' '), Object.keys(LANGUAGES_TO_TRANSLATE))
})

test('selectLanguages gives the listed languages in the usual order', () => {
    assert.deepEqual(selectLanguages('fa, ar ,de'), ['ar', 'de', 'fa'])
})

test('selectLanguages refuses an unknown language', () => {
    assert.throws(() => selectLanguages('de,xx'), /unknown language "xx"/)
})

import { test } from 'node:test'
import assert from 'node:assert/strict'

process.env.ANTHROPIC_API_KEY ??= 'test'

const { sanitizeMarkdown, validateFrontmatter } = await import('../src/translate.js')

test('sanitizeMarkdown removes LLM preamble and preserves valid frontmatter', () => {
    const raw = [
        "I'll translate the Markdown content from English to German as requested:",
        '',
        '---',
        'id: testmuai',
        'title: TestMu AI Barrierefreiheitstests',
        'description: "Aktivieren Sie TestMu AI Barrierefreiheitstests in Ihrer WebdriverIO-Suite."',
        '---',
        '',
        '# TestMu AI Barrierefreiheitstests',
    ].join('\n')

    const result = sanitizeMarkdown(raw)
    assert.equal(
        result,
        [
            '---',
            'id: testmuai',
            'title: "TestMu AI Barrierefreiheitstests"',
            'description: "Aktivieren Sie TestMu AI Barrierefreiheitstests in Ihrer WebdriverIO-Suite."',
            '---',
            '',
            '# TestMu AI Barrierefreiheitstests',
        ].join('\n')
    )
})

test('sanitizeMarkdown drops empty or null description lines from frontmatter', () => {
    for (const emptyDesc of ['description:', 'description: ', 'description: null', 'description: ~', 'description: ""', "description: ''"]) {
        const raw = [
            '---',
            'id: testmuai',
            'title: Test di Accessibilità TestMu AI (Precedentemente LambdaTest)',
            emptyDesc,
            '---',
            '',
            '# Body',
        ].join('\n')

        const result = sanitizeMarkdown(raw)
        assert.equal(
            result,
            [
                '---',
                'id: testmuai',
                'title: "Test di Accessibilità TestMu AI (Precedentemente LambdaTest)"',
                '---',
                '',
                '# Body',
            ].join('\n')
        )
    }
})

test('sanitizeMarkdown throws when frontmatter is missing or unclosed', () => {
    assert.throws(
        () => sanitizeMarkdown('`'),
        /missing a valid frontmatter block/
    )
    assert.throws(
        () => sanitizeMarkdown('---\nid: foo\ntitle: bar\n# No closing delimiter'),
        /missing a valid frontmatter block/
    )
    assert.throws(
        () => sanitizeMarkdown('---\ndescription: only description\n---\n# Missing id and title'),
        /missing required "id" or "title" field/
    )
})

const frontmatterOf = (lines: string[]) => sanitizeMarkdown(['---', 'id: ai-steps', ...lines, '---', '', '# Body'].join('\n'))
    .split('\n').slice(1, -3)

test('sanitizeMarkdown quotes a translated value that starts with a YAML indicator', () => {
    assert.deepEqual(
        frontmatterOf(['title: AI स्टेप्स', 'description: @wdio/ai-service का उपयोग करके browser.act()']),
        ['id: ai-steps', 'title: "AI स्टेप्स"', 'description: "@wdio/ai-service का उपयोग करके browser.act()"']
    )
})

test('sanitizeMarkdown quotes a translated value that contains ": "', () => {
    assert.deepEqual(
        frontmatterOf(['title: Why', 'description: Lo que distingue a WebdriverIO: una API para cada plataforma']),
        ['id: ai-steps', 'title: "Why"', 'description: "Lo que distingue a WebdriverIO: una API para cada plataforma"']
    )
})

test('sanitizeMarkdown keeps a valid double-quoted value and fixes unescaped inner quotes', () => {
    assert.deepEqual(
        frontmatterOf(['title: "Ein \\"Titel\\""', 'description: "Nutzen Sie "act" und "extract""']),
        ['id: ai-steps', 'title: "Ein \\"Titel\\""', 'description: "Nutzen Sie \\"act\\" und \\"extract\\""']
    )
})

test('sanitizeMarkdown turns a single-quoted value into a double-quoted one', () => {
    assert.deepEqual(
        frontmatterOf(["title: 'L''agent: WebdriverIO'", "sidebar_label: 'Étapes IA'"]),
        ['id: ai-steps', 'title: "L\'agent: WebdriverIO"', 'sidebar_label: "Étapes IA"']
    )
})

test('sanitizeMarkdown keeps fields it does not translate and block values', () => {
    assert.deepEqual(
        frontmatterOf(['title: Steps', 'custom_edit_url: https://github.com/webdriverio/webdriverio/edit/main/README.md', 'description: >', '  folded text: here']),
        ['id: ai-steps', 'title: "Steps"', 'custom_edit_url: https://github.com/webdriverio/webdriverio/edit/main/README.md', 'description: >', '  folded text: here']
    )
})

test('validateFrontmatter rejects empty or null frontmatter fields', () => {
    assert.throws(
        () => validateFrontmatter('---\nid: testmuai\ntitle: Test\ndescription: null\n---\n\n# Body', 'it/LambdaTest.md'),
        /empty or null "description" field in it\/LambdaTest\.md/
    )
    assert.throws(
        () => validateFrontmatter('---\nid: testmuai\ntitle: \n---\n\n# Body', 'ru/LambdaTest.md'),
        /empty or null "title" field in ru\/LambdaTest\.md/
    )
})

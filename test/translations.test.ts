// Checks the translated files in the repository, not the code: the translate
// job runs it before it pushes (npm run test:translations).
import { test } from 'node:test'
import fs from 'node:fs/promises'
import path from 'node:path'

process.env.ANTHROPIC_API_KEY ??= 'test'

const { validateFrontmatter } = await import('../src/translate.js')
const { LANGUAGES_TO_TRANSLATE, ROOT_DIR } = await import('../src/constants.js')

test('all translated Markdown files have valid frontmatter without empty descriptions', async () => {
    for (const language of Object.keys(LANGUAGES_TO_TRANSLATE)) {
        const langDir = path.join(ROOT_DIR, language)
        const entries = await fs.readdir(langDir, { withFileTypes: true, recursive: true })
        for (const entry of entries) {
            if (!entry.isFile() || !entry.name.endsWith('.md')) {
                continue
            }
            const fullPath = path.join(entry.parentPath, entry.name)
            const relPath = path.relative(ROOT_DIR, fullPath)
            const content = await fs.readFile(fullPath, 'utf-8')
            validateFrontmatter(content, relPath)
        }
    }
})

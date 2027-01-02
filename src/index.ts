import fs from 'node:fs/promises'
import path from 'node:path'

import { downloadDocs, fetchGeneratedDocs } from './download.js'
import { translate } from './translate.js'
import { ROOT_DIR, selectLanguages } from './constants.js'

// some files were not translated: the translated files are still good to commit
const SOME_FILES_FAILED_EXIT_CODE = 2

async function main() {
    // fail on an unknown language before the downloads
    selectLanguages(process.env.LANGUAGES)
    // start empty: a download only adds files, so removed pages stayed in en/
    await fs.rm(path.join(ROOT_DIR, 'en'), { recursive: true, force: true })
    await downloadDocs('website/i18n/en', 'main', 'en');
    await downloadDocs('website/docs', 'main', 'en/docusaurus-plugin-content-docs/current');
    await downloadDocs('website/community', 'main', 'en/docusaurus-plugin-content-docs-community/current');
    await fetchGeneratedDocs()

    /**
     * Translate one language at a time to avoid rate limiting
     */
    let failed = 0
    for (const language of selectLanguages(process.env.LANGUAGES)) {
        failed += await translate(language);
    }
    if (failed > 0) {
        console.error(`${failed} files were not translated, see "Error translating file" above`)
        process.exitCode = SOME_FILES_FAILED_EXIT_CODE
    }
}

// Check if this file is being run directly
const isMainModule = import.meta.url === `file://${process.argv[1]}`
if (isMainModule) {
    await main()
}

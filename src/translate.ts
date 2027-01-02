import url from 'node:url'
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

import Anthropic from '@anthropic-ai/sdk'
import dotenv from 'dotenv';

import { createClient } from './client.js';
import { Processor } from './processor.js';
import { addHeadingIds, copyHeadingIds } from './headings.js';
import { walkThroughTranslationFiles } from './utils.js';
import cache from './cache.json' with { type: 'json' };
import { LANGUAGES_TO_TRANSLATE, ROOT_DIR, DOCUMENT_LABELS, TRANSLATION_INSTRUCTIONS, TRANSLATABLE_EXTENSIONS, DocumentType } from './constants.js';

// Load environment variables
dotenv.config();

// Cache file path
const model = 'claude-opus-5-5'
// I18N_CACHE_FILE: another cache file, for tests
const CACHE_FILE_PATH = process.env.I18N_CACHE_FILE ?? path.join(ROOT_DIR, 'src', 'cache.json');
const CONTENT_SEPARATOR = '---'
const FRONTMATTER_REGEX = /^---\r?\n([\s\S]*?)\r?\n---(?=\r?\n|$)/m
const EMPTY_DESCRIPTION_REGEX = /^\s*description\s*:\s*(?:null|~|""|'')?\s*$/i
const EMPTY_FRONTMATTER_FIELD_REGEX = /^\s*(id|title|description|sidebar_label|custom_edit_url)\s*:\s*(?:null|~|""|'')?\s*$/m
const REQUIRED_FRONTMATTER_KEY_REGEX = /^\s*(?:id|title)\s*:\s*\S+/m
// the translated fields: a translation can start with a YAML indicator (@, `, …) or
// contain ": ", which is not valid YAML without quotes (es WhyWebdriverIO, hi AISteps)
const TRANSLATED_FIELD_REGEX = /^(title|description|sidebar_label):[ \t]*(.*?)[ \t]*$/
const MAX_TOKENS = 128 * 1000
// I18N_BATCH_CHECK_INTERVAL: a shorter interval, for tests
const BATCH_CHECK_INTERVAL = Number(process.env.I18N_BATCH_CHECK_INTERVAL ?? 5000) // 5 seconds
// permanent errors in a row before a batch fails: one can be short, for example just after create
const MAX_PERMANENT_ERRORS = 3

interface CacheEntry {
    hash: string
    languages: string[]
}

const translationCache = cache as Record<string, CacheEntry>;
const batchStatuses = new Map<string, {
    resolve: (value: void) => void,
    reject: (reason?: any) => void,
    promise: Promise<void>,
    resolved: boolean,
    permanentErrors: number
}>()

const client = createClient()

/**
 * update the cache
 * @param cacheKey - the key of the cache
 * @param contentShasum - the shasum of the content
 * @param language - the language to translate to
 */
async function writeCacheEntry(cacheKey: string, contentShasum: string, language: string) {
    // read again for the earlier updates (queued in this process only)
    const cacheFile = await fs.readFile(CACHE_FILE_PATH, 'utf-8');
    const cache = JSON.parse(cacheFile) as Record<string, CacheEntry>;
    const entry = cache[cacheKey] as CacheEntry | undefined;
    // a new version of the page needs new translations
    const languages = entry?.hash === contentShasum ? entry.languages : [];
    cache[cacheKey] = {
        hash: contentShasum,
        languages: Array.from(new Set([...languages, language]))
    } as CacheEntry;
    await fs.writeFile(CACHE_FILE_PATH, JSON.stringify(cache, null, 2), 'utf-8');
}

// one update at a time: parallel updates lost entries and broke the file
let cacheUpdates: Promise<void> = Promise.resolve()
export function updateCache(cacheKey: string, contentShasum: string, language: string) {
    const update = cacheUpdates.then(() => writeCacheEntry(cacheKey, contentShasum, language))
    // a failed update does not stop the next ones
    cacheUpdates = update.catch(() => {})
    return update
}

// Calculate SHA-256 hash of content
function calculateShasum(content: string): string {
    return crypto.createHash('sha256').update(content).digest('hex');
}

/**
 * Strip any LLM preamble before the frontmatter, drop empty/null description
 * lines, and validate the resulting frontmatter block.
 */
export function sanitizeMarkdown(text: string): string {
    const match = FRONTMATTER_REGEX.exec(text)
    if (!match || match.index === undefined) {
        throw new Error('Translated Markdown is missing a valid frontmatter block')
    }

    const cleanedFrontmatterLines = match[1]
        .split(/\r?\n/)
        .filter((line) => !EMPTY_DESCRIPTION_REGEX.test(line))
        .map(quoteTranslatedField)

    const restOfDocument = text.slice(match.index + match[0].length)
    const normalized = [
        CONTENT_SEPARATOR,
        ...cleanedFrontmatterLines,
        CONTENT_SEPARATOR,
    ].join('\n') + restOfDocument

    validateFrontmatter(normalized)
    return normalized
}

/**
 * Write a one-line translated field (title, description, sidebar_label) as a
 * double-quoted YAML string, so the translated text is always valid YAML.
 * A JSON string is a valid YAML double-quoted string.
 */
function quoteTranslatedField(line: string): string {
    const match = TRANSLATED_FIELD_REGEX.exec(line)
    // a block value (">", "|") continues on the next lines: keep it
    if (!match || !match[2] || /^[>|]/.test(match[2])) {
        return line
    }
    const [, key, value] = match
    return `${key}: ${JSON.stringify(unquote(value))}`
}

function unquote(value: string): string {
    if (value.length >= 2 && value.startsWith('"') && value.endsWith('"')) {
        try {
            return JSON.parse(value) as string
        } catch {
            // inner quotes without a backslash: take the text between the outer quotes
            return value.slice(1, -1)
        }
    }
    if (value.length >= 2 && value.startsWith("'") && value.endsWith("'")) {
        return value.slice(1, -1).replaceAll("''", "'")
    }
    return value
}

/**
 * Validate that a Markdown document starts with a frontmatter block and has no
 * empty or null frontmatter fields (such as `description:` or `description: null`).
 */
export function validateFrontmatter(markdown: string, filePath?: string): void {
    const location = filePath ? ` in ${filePath}` : ''
    if (!markdown.startsWith(`${CONTENT_SEPARATOR}\n`) && !markdown.startsWith(`${CONTENT_SEPARATOR}\r\n`)) {
        throw new Error(`Markdown does not start with frontmatter${location}`)
    }

    const match = FRONTMATTER_REGEX.exec(markdown)
    if (!match || match.index !== 0) {
        throw new Error(`Markdown has an unclosed frontmatter block${location}`)
    }

    const frontmatter = match[1]
    if (!REQUIRED_FRONTMATTER_KEY_REGEX.test(frontmatter)) {
        throw new Error(`Frontmatter is missing required "id" or "title" field${location}`)
    }

    const emptyFieldMatch = EMPTY_FRONTMATTER_FIELD_REGEX.exec(frontmatter)
    if (emptyFieldMatch) {
        throw new Error(`Frontmatter contains an empty or null "${emptyFieldMatch[1]}" field${location}`)
    }
}

/**
 * Translate the docs for a given language
 * @param language - The language to translate to
 * @returns the number of files that were not translated
 */
export async function translate(language: string): Promise<number> {
    console.log(`Translating docs for ${language}`);
    const processor = new Processor(25)
    let failed = 0

    /**
     * walk through the translation files and process them
     */
    await walkThroughTranslationFiles(language, {
        onFile: async (sourcePath, targetPath) => {
            processor.process(async () => {
                if (!await translateFile(sourcePath, targetPath, language)) {
                    failed++
                }
            })
        }
    })

    await processor.waitForResolved()
    clearInterval(batchCheckIntervalId)
    batchCheckIntervalId = undefined
    batchStatuses.clear()
    console.log(`Translation to ${language} completed!`);
    return failed
}

/**
 * @returns false when the file was not translated: the error is logged, and the next run tries again
 */
export async function translateFile(sourcePath: string, targetPath: string, language: string): Promise<boolean> {
    const extension = path.extname(sourcePath);
    if (!TRANSLATABLE_EXTENSIONS.includes(extension)) {
        await fs.mkdir(path.dirname(targetPath), { recursive: true });
        await fs.copyFile(sourcePath, targetPath);
        console.log(`Copied non-translatable file: ${path.basename(sourcePath)}`);
        return true;
    }

    try {
        console.log(`Processing ${sourcePath} for ${language}...`);

        // Read the markdown content
        const content = await fs.readFile(sourcePath, 'utf-8');

        // Calculate the shasum of the source content
        const contentShasum = calculateShasum(content);

        // Create a relative path as the cache key to make it more portable
        const cacheKey = path.relative(ROOT_DIR, sourcePath);
        const needToTranslate = await checkNeedToTranslate(cacheKey, targetPath, content, language);
        if (!needToTranslate) {
            console.log(`Skipping translation for ${sourcePath} - content unchanged`);
            return true;
        }

        // Translate the body content using Anthropic
        const isMarkdown = extension === '.md'
        // the English heading ids go with the page, and the translation keeps them (#97)
        const translation = await translateContent(isMarkdown ? addHeadingIds(content) : content, language, extension);
        // throws when the translation has not the same headings as the English page
        const translatedContent = isMarkdown ? copyHeadingIds(content, translation) : translation;

        // Write the translated content to the target file
        await fs.mkdir(path.dirname(targetPath), { recursive: true });
        await fs.writeFile(targetPath, translatedContent, 'utf-8');

        // Save the updated cache
        await updateCache(cacheKey, contentShasum, language);

        console.log(`Successfully translated ${path.basename(sourcePath)} to ${language}`);
        return true;
    } catch (error) {
        console.error(`Error translating file ${sourcePath}:`, (error as Error).message);
        return false;
    }
}

export async function translateContent(content: string, language: string, extension: string): Promise<string> {
    try {
        const { input_tokens } = await client.messages.countTokens({
            messages: getMessages(language, content, extension),
            model,
        })

        const contentShasum = calculateShasum(content);
        let sections = [content]
        if (input_tokens > MAX_TOKENS) {
            const [nl, frontmatter, firstHeading, ...otherSections] = content.split(CONTENT_SEPARATOR)
            sections = [
                [nl, frontmatter, firstHeading].join(CONTENT_SEPARATOR),
                ...otherSections
            ]
            console.log(`Translating ${sections.length} sections`)
        }

        const batch = await client.beta.messages.batches.create({
            requests: sections.map((section, i) => ({
                /**
                 * batch ids are limited to 64 characters
                 */
                custom_id: getBatchId(language, contentShasum, i),
                params: {
                    model,
                    max_tokens: MAX_TOKENS,
                    output_config: { effort: 'medium' },
                    messages: getMessages(language, section, extension),
                },
            }))
        })
        console.log(`Batch created: ${batch.id}, waiting for it to finish...`)
        await waitForBatchToFinish(batch.id)
        const chunks = await client.beta.messages.batches.results(batch.id)
        let text = ''
        for await (const chunk of chunks) {
            if (chunk.result.type !== 'succeeded') {
                throw new Error(`Batch ${batch.id} failed: ${JSON.stringify(chunk.result, null, 2)}`)
            }
            /**
             * don't write empty or truncated translations
             */
            const { stop_reason, stop_details } = chunk.result.message
            if (stop_reason === 'refusal' || stop_reason === 'max_tokens') {
                throw new Error(`Batch ${batch.id} stopped with "${stop_reason}": ${JSON.stringify(stop_details)}`)
            }
            text += chunk.result.message.content
                .filter((c) => c.type === 'text')
                .map((c) => c.text)
                .join('')
        }

        /**
         * Remove anything that the LLM prepends to the frontmatter,
         * e.g. "I'll translate the Markdown content from English to German as requested:",
         * drop empty/null description lines, and validate the frontmatter block.
         */
        if (extension === DocumentType.MARKDOWN) {
            return sanitizeMarkdown(text)
        }

        try {
            return JSON.stringify(JSON.parse(
                text[0] !== '{'
                    ? text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)
                    : text
            ), null, 2)
        } catch (error) {
            console.error('Error parsing JSON:', error, `\n\n${text}`);
            throw error;
        }
    } catch (error) {
        console.error('Error calling Anthropic API:', error);
        throw error;
    }
}

/**
 * Check if the file needs to be translated
 * @param sourcePath - The path to the source file
 * @param targetPath - The path to the target file
 * @param content - The content of the source file
 * @param language - The language to translate to
 * @returns true if the file needs to be translated, which is the case if:
 * - the source content has changed
 * - the file is not translated to the target language
 * - the file does not exist
 */
async function checkNeedToTranslate(cacheKey: string, targetPath: string, content: string, language: string): Promise<boolean> {
    const contentShasum = calculateShasum(content);
    const translatedFileExists = await fs.access(targetPath).then(() => true, () => false);
    const { hash, languages } = translationCache[cacheKey] || { hash: '', languages: [] };

    /**
     * skip if:
     * - the file has not changed
     * - the file is already translated to the target language
     * - the file exists
     */
    return hash !== contentShasum || !languages.includes(language) || !translatedFileExists
}

function getMessages(language: string, content: string, extension: string) {
    if (!['.md', '.json'].includes(extension)) {
        throw new Error(`Unsupported file extension: ${extension}`)
    }
    const documentType = extension === '.md' ? DocumentType.MARKDOWN : DocumentType.JSON
    const documentName = DOCUMENT_LABELS[documentType]
    const instructions = TRANSLATION_INSTRUCTIONS[documentType]
    return [{
        role: 'user',
        content: [
            `Translate the following ${documentName} content from English to ${LANGUAGES_TO_TRANSLATE[language as keyof typeof LANGUAGES_TO_TRANSLATE]}.`,
            instructions,
            'Here is the content to translate:',
            '',
            `${content}`
        ].join('\n')
    }] as Anthropic.MessageParam[]
}

/**
 * Fetch the status of a batch and wait until it's done
 * @param batchId - The ID of the batch
 * @returns void
 */
let batchCheckIntervalId: NodeJS.Timeout | undefined
async function waitForBatchToFinish(batchId: string): Promise<void> {
    const { resolve, reject, promise } = Promise.withResolvers<void>()
    batchStatuses.set(batchId, { resolve, reject, promise, resolved: false, permanentErrors: 0 })

    /**
     * kick off the batch check interval if it's not already running
     */
    if (!batchCheckIntervalId) {
        batchCheckIntervalId = setInterval(checkBatchStatus, BATCH_CHECK_INTERVAL)
    }

    return promise
}

function getBatchId(language: string, contentShasum: string, i: number) {
    return `msgbatch_${language}-${contentShasum.slice(0, 40)}-${i}`
}

/**
 * a 4xx response other than timeout (408), conflict (409) and rate limit (429)
 */
function isPermanentError(error: unknown) {
    const status = error instanceof Anthropic.APIError ? error.status : undefined
    return typeof status === 'number' && status >= 400 && status < 500 && ![408, 409, 429].includes(status)
}

let isCheckingBatchStatus = false
async function checkBatchStatus () {
    /**
     * skip this tick if the previous check is still running
     */
    if (isCheckingBatchStatus) {
        return
    }
    isCheckingBatchStatus = true

    try {
        /**
         * retrieve every pending batch by its id rather than listing batches,
         * as a single list page is capped at 1000 entries and would never
         * contain batches created after that
         */
        const pendingBatches = Array.from(batchStatuses.entries())
            .filter(([, batchStatus]) => !batchStatus.resolved)
        const results = await Promise.allSettled(pendingBatches.map(
            ([batchId]) => client.beta.messages.batches.retrieve(batchId)
        ))

        for (const [i, result] of results.entries()) {
            const [batchId, batchStatus] = pendingBatches[i]
            if (result.status === 'rejected') {
                console.error(`Failed to check status of batch ${batchId}:`, result.reason?.message)
                /**
                 * the SDK already retried temporary errors; a client error (wrong path,
                 * unknown batch, bad key) that comes MAX_PERMANENT_ERRORS times in a row
                 * does not go away: fail the batch instead of checking it until the job timeout
                 */
                batchStatus.permanentErrors = isPermanentError(result.reason) ? batchStatus.permanentErrors + 1 : 0
                if (batchStatus.permanentErrors >= MAX_PERMANENT_ERRORS) {
                    batchStatus.resolved = true
                    batchStatus.reject(result.reason)
                }
                continue
            }

            /**
             * fullfill batch promise if it's done
             */
            batchStatus.permanentErrors = 0
            if (result.value.processing_status === 'ended') {
                batchStatus.resolved = true
                batchStatus.resolve()
                console.log(`Batch ${batchId} finished`)
            }
        }

        const resolvedBatches = Array.from(batchStatuses.values()).filter(({ resolved }) => resolved)
        console.log(`Batches processing ${resolvedBatches.length}/${batchStatuses.size} (${batchStatuses.size - resolvedBatches.length} processing)`)

        /**
         * stop checking when no batch is pending: waitForBatchToFinish starts it again,
         * so an idle timer does not keep the process running
         */
        if (resolvedBatches.length === batchStatuses.size) {
            clearInterval(batchCheckIntervalId)
            batchCheckIntervalId = undefined
        }
    } finally {
        isCheckingBatchStatus = false
    }
}
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import type { AddressInfo } from 'node:net'

/**
 * Runs translateContent() with the real Anthropic SDK against a local mock of the API:
 * a Dependabot update of @anthropic-ai/sdk that changes a request or how a response
 * is read fails here, not in the nightly translation run. No real key, no cost.
 */

interface Batch {
    requests: { custom_id: string, params: Record<string, any> }[]
    retrieved: number
}

const calls: { method: string, path: string, apiKey?: string, body?: any }[] = []
// the SDK sends the key as x-api-key or as a bearer token, depending on its version
const apiKeyOf = (headers: http.IncomingHttpHeaders) =>
    (headers['x-api-key'] as string | undefined) ?? headers.authorization?.replace(/^Bearer /, '')
const batches = new Map<string, Batch>()
// what the mock model answers, and how the result ends
let answer = ''
let resultType: 'succeeded' | 'errored' = 'succeeded'
// the API refuses this many batch status checks
let refuseStatusChecks = 0
// the API refuses count_tokens, as with no credit left
let refuseCountTokens = false
let baseURL = ''
// a request the mock does not know makes the batch check loop: fail instead of waiting
const TIMEOUT = { timeout: 10_000 }

const server = http.createServer(async (req, res) => {
    const chunks: Buffer[] = []
    for await (const chunk of req) {
        chunks.push(chunk as Buffer)
    }
    const text = Buffer.concat(chunks).toString('utf-8')
    const body = text ? JSON.parse(text) : undefined
    const { pathname } = new URL(req.url!, baseURL)
    calls.push({ method: req.method!, path: pathname, apiKey: apiKeyOf(req.headers), body })

    const json = (status: number, data: unknown) => {
        res.writeHead(status, { 'content-type': 'application/json' })
        res.end(JSON.stringify(data))
    }
    const batchObject = (id: string, ended: boolean) => ({
        id,
        type: 'message_batch',
        processing_status: ended ? 'ended' : 'in_progress',
        request_counts: { processing: ended ? 0 : 1, succeeded: ended ? 1 : 0, errored: 0, canceled: 0, expired: 0 },
        created_at: '2027-01-01T00:00:00Z',
        expires_at: '2027-01-02T00:00:00Z',
        ended_at: ended ? '2027-01-01T00:01:00Z' : null,
        archived_at: null,
        cancel_initiated_at: null,
        results_url: ended ? `${baseURL}/v1/messages/batches/${id}/results` : null,
    })

    if (req.method === 'POST' && pathname === '/v1/messages/count_tokens' && refuseCountTokens) {
        return json(400, { type: 'error', error: { type: 'invalid_request_error', message: 'mock: Your credit balance is too low' } })
    }
    if (req.method === 'POST' && pathname === '/v1/messages/count_tokens') {
        return json(200, { input_tokens: 12 })
    }
    if (req.method === 'POST' && pathname === '/v1/messages/batches') {
        const id = `msgbatch_mock${batches.size}`
        batches.set(id, { requests: body.requests, retrieved: 0 })
        return json(200, batchObject(id, false))
    }
    const match = /^\/v1\/messages\/batches\/([^/]+)(\/results)?$/.exec(pathname)
    const batch = match && batches.get(match[1])
    if (req.method === 'GET' && batch && !match[2] && refuseStatusChecks > 0) {
        refuseStatusChecks--
        return json(404, { type: 'error', error: { type: 'not_found_error', message: 'mock: batch not found' } })
    }
    if (req.method === 'GET' && batch && !match[2]) {
        // in progress on the first check, ended after that
        batch.retrieved++
        return json(200, batchObject(match[1], batch.retrieved > 1))
    }
    if (req.method === 'GET' && batch && match[2]) {
        res.writeHead(200, { 'content-type': 'application/binary' })
        return res.end(batch.requests.map(({ custom_id, params }) => JSON.stringify({
            custom_id,
            result: resultType === 'errored'
                ? { type: 'errored', error: { type: 'error', error: { type: 'invalid_request_error', message: 'mock error' } } }
                : {
                    type: 'succeeded',
                    message: {
                        id: 'msg_mock',
                        type: 'message',
                        role: 'assistant',
                        model: params.model,
                        content: [{ type: 'text', text: answer, citations: null }],
                        stop_reason: 'end_turn',
                        stop_sequence: null,
                        stop_details: null,
                        usage: { input_tokens: 12, output_tokens: 34 },
                    },
                },
        })).join('\n') + '\n')
    }
    json(404, { type: 'error', error: { type: 'not_found_error', message: `mock: no route for ${req.method} ${pathname}` } })
})

const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'i18n-sdk-'))
let translateContent: typeof import('../src/translate.js').translateContent
let translateFile: typeof import('../src/translate.js').translateFile

before(async () => {
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    baseURL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
    process.env.ANTHROPIC_BASE_URL = baseURL
    process.env.ANTHROPIC_API_KEY = 'test-key'
    process.env.I18N_BATCH_CHECK_INTERVAL = '50'
    // a temporary cache, never src/cache.json
    process.env.I18N_CACHE_FILE = path.join(tmpDir, 'cache.json')
    ;({ translateContent, translateFile } = await import('../src/translate.js'))
})

after(async () => {
    server.close()
    await fs.rm(tmpDir, { recursive: true, force: true })
})

const markdown = ['---', 'id: hello', 'title: Hello', '---', '', '# Hello', ''].join('\n')

test('a Markdown page goes through count_tokens, a batch and its results', TIMEOUT, async () => {
    calls.length = 0
    resultType = 'succeeded'
    answer = ['Here is the translation:', '---', 'id: hello', 'title: Hallo', 'description: ""', '---', '', '# Hallo', ''].join('\n')

    const translated = await translateContent(markdown, 'de', '.md')

    // preamble and empty description removed by sanitizeMarkdown
    assert.equal(translated, ['---', 'id: hello', 'title: "Hallo"', '---', '', '# Hallo', ''].join('\n'))
    assert.deepEqual(calls.map(({ method, path }) => `${method} ${path}`), [
        'POST /v1/messages/count_tokens',
        'POST /v1/messages/batches',
        // waitForBatchToFinish: in progress, then ended
        'GET /v1/messages/batches/msgbatch_mock0',
        'GET /v1/messages/batches/msgbatch_mock0',
        // batches.results() reads results_url from the batch
        'GET /v1/messages/batches/msgbatch_mock0',
        'GET /v1/messages/batches/msgbatch_mock0/results',
    ])
    assert.ok(calls.every(({ apiKey }) => apiKey === 'test-key'), 'every request sends the API key')

    const countTokens = calls[0].body
    assert.equal(countTokens.model, 'claude-opus-5-5')
    assert.match(countTokens.messages[0].content, /from English to German/)

    const [request] = calls[1].body.requests
    assert.equal(calls[1].body.requests.length, 1)
    assert.match(request.custom_id, /^msgbatch_de-[0-9a-f]{40}-0$/)
    assert.equal(request.params.model, 'claude-opus-5-5')
    assert.equal(request.params.max_tokens, 128 * 1000)
    assert.deepEqual(request.params.output_config, { effort: 'medium' })
    assert.match(request.params.messages[0].content, /# Hello/)
})

test('a JSON file is parsed from the batch result', TIMEOUT, async () => {
    resultType = 'succeeded'
    answer = 'Sure: {"title": {"message": "Hallo"}}'

    const translated = await translateContent('{"title": {"message": "Hello"}}', 'de', '.json')

    assert.deepEqual(JSON.parse(translated), { title: { message: 'Hallo' } })
})

test('an errored batch result fails the translation', TIMEOUT, async () => {
    resultType = 'errored'

    await assert.rejects(translateContent(markdown, 'fr', '.md'), /failed/)
})

test('a batch status check that the API refuses fails the translation', TIMEOUT, async () => {
    resultType = 'succeeded'
    refuseStatusChecks = Infinity
    try {
        await assert.rejects(translateContent(markdown, 'es', '.md'), /404/)
    } finally {
        refuseStatusChecks = 0
    }
})

test('one refused status check does not fail the translation', TIMEOUT, async () => {
    resultType = 'succeeded'
    answer = ['---', 'id: hello', 'title: "Hola"', '---', '', '# Hola', ''].join('\n')
    // for example a short 404 just after the batch was created
    refuseStatusChecks = 1
    try {
        assert.equal(await translateContent(markdown, 'es', '.md'), answer)
    } finally {
        refuseStatusChecks = 0
    }
})

// npm start fails when a file is not translated, so the nightly run is not green
test('translateFile reports a file that the API refuses', TIMEOUT, async () => {
    const source = path.join(tmpDir, 'refused.md')
    const target = path.join(tmpDir, 'out', 'refused.md')
    await fs.writeFile(source, markdown)
    await fs.writeFile(process.env.I18N_CACHE_FILE!, '{}')
    refuseCountTokens = true
    try {
        assert.equal(await translateFile(source, target, 'it'), false)
    } finally {
        refuseCountTokens = false
    }
    await assert.rejects(fs.access(target))
    // not in the cache: the next run tries the file again
    assert.deepEqual(JSON.parse(await fs.readFile(process.env.I18N_CACHE_FILE!, 'utf-8')), {})
})

test('translateFile reports a translated file', TIMEOUT, async () => {
    const source = path.join(tmpDir, 'translated.md')
    const target = path.join(tmpDir, 'out', 'translated.md')
    await fs.writeFile(source, markdown)
    await fs.writeFile(process.env.I18N_CACHE_FILE!, '{}')
    resultType = 'succeeded'
    answer = ['---', 'id: hello', 'title: "Ciao"', '---', '', '# Ciao', ''].join('\n')

    assert.equal(await translateFile(source, target, 'it'), true)
    assert.equal(await fs.readFile(target, 'utf-8'), answer)
})

// translated headings keep the English anchors (#97)
test('translateFile keeps the English heading ids', TIMEOUT, async () => {
    const source = path.join(tmpDir, 'headings.md')
    const target = path.join(tmpDir, 'out', 'headings.md')
    await fs.writeFile(source, ['---', 'id: hello', 'title: Hello', '---', '', '# Hello', '', '## Custom Selector Strategies', ''].join('\n'))
    await fs.writeFile(process.env.I18N_CACHE_FILE!, '{}')
    calls.length = 0
    resultType = 'succeeded'
    answer = ['---', 'id: hello', 'title: Ciao', '---', '', '# Ciao', '', '## Selettori personalizzati', ''].join('\n')

    assert.equal(await translateFile(source, target, 'it'), true)
    // the model gets the ids to keep
    const request = calls.find((c) => c.path === '/v1/messages/batches')!
    const prompt = JSON.stringify(request.body.requests[0].params.messages)
    assert.match(prompt, /## Custom Selector Strategies \{#custom-selector-strategies\}/)
    assert.match(prompt, /keep the heading id at its end exactly as it is/)
    // the written file has them, whatever the model did (h1 gets none)
    const written = (await fs.readFile(target, 'utf-8')).split('\n')
    assert.ok(written.includes('## Selettori personalizzati {#custom-selector-strategies}'), written.join('\n'))
    assert.ok(written.includes('# Ciao'), written.join('\n'))
})

test('translateFile refuses a translation that lost a heading', TIMEOUT, async () => {
    const source = path.join(tmpDir, 'lost.md')
    const target = path.join(tmpDir, 'out', 'lost.md')
    await fs.writeFile(source, ['---', 'id: hello', 'title: Hello', '---', '', '## One', '', '## Two', ''].join('\n'))
    await fs.writeFile(process.env.I18N_CACHE_FILE!, '{}')
    resultType = 'succeeded'
    answer = ['---', 'id: hello', 'title: Ciao', '---', '', '## Uno e due', ''].join('\n')

    assert.equal(await translateFile(source, target, 'it'), false)
    await assert.rejects(fs.access(target))
    // not in the cache: the next run tries the file again
    assert.deepEqual(JSON.parse(await fs.readFile(process.env.I18N_CACHE_FILE!, 'utf-8')), {})
})

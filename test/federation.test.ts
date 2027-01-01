import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import type { AddressInfo } from 'node:net'

/**
 * createClient() with workload identity federation, as in the translation workflow:
 * the real Anthropic SDK against a local mock of GitHub's OIDC endpoint and of the
 * Anthropic API. No real token, no cost.
 */

const ENV_KEYS = [
    'ANTHROPIC_API_KEY', 'ANTHROPIC_BASE_URL', 'ANTHROPIC_FEDERATION_RULE_ID', 'ANTHROPIC_ORGANIZATION_ID',
    'ANTHROPIC_SERVICE_ACCOUNT_ID', 'ANTHROPIC_WORKSPACE_ID', 'ACTIONS_ID_TOKEN_REQUEST_URL', 'ACTIONS_ID_TOKEN_REQUEST_TOKEN',
]
const savedEnv = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]))

const calls: { path: string, authorization?: string, body?: any }[] = []
let idTokens = 0
let accessTokens = 0
// seconds: below the 30 seconds at which the SDK must get a new access token
let expiresIn = 3600
let baseURL = ''

const server = http.createServer(async (req, res) => {
    const chunks: Buffer[] = []
    for await (const chunk of req) {
        chunks.push(chunk as Buffer)
    }
    const text = Buffer.concat(chunks).toString('utf-8')
    const { pathname, searchParams } = new URL(req.url!, baseURL)
    calls.push({ path: pathname, authorization: req.headers.authorization, body: text ? JSON.parse(text) : undefined })

    const json = (status: number, data: unknown) => {
        res.writeHead(status, { 'content-type': 'application/json' })
        res.end(JSON.stringify(data))
    }
    if (req.method === 'GET' && pathname === '/github/id-token') {
        assert.equal(searchParams.get('audience'), 'https://api.anthropic.com')
        assert.equal(searchParams.get('api-version'), '2.0')
        return json(200, { value: `github-jwt-${++idTokens}` })
    }
    if (req.method === 'POST' && pathname === '/v1/oauth/token') {
        return json(200, { access_token: `access-token-${++accessTokens}`, token_type: 'Bearer', expires_in: expiresIn })
    }
    if (req.method === 'POST' && pathname === '/v1/messages/count_tokens') {
        return json(200, { input_tokens: 12 })
    }
    json(404, { type: 'error', error: { type: 'not_found_error', message: `mock: no route for ${req.method} ${pathname}` } })
})

let createClient: typeof import('../src/client.js').createClient

before(async () => {
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    baseURL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
    ;({ createClient } = await import('../src/client.js'))
})

after(() => {
    server.close()
    for (const [key, value] of Object.entries(savedEnv)) {
        if (value === undefined) {
            delete process.env[key]
        } else {
            process.env[key] = value
        }
    }
})

function setFederationEnv() {
    delete process.env.ANTHROPIC_API_KEY
    process.env.ANTHROPIC_BASE_URL = baseURL
    process.env.ANTHROPIC_FEDERATION_RULE_ID = 'fdrl_test'
    process.env.ANTHROPIC_ORGANIZATION_ID = 'org-test'
    process.env.ANTHROPIC_SERVICE_ACCOUNT_ID = 'svac_test'
    process.env.ANTHROPIC_WORKSPACE_ID = 'wrkspc_test'
    // GitHub's URL already has a query string
    process.env.ACTIONS_ID_TOKEN_REQUEST_URL = `${baseURL}/github/id-token?api-version=2.0`
    process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN = 'runtime-token'
    calls.length = 0
    idTokens = 0
    accessTokens = 0
}

const countTokens = (client: ReturnType<typeof createClient>) => client.messages.countTokens({
    model: 'claude-opus-5-5',
    messages: [{ role: 'user', content: 'Hello' }],
})

test('the GitHub OIDC token is exchanged for an access token that the requests send', async () => {
    setFederationEnv()
    expiresIn = 3600
    const client = createClient()

    await countTokens(client)
    await countTokens(client)

    assert.deepEqual(calls.map(({ path }) => path), [
        '/github/id-token',
        '/v1/oauth/token',
        '/v1/messages/count_tokens',
        // the access token is still valid: no second exchange
        '/v1/messages/count_tokens',
    ])
    assert.equal(calls[0].authorization, 'Bearer runtime-token')
    assert.deepEqual(calls[1].body, {
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion: 'github-jwt-1',
        federation_rule_id: 'fdrl_test',
        organization_id: 'org-test',
        service_account_id: 'svac_test',
        workspace_id: 'wrkspc_test',
    })
    assert.equal(calls[2].authorization, 'Bearer access-token-1')
    assert.equal(calls[3].authorization, 'Bearer access-token-1')
})

test('an access token about to expire is replaced with a new GitHub OIDC token', async () => {
    setFederationEnv()
    expiresIn = 10
    const client = createClient()

    await countTokens(client)
    await countTokens(client)

    const exchanges = calls.filter(({ path }) => path === '/v1/oauth/token')
    // a GitHub OIDC token lives a few minutes: the first one would be refused hours later
    assert.deepEqual(exchanges.map(({ body }) => body.assertion), ['github-jwt-1', 'github-jwt-2'])
    assert.deepEqual(
        calls.filter(({ path }) => path === '/v1/messages/count_tokens').map(({ authorization }) => authorization),
        ['Bearer access-token-1', 'Bearer access-token-2']
    )
})

test('an API key is used when there is one', async () => {
    setFederationEnv()
    process.env.ANTHROPIC_API_KEY = 'test-key'
    const client = createClient()

    await countTokens(client)

    assert.deepEqual(calls.map(({ path }) => path), ['/v1/messages/count_tokens'])
    assert.equal(calls[0].authorization, 'Bearer test-key')
})

test('no API key and no federation fails at once', () => {
    setFederationEnv()
    delete process.env.ANTHROPIC_FEDERATION_RULE_ID
    assert.throws(() => createClient(), /ANTHROPIC_API_KEY is not set/)

    setFederationEnv()
    delete process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN
    assert.throws(() => createClient(), /id-token: write/)
})

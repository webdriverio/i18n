import Anthropic, { type ClientOptions } from '@anthropic-ai/sdk'
import { oidcFederationProvider } from '@anthropic-ai/sdk/lib/credentials/oidc-federation'

// the audience the Anthropic token endpoint expects in the GitHub OIDC token
const OIDC_AUDIENCE = 'https://api.anthropic.com'
const DEFAULT_BASE_URL = 'https://api.anthropic.com'

/**
 * Ask GitHub Actions for a new OIDC token of this job. With "id-token: write" the runner
 * sets ACTIONS_ID_TOKEN_REQUEST_URL and ACTIONS_ID_TOKEN_REQUEST_TOKEN in every step.
 * The token lives for a few minutes only, so every token exchange asks for a new one.
 */
async function fetchGitHubIdToken(): Promise<string> {
    const url = new URL(process.env.ACTIONS_ID_TOKEN_REQUEST_URL!)
    url.searchParams.set('audience', OIDC_AUDIENCE)
    const response = await fetch(url, {
        headers: { authorization: `Bearer ${process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}` },
    })
    if (!response.ok) {
        throw new Error(`GitHub did not issue an OIDC token: HTTP ${response.status}`)
    }
    const { value } = await response.json() as { value?: string }
    if (!value) {
        throw new Error('GitHub did not issue an OIDC token: the response has no "value"')
    }
    return value
}

/**
 * Create the Anthropic client:
 * - with `ANTHROPIC_API_KEY` (a local `.env`): the key
 * - in GitHub Actions with `id-token: write` and `ANTHROPIC_FEDERATION_RULE_ID`: workload
 *   identity federation, so the repository stores no key. The SDK exchanges the job's
 *   OIDC token for an access token of about 10 minutes and does so again before that one
 *   expires: a translation run can take hours.
 */
export function createClient(options: ClientOptions = {}): Anthropic {
    if (process.env.ANTHROPIC_API_KEY) {
        return new Anthropic({ ...options, apiKey: process.env.ANTHROPIC_API_KEY })
    }

    const {
        ANTHROPIC_FEDERATION_RULE_ID: federationRuleId,
        ANTHROPIC_ORGANIZATION_ID: organizationId,
        ACTIONS_ID_TOKEN_REQUEST_URL: idTokenRequestUrl,
        ACTIONS_ID_TOKEN_REQUEST_TOKEN: idTokenRequestToken,
    } = process.env
    if (!federationRuleId) {
        throw new Error('ANTHROPIC_API_KEY is not set')
    }
    if (!organizationId) {
        throw new Error('ANTHROPIC_ORGANIZATION_ID is not set')
    }
    if (!idTokenRequestUrl || !idTokenRequestToken) {
        throw new Error('No GitHub OIDC token: the job needs the "id-token: write" permission')
    }

    return new Anthropic({
        ...options,
        credentials: oidcFederationProvider({
            identityTokenProvider: fetchGitHubIdToken,
            federationRuleId,
            organizationId,
            serviceAccountId: process.env.ANTHROPIC_SERVICE_ACCOUNT_ID || undefined,
            workspaceId: process.env.ANTHROPIC_WORKSPACE_ID || undefined,
            baseURL: (options.baseURL ?? process.env.ANTHROPIC_BASE_URL ?? DEFAULT_BASE_URL).replace(/\/+$/, ''),
            fetch,
        }),
    })
}

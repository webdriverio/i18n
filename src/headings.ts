import GithubSlugger from 'github-slugger'

/**
 * Heading ids, the same as Docusaurus gives them (remark headings plugin of
 * @docusaurus/mdx-loader: mdast-util-to-string + github-slugger 1.5.0, one
 * slugger per page, an explicit `{#id}` first).
 *
 * A translated heading gets another id than the English one, so every
 * `#anchor` link to it breaks (#97). The translation keeps the English ids:
 * the English page gets an explicit `{#id}` on each heading before the
 * translation, and the translated headings get the same ids by position.
 */

interface Heading {
    /** index of the line in the page */
    line: number
    level: number
    /** a setext heading: text, then a line of = or - */
    setext?: boolean
    /** the heading line without an explicit id */
    text: string
    /** the explicit `{#id}`, if there is one */
    explicitId?: string
}

// only a heading at the start of the line: Docusaurus escapes `{#id}` for MDX
// only there (escapeMarkdownHeadingIds), so an id on an indented heading breaks MDX
const HEADING_REGEX = /^(#{1,6})[ \t]+(.*?)[ \t]*$/
const EXPLICIT_ID_REGEX = /\s*\\?\{#(?<id>(?:.(?!\{#|\}))*.)\}$/
const FENCE_REGEX = /^[ \t]*(`{3,}|~{3,})/
const SETEXT_UNDERLINE_REGEX = /^ {0,3}(=+|-+)[ \t]*$/
// a line that can be the text of a setext heading: not a block of another kind
const SETEXT_TEXT_REGEX = /^ {0,3}(?![-*+>|<#]|\d+[.)]\s|:::)\S/

export function listHeadings (markdown: string): Heading[] {
    const lines = markdown.split('\n')
    const headings: Heading[] = []
    let fence: string | undefined
    // a setext heading text must start a block: not continue a paragraph
    let blockStart = true
    let start = 0
    // skip the front matter
    if (lines[0] === '---') {
        const end = lines.indexOf('---', 1)
        start = end === -1 ? 0 : end + 1
    }
    for (let i = start; i < lines.length; i++) {
        const line = lines[i].replace(/\r$/, '')
        const fenceMatch = FENCE_REGEX.exec(line)
        if (fenceMatch) {
            const marker = fenceMatch[1]
            if (!fence) {
                fence = marker
            } else if (marker[0] === fence[0] && marker.length >= fence.length && line.trim() === marker) {
                fence = undefined
                blockStart = true
            }
            continue
        }
        if (fence) {
            continue
        }
        const next = lines[i + 1]?.replace(/\r$/, '')
        if (next !== undefined && blockStart && SETEXT_TEXT_REGEX.test(line) && SETEXT_UNDERLINE_REGEX.test(next)) {
            const level = next.trim()[0] === '=' ? 1 : 2
            headings.push({ line: i, level, text: line.trim(), setext: true })
            i++
            continue
        }
        const match = HEADING_REGEX.exec(line)
        blockStart = line.trim() === '' || Boolean(match)
        if (!match) {
            continue
        }
        // a closing sequence of # is not part of the heading
        let text = match[2].replace(/[ \t]+#+$/, '').replace(/^#+$/, '')
        const idMatch = EXPLICIT_ID_REGEX.exec(text)
        let explicitId: string | undefined
        if (idMatch?.groups) {
            explicitId = idMatch.groups.id.trim()
            text = text.slice(0, idMatch.index)
        }
        headings.push({ line: i, level: match[1].length, text: `${match[1]} ${text}`, explicitId })
    }
    return headings
}

/**
 * the text of a heading, as mdast-util-to-string gives it
 */
export function headingText (heading: string): string {
    let text = heading.replace(/^#{1,6}[ \t]*/, '')
    // inline code keeps its content as it is
    const code: string[] = []
    text = text.replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (_, _ticks, content: string) => {
        code.push(content.length > 2 && content.startsWith(' ') && content.endsWith(' ') ? content.slice(1, -1) : content)
        return `\u0000${code.length - 1}\u0000`
    })
    text = text
        // images: the alt text
        .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
        // links: the link text
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/\[([^\]]*)\]\[[^\]]*\]/g, '$1')
        // autolinks
        .replace(/<((?:https?|mailto):[^>\s]+)>/g, '$1')
        // HTML and JSX tags: their children stay
        .replace(/<\/?[A-Za-z][^<>]*?\/?>/g, '')
        // MDX comments
        .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
        // text directives (remark-directive), such as ":app" in "appium:app": their label only
        // (an emoji shortcode such as ":page_facing_up:" is text)
        .replace(/(?<!:[A-Za-z][\w-]*):([A-Za-z][\w-]*)(?![\w-])(?:\[([^\]]*)\])?(?:\{[^}]*\})?(?!:)/g, (_, _name, label?: string) => label ?? '')
        // emphasis and strikethrough markers
        .replace(/(\*{1,3}|~~)(?=\S)([\s\S]*?\S)\1/g, '$2')
        .replace(/(^|[^\p{L}\p{N}_])(_{1,3})(?=\S)([\s\S]*?\S)\2(?![\p{L}\p{N}_])/gu, '$1$3')
        // backslash escapes of ASCII punctuation
        .replace(/\\([!-/:-@[-`{-~])/g, '$1')
        // character references
        .replace(/&(amp|lt|gt|quot|apos|nbsp|#\d+|#x[\da-f]+);/gi, (entity: string, name: string) => {
            const named: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: '\'', nbsp: '\u00a0' }
            if (name[0] === '#') {
                return String.fromCodePoint(name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10))
            }
            return named[name.toLowerCase()] ?? entity
        })
    return text.replace(/\u0000(\d+)\u0000/g, (_, i: string) => code[Number(i)]).trim()
}

/**
 * the id of each heading of a page, in order
 */
export function headingIds (markdown: string): string[] {
    const slugger = new GithubSlugger()
    return listHeadings(markdown).map((heading) => (
        // Docusaurus does not give an explicit id to the slugger
        heading.explicitId ?? slugger.slug(headingText(heading.text))
    ))
}

/**
 * a heading that gets an explicit id: not h1, as `docusaurus write-heading-ids`
 * (h1 is the page title, and an id there can end up in the title), and not a setext
 * heading (Docusaurus escapes `{#id}` for MDX only on a line that starts with #)
 */
function takesId (heading: Heading): boolean {
    return heading.level > 1 && !heading.setext
}

/**
 * write the id of each heading as an explicit `{#id}`
 */
export function addHeadingIds (markdown: string): string {
    const lines = markdown.split('\n')
    const headings = listHeadings(markdown)
    const ids = headingIds(markdown)
    headings.forEach((heading, i) => {
        if (takesId(heading)) {
            lines[heading.line] = `${heading.text.trimEnd()} {#${ids[i]}}${lines[heading.line].endsWith('\r') ? '\r' : ''}`
        }
    })
    return lines.join('\n')
}

/**
 * give the translated headings the ids of the English headings, by position
 *
 * @throws when the translation has not the same headings as the English page
 */
export function copyHeadingIds (source: string, translated: string): string {
    const sourceIds = headingIds(source)
    const headings = listHeadings(translated)
    if (headings.length !== sourceIds.length) {
        throw new Error(`Translation has ${headings.length} headings, the English page has ${sourceIds.length}`)
    }
    const sourceLevels = listHeadings(source).map((heading) => heading.level)
    // the ids the translated headings had: a same-page link can use them
    const translatedIds = headingIds(translated)
    const englishIds = new Set(sourceIds)
    const newId = new Map<string, string>()
    translatedIds.forEach((id, i) => {
        if (!englishIds.has(id)) {
            newId.set(id, sourceIds[i])
        }
    })
    const lines = translated.split('\n')
    headings.forEach((heading, i) => {
        if (heading.level !== sourceLevels[i]) {
            throw new Error(`Translated heading ${i + 1} is level ${heading.level}, the English one is level ${sourceLevels[i]}`)
        }
        if (takesId(heading)) {
            lines[heading.line] = `${heading.text.trimEnd()} {#${sourceIds[i]}}${lines[heading.line].endsWith('\r') ? '\r' : ''}`
        }
    })
    // links to another page stay: the ids of that page are not known here
    return lines.join('\n').replace(/\]\(#([^)\s]+)\)/g, (link: string, fragment: string) => {
        let id = fragment
        try {
            id = decodeURIComponent(fragment)
        } catch {}
        const english = newId.get(id)
        return english ? `](#${english})` : link
    })
}

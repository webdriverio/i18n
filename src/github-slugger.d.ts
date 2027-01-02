// github-slugger 1.5.0 (the version of Docusaurus) has no types
declare module 'github-slugger' {
    export default class GithubSlugger {
        slug (value: string, maintainCase?: boolean): string
        reset (): void
    }
}

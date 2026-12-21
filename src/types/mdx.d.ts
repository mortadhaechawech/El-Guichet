/**
 * Lets TypeScript resolve `import Body from './guide.fr.mdx'`.
 *
 * `@types/mdx` ships the declaration but does not apply it automatically, so
 * it is referenced here rather than widening `compilerOptions.types`.
 */
/// <reference types="mdx" />
export {};

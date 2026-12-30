/*
 * Next declares these through `next-env.d.ts`, but only once `.next/types`
 * has been generated. `tsc --noEmit` runs before that on a clean checkout, so
 * the declarations are pinned here and the type check no longer depends on a
 * build having happened first.
 */
declare module '*.css' {
  const content: Record<string, string>;
  export default content;
}

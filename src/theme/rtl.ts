import rtl from 'stylis-plugin-rtl';
import { prefixer } from 'stylis';
import type { StylisPlugin } from '@emotion/cache';

/**
 * `stylis-plugin-rtl` ships both CJS and ESM builds whose default export shape
 * differs between bundlers, so the interop is normalised in one place.
 */
const rtlPlugin = ((rtl as unknown as { default?: unknown }).default ?? rtl) as StylisPlugin;

export const rtlStylisPlugins: StylisPlugin[] = [prefixer, rtlPlugin];

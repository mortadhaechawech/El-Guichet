import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache';

/**
 * How the Cloudflare adapter should build this site.
 *
 * elGuichet has no revalidation of any kind: every page is prerendered at build
 * time, nothing calls `revalidateTag`, `revalidatePath` or `res.revalidate`,
 * and the only moving part is /api, which is `force-dynamic` and caches
 * nothing. That is why this file is as small as it is:
 *
 *  - `staticAssetsIncrementalCache` serves the prerendered pages straight from
 *    Workers Static Assets. It is read-only — "Revalidation is not supported
 *    with this cache" — which is exactly right here, and it means **no R2
 *    bucket, no KV namespace, no D1 database and no Durable Object**. Nothing
 *    in this deployment costs anything or needs provisioning.
 *  - No queue and no tag cache, for the same reason: both exist to serve
 *    revalidation.
 *
 *  `enableCacheInterception` is the one that matters for the free plan. It lets
 *  a prerendered route be answered from the cache without starting NextServer,
 *  which is where the CPU goes. The free plan allows 10 ms of CPU per request,
 *  so skipping the renderer on the pages that make up the whole public site is
 *  the difference between fitting and not. It is off by default, and the docs
 *  note it does not work with PPR — which this site does not use.
 */
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});

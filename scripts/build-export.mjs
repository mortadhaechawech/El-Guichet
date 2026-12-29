// Builds the Cloudflare target: a pure static export, with the API routes set
// aside for the duration.
//
// Why they must go away: `output: 'export'` is a hard error on a route handler
// declaring `dynamic = 'force-dynamic'`, and all five admin endpoints do. On the
// Cloudflare target they are not needed at all — worker/index.ts serves /api/*.
//
// Why they are MOVED rather than hidden behind a file extension: naming them
// `route.srv.ts` and switching `pageExtensions` did keep them out of the export,
// but it also stopped Next from emitting `route_client-reference-manifest.js`
// beside each one. `next build` still succeeded, so a local build looked fine;
// Vercel's own "Traced Next.js server files" step then failed on every single
// deployment with ENOENT on that manifest. Moving the directory leaves the files
// completely standard for Vercel, which never runs this script.
//
// The move is undone in a `finally`, so an interrupted or failing build leaves
// the working tree as it found it.
import { execFileSync } from 'node:child_process';
import { existsSync, renameSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const live = resolve(root, 'src/app/api');
const stash = resolve(root, '.eg-api-stash');

if (existsSync(stash)) {
  console.error(`✘ ${stash} existe déjà : un build précédent a été interrompu.`);
  console.error('  Remettez-le à sa place avec : mv .eg-api-stash src/app/api');
  process.exit(1);
}

const moved = existsSync(live);
if (moved) renameSync(live, stash);
try {
  execFileSync('npx', ['next', 'build'], {
    stdio: 'inherit',
    env: { ...process.env, EG_STATIC_EXPORT: '1' },
  });
} finally {
  if (moved) renameSync(stash, live);
}

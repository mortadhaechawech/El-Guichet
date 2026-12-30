'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Skeleton from '@mui/material/Skeleton';
import Divider from '@mui/material/Divider';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { OrderTracker } from '@/components/admin/OrderTracker';
import { Iconify } from '@/components/ui/Iconify';
import { useAdminAuth } from '@/components/admin/AdminAuth';
import { CONTACT_PATH, REVIEWS_PATH, TEMPLATES_PATH, PAYMENTS_PATH, PRODUCTS_PATH, REPO, ghUrl } from '@/lib/github';

/**
 * Commits read per request. The list is NOT filtered by path server-side.
 *
 * `GET /commits?path=content/products` looks like the right call and is not:
 * it applies git's history simplification, the same rule as `git log -- path`.
 * At a merge whose tree for that path matches a parent, git follows that one
 * parent and prunes the whole other side — so a product added and deleted on a
 * branch that was later merged vanishes from the history even though both
 * commits are on main. That is exactly what happened to "Produit ajouté : test"
 * and "Produit supprimé : test": their net effect on content/products was zero,
 * the merge matched the other parent, and git dropped them. `git log
 * --full-history` still shows them, but the REST API has no such option.
 *
 * So the plain commit list is read and filtered here instead, on the files each
 * commit actually touched — which is the truth, and cannot be simplified away.
 */
const RAW_PAGE = 30;

/** How many commit pages to scan before showing an empty page rather than hunting on. */
const MAX_SCANS = 3;

/**
 * Above this many products in one commit, the per-field list is folded away.
 * A refactor that rewrites every file would otherwise bury the one-product
 * edits either side of it under hundreds of lines.
 */
const FOLD_ABOVE = 3;

/**
 * Commit messages written by this admin. Used only to decide whether a commit
 * belongs in the history when its diff could not be read — signed out, where
 * the per-commit requests are skipped, or when one of them failed.
 */
const PRODUCT_COMMIT =
  /^(Produit (ajouté|modifié|supprimé|masqué|rendu visible)|Image ajoutée|Paiement|Contact|Avis|Modèles)\s*:/;

/**
 * The paths whose changes belong in the history.
 *
 * Payment methods are edited from the admin too, so a commit that only touches
 * payment-methods.json has to show up here — otherwise switching a method on
 * would be the one admin action that leaves no trace.
 */
const WATCHED_PATHS = [PRODUCTS_PATH, PAYMENTS_PATH, CONTACT_PATH, REVIEWS_PATH, TEMPLATES_PATH];
const isWatched = (filename: string) =>
  WATCHED_PATHS.some((base) => filename === base || filename.startsWith(`${base}/`));

/** Turns a watched path into the short name shown in the list. */
const fileLabel = (filename: string) => {
  if (filename === PAYMENTS_PATH) return 'moyens de paiement';
  if (filename === CONTACT_PATH) return 'contact';
  if (filename === REVIEWS_PATH) return 'avis clients';
  if (filename === TEMPLATES_PATH) return 'modèles de messages';
  return filename.replace(`${PRODUCTS_PATH}/`, '').replace(/\.json$/, '');
};

/** Field names as the edit form labels them, so the history reads like the form. */
const LABELS: Record<string, string> = {
  name: 'nom',
  slug: 'identifiant d’URL',
  category: 'catégorie',
  order: 'ordre d’affichage',
  hidden: 'masqué',
  stock: 'disponibilité',
  featured: 'mis en avant',
  badge: 'badge',
  icon: 'icône',
  accentColor: 'couleur d’accent',
  image: 'image',
  activationMethod: 'méthode d’activation',
  durationMonths: 'durée (mois)',
  priceTND: 'prix (DT)',
  oldPriceTND: 'ancien prix (DT)',
  fr: 'texte français',
  ar: 'texte arabe',
  en: 'texte anglais',
  enabled: 'visible sur le site',
  short: 'nom court',
  summary: 'résumé',
  details: 'coordonnées',
  label: 'titre',
  accent: 'couleur',
  hours: 'horaires',
  reviews: 'avis',
  externalUrl: 'lien externe',
  author: 'nom',
  text: 'texte',
};

type Change = { key: string; from?: string; to?: string };
type FileChange = { product: string; status: string; changes: Change[] };
type Entry = {
  sha: string;
  subject: string;
  author: string;
  date: string;
  url: string;
  files: FileChange[] | null;
};

type ApiCommit = {
  sha: string;
  html_url: string;
  commit: { message: string; author: { name: string; date: string } };
  author: { login: string } | null;
};
type ApiDetail = { files?: { filename: string; status: string; patch?: string }[] };

/**
 * Pull `"key": value` pairs out of the removed and added lines of a unified
 * diff over pretty-printed JSON, then pair them by key. A key on one side only
 * reads as an addition or a removal.
 */
function fieldChanges(patch: string | undefined): Change[] {
  if (!patch) return [];
  const removed: Record<string, string> = {};
  const added: Record<string, string> = {};
  const order: string[] = [];

  for (const line of patch.split('\n')) {
    if (line.startsWith('+++') || line.startsWith('---')) continue;
    const sign = line[0];
    if (sign !== '+' && sign !== '-') continue;
    const m = line.slice(1).match(/^\s*"([^"]+)"\s*:\s*(.+?),?\s*$/);
    if (!m) continue;
    const [, key, value] = m;
    if (!order.includes(key)) order.push(key);
    (sign === '+' ? added : removed)[key] = value;
  }

  return order.map((key) => ({ key, from: removed[key], to: added[key] })).filter((c) => c.from !== c.to);
}

async function api<T>(path: string): Promise<T> {
  const res = await fetch(ghUrl(path), {
    // See the note in src/lib/github.ts: without this the commit list comes
    // back from the browser cache and a save made a moment ago is missing.
    cache: 'no-store',
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (!res.ok) throw new Error(`GitHub a répondu ${res.status}`);
  return (await res.json()) as T;
}

function ChangeLine({ change }: { change: Change }) {
  const label = LABELS[change.key] ?? change.key;
  const chip = (
    <Box component="code" sx={{ fontSize: 12.5, px: 0.75, py: 0.25, borderRadius: 0.75, bgcolor: 'action.hover' }}>
      {label}
    </Box>
  );
  const from = (
    <Box component="span" sx={{ color: 'text.disabled', textDecoration: 'line-through' }}>
      {change.from}
    </Box>
  );
  const to = (
    <Box component="span" sx={{ color: 'success.dark', fontWeight: 600 }}>
      {change.to}
    </Box>
  );

  return (
    <Typography component="li" variant="body2" sx={{ color: 'text.secondary', wordBreak: 'break-word' }}>
      {chip}{' '}
      {change.from === undefined ? (
        <>ajouté : {to}</>
      ) : change.to === undefined ? (
        <>retiré (était {from})</>
      ) : (
        <>
          : {from} → {to}
        </>
      )}
    </Typography>
  );
}

/** One product's changes inside a commit. */
function FileBlock({ file }: { file: FileChange }) {
  return (
    <Box sx={{ pt: 0.5 }}>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.75 }}>
        <Typography variant="subtitle2">{file.product}</Typography>
        {file.status === 'added' ? <Chip size="small" color="success" label="nouveau" /> : null}
        {file.status === 'removed' ? <Chip size="small" color="error" label="supprimé" /> : null}
      </Stack>
      {file.changes.length ? (
        <Stack component="ul" spacing={0.5} sx={{ pl: 2, m: 0 }}>
          {file.changes.map((change, i) => (
            <ChangeLine key={`${change.key}-${i}`} change={change} />
          ))}
        </Stack>
      ) : file.status === 'modified' ? (
        <Typography variant="caption" sx={{ color: 'text.disabled' }}>
          Modification trop grande pour être détaillée ici — voir sur GitHub.
        </Typography>
      ) : null}
    </Box>
  );
}

/**
 * The products a commit touched. A bulk commit — a refactor that rewrites
 * every file — is summarised and folded, so the one-product edits either side
 * of it stay reachable without scrolling past hundreds of lines.
 */
function FileList({ files }: { files: FileChange[] }) {
  const [open, setOpen] = useState(false);
  const foldable = files.length > FOLD_ABOVE;

  if (foldable && !open) {
    const added = files.filter((f) => f.status === 'added').length;
    const removed = files.filter((f) => f.status === 'removed').length;
    const modified = files.length - added - removed;
    const parts = [
      modified ? `${modified} modifié${modified > 1 ? 's' : ''}` : null,
      added ? `${added} ajouté${added > 1 ? 's' : ''}` : null,
      removed ? `${removed} supprimé${removed > 1 ? 's' : ''}` : null,
    ].filter(Boolean);

    return (
      <Stack
        direction="row"
        spacing={1.5}
        alignItems="center"
        flexWrap="wrap"
        useFlexGap
        sx={{ mt: 1.5 }}
      >
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          <strong>{files.length} produits</strong> — {parts.join(', ')}
        </Typography>
        <Button size="small" color="inherit" onClick={() => setOpen(true)}>
          Voir le détail
        </Button>
      </Stack>
    );
  }

  return (
    <>
      <Stack spacing={1.5} sx={{ mt: 2 }} divider={<Divider flexItem />}>
        {files.map((file) => (
          <FileBlock key={file.product} file={file} />
        ))}
      </Stack>
      {foldable ? (
        <Button size="small" color="inherit" onClick={() => setOpen(false)} sx={{ mt: 1.5 }}>
          Replier les {files.length} produits
        </Button>
      ) : null}
    </>
  );
}

export function HistoryView() {
  const { status } = useAdminAuth();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  // Every GitHub call goes through /api/gh, which answers 401 without a
  // session, so signed out there is nothing to fetch and nothing to show but
  // an invitation to sign in. Loading anyway would paint an error on a page
  // that is working exactly as intended.
  const ready = status === 'signed-in';

  // Discards the result of a load that a newer one has already replaced.
  const generation = useRef(0);

  const load = useCallback(async (pageNumber: number) => {
    const mine = generation.current;
    setLoading(true);
    setError(null);
    try {
      const collected: Entry[] = [];
      let scan = pageNumber;
      let exhausted = false;

      // A page of commits can hold no product change at all, so keep scanning
      // rather than show an empty list with a "load more" button under it.
      for (let i = 0; i < MAX_SCANS && !collected.length; i += 1, scan += 1) {
        const commits = await api<ApiCommit[]>(
          `/repos/${REPO}/commits?per_page=${RAW_PAGE}&page=${scan}`,
        );
        if (mine !== generation.current) return;

        if (!commits.length) {
          exhausted = true;
          break;
        }

        // Each diff is a separate request; a failed one degrades to "not
        // loaded" rather than losing the whole page.
        const details: (ApiDetail | null)[] = await Promise.all(
          commits.map((c) => api<ApiDetail>(`/repos/${REPO}/commits/${c.sha}`).catch(() => null)),
        );
        if (mine !== generation.current) return;

        commits.forEach((c, index) => {
          const detail = details[index];
          const subject = c.commit.message.split('\n')[0];
          const touched = (detail?.files ?? []).filter((f) => isWatched(f.filename));

          // With the diff in hand the files decide; without it, the commit
          // message is the only signal there is.
          const keep = detail ? touched.length > 0 : PRODUCT_COMMIT.test(subject);
          if (!keep) return;

          collected.push({
            sha: c.sha,
            subject,
            author: c.author?.login || c.commit.author.name || 'inconnu',
            date: c.commit.author.date,
            url: c.html_url,
            files: detail
              ? touched.map((f) => ({
                  product: fileLabel(f.filename),
                  status: f.status,
                  changes: fieldChanges(f.patch),
                }))
              : null,
          });
        });

        if (commits.length < RAW_PAGE) {
          exhausted = true;
          break;
        }
      }

      if (mine !== generation.current) return;
      setEntries((prev) => (pageNumber === 1 ? collected : [...prev, ...collected]));
      setPage(scan);
      if (exhausted) setDone(true);
    } catch (err) {
      if (mine !== generation.current) return;
      setError(err instanceof Error ? err.message : "L'historique n'a pas pu être lu.");
    } finally {
      if (mine === generation.current) setLoading(false);
    }
  }, []);

  // Signing in is what makes the history readable, so the list is built then.
  useEffect(() => {
    if (!ready) return;
    generation.current += 1;
    setEntries([]);
    setPage(1);
    setDone(false);
    void load(1);
  }, [load, ready]);

  return (
    <>
      <AdminPageHeader
        eyebrow="Journal"
        title="Historique"
        description="Vos commandes en cours, puis le journal des modifications du catalogue."
      />

      {/* Two different histories on one page. The orders come first because
          they are what gets looked at daily; the catalogue log below answers a
          different question — who changed which product, and when. */}
      <OrderTracker />

      {status !== 'signed-in' ? (
        <Alert severity="info" sx={{ mb: 3 }} icon={<Iconify icon="info" size={20} />}>
          L&apos;historique est lu dans le dépôt avec votre connexion. Appuyez sur{' '}
          <strong>Se connecter avec GitHub</strong> sur le <strong>Tableau de bord</strong> pour l&apos;afficher.
        </Alert>
      ) : null}

      {error ? (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={() => void load(page)}>
              Réessayer
            </Button>
          }
        >
          {error}
        </Alert>
      ) : null}

      <Stack spacing={2}>
        {entries.map((entry) => (
          <Card key={entry.sha} sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
              alignItems={{ sm: 'flex-start' }}
              justifyContent="space-between"
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle1" sx={{ wordBreak: 'break-word' }}>
                  {entry.subject}
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5, flexWrap: 'wrap', gap: 0.5 }}>
                  <Chip size="small" label={entry.author} />
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {new Date(entry.date).toLocaleString('fr-FR', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Typography>
                  <Link
                    href={entry.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="caption"
                    sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
                  >
                    voir sur GitHub <Iconify icon="external" size={12} />
                  </Link>
                </Stack>
              </Box>
            </Stack>

            {entry.files === null ? (
              <Typography variant="caption" sx={{ color: 'text.disabled', display: 'block', mt: 1.5 }}>
                Détail non chargé : GitHub a refusé cette requête.
              </Typography>
            ) : entry.files.length ? (
              <FileList files={entry.files} />
            ) : (
              <Typography variant="caption" sx={{ color: 'text.disabled', display: 'block', mt: 1.5 }}>
                Aucun fichier produit dans ce commit.
              </Typography>
            )}
          </Card>
        ))}

        {loading ? (
          <Stack spacing={2}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} variant="rounded" height={132} />
            ))}
          </Stack>
        ) : null}

        {!loading && entries.length === 0 && !error ? (
          <Card sx={{ p: 5, textAlign: 'center' }}>
            <Box aria-hidden sx={{ color: 'text.disabled', mb: 1.5 }}>
              <Iconify icon="history" size={36} />
            </Box>
            <Typography variant="h6" component="p">
              Aucune modification de produit pour l&apos;instant
            </Typography>
          </Card>
        ) : null}

        {!done && !loading && entries.length > 0 ? (
          <Box sx={{ textAlign: 'center', pt: 1 }}>
            <Button onClick={() => void load(page)} color="inherit" variant="outlined">
              Charger plus
            </Button>
          </Box>
        ) : null}
      </Stack>
    </>
  );
}

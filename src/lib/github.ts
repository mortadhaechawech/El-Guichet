/**
 * The admin's only backend: the GitHub contents API, reached through /api/gh.
 *
 * There is one way in. You sign in with the "Se connecter avec GitHub"
 * button; the GitHub token lands in an HttpOnly cookie that JavaScript cannot
 * read, and every call here goes to the proxy, which adds the Authorization
 * header server-side. No token in the bundle, none in localStorage, none
 * reachable from a script that manages to run on the page. The admin's CSP
 * allows `connect-src 'self'` and nothing else, so this file could not reach
 * api.github.com even if it tried.
 *
 * Signed out there is no way to call GitHub at all — the proxy answers 401 —
 * so nothing here must be called before `status === 'signed-in'`. The
 * catalogue falls back to the snapshot built into the page, and the history
 * says to sign in rather than showing an error.
 */

import type { Plan, Product } from '@/lib/catalog';
import type { PaymentMethod } from '@/lib/payments';
import type { Locale } from '@/i18n';
import type { MessageTemplate } from '@/lib/messageTemplates';
import type { Review } from '@/lib/reviews';

export const REPO_OWNER = 'mortadhaechawech';
export const REPO_NAME = 'El-Guichet';
export const REPO = `${REPO_OWNER}/${REPO_NAME}`;
export const BRANCH = 'main';
export const PRODUCTS_PATH = 'content/products';
export const UPLOADS_PATH = 'public/uploads';
export const PAYMENTS_PATH = 'content/payment-methods.json';
export const CONTACT_PATH = 'content/contact.json';
export const REVIEWS_PATH = 'content/reviews.json';
export const TEMPLATES_PATH = 'content/message-templates.json';

/** Same shape as the GitHub API, but the token is added on the server. */
const PROXY = '/api/gh';

/* -------------------------------------------------------------- transport */

export class GitHubError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'GitHubError';
    this.status = status;
  }
}

/** Turns GitHub's status codes into something the owner can act on. */
function explain(status: number, body: unknown): string {
  const apiMessage =
    body && typeof body === 'object' && 'message' in body ? String((body as { message: unknown }).message) : '';
  switch (status) {
    case 401:
      return 'Votre connexion a expiré. Reconnectez-vous avec le bouton « Se connecter avec GitHub ».';
    case 403:
      return apiMessage.toLowerCase().includes('rate limit')
        ? 'Limite de requêtes GitHub atteinte. Attendez quelques minutes avant de réessayer.'
        : "GitHub refuse l'accès. Vérifiez que l'application elGuichet Admin est bien installée sur ce dépôt avec la permission « Contents : Read and write ».";
    case 404:
      return "Introuvable sur GitHub. C'est généralement que l'application n'est pas installée sur ce dépôt.";
    case 409:
      return "Conflit : le fichier a changé sur GitHub entre-temps. Rechargez la page avant d'enregistrer de nouveau.";
    case 422:
      return `GitHub a rejeté la donnée envoyée. ${apiMessage}`.trim();
    default:
      return apiMessage ? `GitHub a répondu ${status} : ${apiMessage}` : `GitHub a répondu ${status}.`;
  }
}

/**
 * Where a call goes. Always the proxy, which answers 401 without a session.
 */
export function ghUrl(path: string): string {
  if (path.startsWith('http')) return path;
  const clean = path.startsWith('/') ? path : `/${path}`;

  // `trailingSlash: true` applies to route handlers as well, so a proxy URL
  // without the slash is answered with a 308 and every call costs two round
  // trips — 42 instead of 21 to list the catalogue. The slash goes in here,
  // before the query, and the handler ignores the empty last segment.
  const [route, query] = clean.split('?');
  return `${PROXY}${route.replace(/\/$/, '')}/${query ? `?${query}` : ''}`;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(init.headers as Record<string, string> | undefined),
  };

  // GitHub serves its API with `Cache-Control: private, max-age=60`. Without
  // no-store the browser answers a read taken seconds after a write from its
  // own cache, so a product just deleted is still in the list and a commit
  // just pushed is missing from the history.
  const res = await fetch(ghUrl(path), {
    cache: 'no-store',
    ...init,
    headers,
  });
  const text = await res.text();
  const body: unknown = text ? JSON.parse(text) : null;
  if (!res.ok) throw new GitHubError(res.status, explain(res.status, body));
  return body as T;
}

/* ----------------------------------------------------------------- base64 */

/** UTF-8 safe, because product descriptions are French and Arabic. */
function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function fromBase64(b64: string): string {
  const binary = atob(b64.replace(/\s/g, ''));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/* ------------------------------------------------------------------ types */

export type Identity = { login: string; name: string | null };

type ContentsEntry = { name: string; path: string; sha: string; type: string };
type ContentsFile = { content: string; encoding: string; sha: string };
type CommitInfo = { commit: { author: { date: string } } };

/** A product as it exists in the repository, with the blob sha needed to write. */
export type StoredProduct = { product: Product; sha: string };

/* ------------------------------------------------------------------- read */

/**
 * Confirms the token can actually write here before the owner discovers it
 * cannot halfway through an edit. A fine-grained token that lacks the repo
 * answers 404 rather than 403, which `explain` already translates.
 */
/**
 * Whether the signed-in identity may write to the repository.
 *
 * A classic token's `/repos/{owner}/{repo}` answer carries a `permissions`
 * block. A GitHub App user-to-server token is not guaranteed to: what it may
 * do is decided by the App's repository permissions, which this endpoint does
 * not report. So a 200 with no `permissions` is treated as writable — the
 * repository answered at all, which an uninstalled App would not get — and the
 * real verdict comes from the first save, which reports GitHub's own error.
 */
export async function checkWriteAccess(): Promise<boolean> {
  const repo = await request<{ permissions?: { push?: boolean; admin?: boolean } }>(`/repos/${REPO}`);
  if (!repo.permissions) return true;
  return Boolean(repo.permissions.push || repo.permissions.admin);
}

/**
 * Every product file, read from the branch rather than from the bundle, so the
 * admin shows what is really in the repository even before Vercel redeploys.
 *
 * One request lists the directory, then one per file. Twenty-odd requests is
 * nothing against a token's 5,000 an hour; the concurrency cap just keeps the
 * browser from opening them all at once.
 */
export async function listProducts(): Promise<StoredProduct[]> {
  const entries = await request<ContentsEntry[]>(
    `/repos/${REPO}/contents/${PRODUCTS_PATH}?ref=${BRANCH}`,
  );
  const files = entries.filter((e) => e.type === 'file' && e.name.endsWith('.json'));

  const out: StoredProduct[] = [];
  const queue = [...files];
  const workers = Array.from({ length: Math.min(6, queue.length) }, async () => {
    for (let entry = queue.shift(); entry; entry = queue.shift()) {
      const file = await request<ContentsFile>(`/repos/${REPO}/contents/${entry.path}?ref=${BRANCH}`);
      const product = JSON.parse(fromBase64(file.content)) as Product;
      out.push({ product, sha: file.sha });
    }
  });
  await Promise.all(workers);

  return out.sort((a, b) => a.product.order - b.product.order || a.product.name.fr.localeCompare(b.product.name.fr, 'fr'));
}

/** The date of the last commit that touched the catalogue, for the dashboard. */
export async function lastCatalogueChange(): Promise<string | null> {
  const commits = await request<CommitInfo[]>(
    `/repos/${REPO}/commits?path=${encodeURIComponent(PRODUCTS_PATH)}&per_page=1`,
  );
  return commits[0]?.commit.author.date ?? null;
}

/* ------------------------------------------------------------------ write */

/**
 * The field order every product file is written in.
 *
 * Fixed deliberately: the Historique view reads unified diffs of these files,
 * and a stable key order keeps a one-field edit to a one-line diff instead of
 * a whole-file rewrite nobody can read.
 */
function serialize(product: Product): string {
  const plans = product.plans.map((plan: Plan) => {
    const out: Record<string, unknown> = {
      label: { fr: plan.label.fr, ar: plan.label.ar, en: plan.label.en },
      durationMonths: plan.durationMonths,
      priceTND: plan.priceTND,
    };
    // Only ever written when it is a real, higher former price.
    if (typeof plan.oldPriceTND === 'number' && plan.oldPriceTND > plan.priceTND) {
      out.oldPriceTND = plan.oldPriceTND;
    }
    // The supplier cost. It has to be written back, or the first save from the
    // admin would quietly drop it — exactly the trap the note above this list
    // warns about.
    if (typeof plan.purchaseCost === 'number' && plan.purchaseCost > 0) {
      out.purchaseCost = plan.purchaseCost;
    }
    return out;
  });

  const ordered = {
    slug: product.slug,
    name: product.name,
    category: product.category,
    order: product.order,
    hidden: product.hidden,
    stock: product.stock,
    ...(product.warranty ? { warranty: product.warranty } : {}),
    featured: product.featured,
    badge: product.badge,
    icon: product.icon,
    // Must be written even when false: leaving it out of this list is how a
    // save silently deletes a field that is not on the form, which is exactly
    accentColor: product.accentColor,
    image: product.image ?? '',
    activationMethod: product.activationMethod,
    deliveryTime: { fr: product.deliveryTime.fr, ar: product.deliveryTime.ar, en: product.deliveryTime.en },
    description: { fr: product.description.fr, ar: product.description.ar, en: product.description.en },
    plans,
  };

  // Trailing newline so the file is a well-formed text file and diffs cleanly.
  return `${JSON.stringify(ordered, null, 2)}\n`;
}

async function putFile(path: string, contentBase64: string, message: string, sha?: string) {
  return request<{ content: { sha: string } }>(`/repos/${REPO}/contents/${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, content: contentBase64, branch: BRANCH, ...(sha ? { sha } : {}) }),
  });
}

/**
 * Writes one product file. The commit messages match what the previous CMS
 * wrote, so the Historique view keeps reading both old and new commits.
 */
export async function saveProduct(product: Product, sha?: string, message?: string): Promise<string> {
  const fallback = sha ? `Produit modifié : ${product.slug}` : `Produit ajouté : ${product.slug}`;
  const res = await putFile(`${PRODUCTS_PATH}/${product.slug}.json`, toBase64(serialize(product)), message ?? fallback, sha);
  return res.content.sha;
}

/**
 * The wording the Historique view reads back. Spelled out rather than left to
 * "Produit modifié" so the audit trail says which way the switch went, and the
 * commit author on GitHub says who flicked it and when.
 */
export function visibilityMessage(slug: string, hidden: boolean): string {
  return hidden ? `Produit masqué : ${slug}` : `Produit rendu visible : ${slug}`;
}

export async function deleteProduct(slug: string, sha: string): Promise<void> {
  await request(`/repos/${REPO}/contents/${PRODUCTS_PATH}/${slug}.json`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: `Produit supprimé : ${slug}`, sha, branch: BRANCH }),
  });
}

/* ------------------------------------------------------------------ */
/* Payment methods                                                      */
/* ------------------------------------------------------------------ */

export type StoredPayments = { methods: PaymentMethod[]; comment?: string; sha: string };

/** Reads content/payment-methods.json live, so the admin never shows a stale copy. */
export async function loadPayments(): Promise<StoredPayments> {
  const file = await request<ContentsFile>(`/repos/${REPO}/contents/${PAYMENTS_PATH}?ref=${BRANCH}`);
  const parsed = JSON.parse(fromBase64(file.content)) as {
    methods: PaymentMethod[];
    $comment?: string;
  };
  return { methods: parsed.methods, comment: parsed.$comment, sha: file.sha };
}

/**
 * Writes the whole file back, with the keys in a fixed order.
 *
 * Written out field by field rather than spread, for the same reason the
 * product serialiser is: a spread would carry across anything the form happens
 * to hold, and would silently drop a field the form does not know about. An
 * explicit list fails loudly in the type checker instead.
 */
function serializePayments(methods: PaymentMethod[], comment?: string): string {
  const ordered = {
    ...(comment ? { $comment: comment } : {}),
    methods: [...methods]
      .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
      .map((m) => ({
        id: m.id,
        enabled: m.enabled,
        order: m.order,
        icon: m.icon,
        accent: m.accent,
        label: { fr: m.label.fr, ar: m.label.ar, en: m.label.en },
        short: { fr: m.short.fr, ar: m.short.ar, en: m.short.en },
        summary: { fr: m.summary.fr, ar: m.summary.ar, en: m.summary.en },
        details: { fr: m.details.fr, ar: m.details.ar, en: m.details.en },
        afterPayment: { fr: m.afterPayment.fr, ar: m.afterPayment.ar, en: m.afterPayment.en },
      })),
  };
  return `${JSON.stringify(ordered, null, 2)}\n`;
}

/**
 * Saves the payment methods under a message that says what actually changed,
 * so Historique reads like a log rather than a list of identical lines.
 */
export async function savePayments(
  methods: PaymentMethod[],
  sha: string,
  message: string,
  comment?: string,
): Promise<string> {
  const res = await putFile(PAYMENTS_PATH, toBase64(serializePayments(methods, comment)), message, sha);
  return res.content.sha;
}

/* ------------------------------------------------------------- contact */

export type StoredContact = { hours: Record<Locale, string>; comment?: string; sha: string };

export async function loadContact(): Promise<StoredContact> {
  const file = await request<ContentsFile>(`/repos/${REPO}/contents/${CONTACT_PATH}?ref=${BRANCH}`);
  const parsed = JSON.parse(fromBase64(file.content)) as {
    hours?: Partial<Record<Locale, string>>;
    $comment?: string;
  };
  return {
    hours: {
      fr: parsed.hours?.fr ?? '',
      ar: parsed.hours?.ar ?? '',
      en: parsed.hours?.en ?? '',
    },
    comment: parsed.$comment,
    sha: file.sha,
  };
}

export async function saveContact(
  hours: Record<Locale, string>,
  sha: string,
  message: string,
  comment?: string,
): Promise<string> {
  const body: Record<string, unknown> = {};
  if (comment) body.$comment = comment;
  // Trimmed, so a field holding only spaces counts as empty and the site hides
  // it rather than printing a blank line where the hours should be.
  body.hours = { fr: hours.fr.trim(), ar: hours.ar.trim(), en: hours.en.trim() };
  const res = await putFile(CONTACT_PATH, toBase64(`${JSON.stringify(body, null, 2)}\n`), message, sha);
  return res.content.sha;
}

/* ------------------------------------------------------------- reviews */

export type StoredReviews = {
  reviews: Review[];
  externalUrl: string;
  externalLabel: string;
  comment?: string;
  sha: string;
};

export async function loadReviews(): Promise<StoredReviews> {
  const file = await request<ContentsFile>(`/repos/${REPO}/contents/${REVIEWS_PATH}?ref=${BRANCH}`);
  const parsed = JSON.parse(fromBase64(file.content)) as {
    reviews?: Review[];
    externalUrl?: string;
    externalLabel?: string;
    $comment?: string;
  };
  return {
    reviews: parsed.reviews ?? [],
    externalUrl: parsed.externalUrl ?? '',
    externalLabel: parsed.externalLabel ?? '',
    comment: parsed.$comment,
    sha: file.sha,
  };
}

/**
 * Field by field, like the other serialisers here, so a field the form does
 * not know about fails in the type checker rather than vanishing from a
 * customer's review on the next save.
 */
export function serializeReviews(stored: Omit<StoredReviews, 'sha'>): string {
  const body: Record<string, unknown> = {};
  if (stored.comment) body.$comment = stored.comment;
  body.externalUrl = stored.externalUrl.trim();
  body.externalLabel = stored.externalLabel.trim();
  body.reviews = stored.reviews.map((r) => ({
    id: r.id,
    author: r.author.trim(),
    productSlug: r.productSlug,
    text: r.text.trim(),
    lang: r.lang,
    date: r.date,
    screenshot: r.screenshot.trim(),
    hidden: r.hidden,
  }));
  return `${JSON.stringify(body, null, 2)}\n`;
}

export async function saveReviews(
  stored: Omit<StoredReviews, 'sha'>,
  sha: string,
  message: string,
): Promise<string> {
  const res = await putFile(REVIEWS_PATH, toBase64(serializeReviews(stored)), message, sha);
  return res.content.sha;
}

/** Images allowed in the uploader. SVG is excluded on purpose: it can carry scripts. */
export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const;
export const IMAGE_MAX_BYTES = 2 * 1024 * 1024;

const EXTENSIONS: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
};

/**
 * Uploads an image to public/uploads and returns the path the site serves it
 * from. The name is derived from the slug, so a product's image is easy to find
 * in the repository and a re-upload for the same product replaces nothing by
 * accident (the timestamp keeps old files reachable until deleted by hand).
 */
export async function uploadImage(file: File, slug: string): Promise<string> {
  if (!IMAGE_TYPES.includes(file.type as (typeof IMAGE_TYPES)[number])) {
    throw new Error('Format non accepté. Utilisez un PNG, un JPG ou un WebP.');
  }
  if (file.size > IMAGE_MAX_BYTES) {
    throw new Error(`Image trop lourde (${Math.round(file.size / 1024)} Ko). Maximum 2 Mo.`);
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  for (const byte of buffer) binary += String.fromCharCode(byte);

  const name = `${slug || 'produit'}-${Date.now()}.${EXTENSIONS[file.type]}`;
  const path = `${UPLOADS_PATH}/${name}`;
  await putFile(path, btoa(binary), `Image ajoutée : ${path}`);
  return `/uploads/${name}`;
}

/* --------------------------------------------------- message templates */

export type StoredTemplates = { templates: MessageTemplate[]; comment?: string; sha: string };

export async function loadTemplates(): Promise<StoredTemplates> {
  const file = await request<ContentsFile>(`/repos/${REPO}/contents/${TEMPLATES_PATH}?ref=${BRANCH}`);
  const parsed = JSON.parse(fromBase64(file.content)) as {
    templates: MessageTemplate[];
    $comment?: string;
  };
  return { templates: parsed.templates, comment: parsed.$comment, sha: file.sha };
}

/** Field by field, for the reason serializePayments spells out. */
function serializeTemplates(templates: MessageTemplate[], comment?: string): string {
  const ordered = {
    ...(comment ? { $comment: comment } : {}),
    templates: [...templates]
      .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
      .map((t) => ({
        id: t.id,
        order: t.order,
        icon: t.icon,
        label: { fr: t.label.fr, ar: t.label.ar, en: t.label.en },
        body: { fr: t.body.fr, ar: t.body.ar, en: t.body.en },
      })),
  };
  return JSON.stringify(ordered, null, 2) + '\n';
}

export async function saveTemplates(
  templates: MessageTemplate[],
  sha: string,
  message: string,
  comment?: string,
): Promise<string> {
  const res = await putFile(TEMPLATES_PATH, toBase64(serializeTemplates(templates, comment)), message, sha);
  return res.content.sha;
}

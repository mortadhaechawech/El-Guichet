/**
 * The admin's only backend: the GitHub contents API.
 *
 * There is no server anywhere in this project, so the admin talks to GitHub
 * straight from the browser. A fine-grained personal access token with
 * `Contents: Read and write` on this one repository is held in this browser's
 * localStorage and sent to `api.github.com` and nowhere else. It is never
 * written into the bundle, never logged, and never leaves the origin.
 *
 * Reads work without a token too, because the repository is public — that is
 * what keeps the history and the product list visible when signed out, at
 * GitHub's anonymous rate limit of 60 requests an hour.
 */

import type { Plan, Product } from '@/lib/catalog';

export const REPO_OWNER = 'mortadhaechawech';
export const REPO_NAME = 'El-Guichet';
export const REPO = `${REPO_OWNER}/${REPO_NAME}`;
export const BRANCH = 'main';
export const PRODUCTS_PATH = 'content/products';
export const UPLOADS_PATH = 'public/uploads';

const API = 'https://api.github.com';
const TOKEN_KEY = 'elguichet.admin.token';

/* ------------------------------------------------------------------ token */

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string): void {
  try {
    window.localStorage.setItem(TOKEN_KEY, token.trim());
  } catch {
    /* storage blocked: the session simply stays signed out */
  }
}

export function clearToken(): void {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* nothing to do */
  }
}

/** Shapes GitHub itself issues. Used to reject an obvious paste mistake early. */
export const TOKEN_PATTERN = /^(gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})$/;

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
      return "Jeton refusé par GitHub. Il a peut-être expiré ou été révoqué : reconnectez-vous avec un nouveau jeton.";
    case 403:
      return apiMessage.toLowerCase().includes('rate limit')
        ? "Limite de requêtes GitHub atteinte. Connectez-vous avec votre jeton pour passer de 60 à 5 000 requêtes par heure."
        : "GitHub refuse l'accès. Vérifiez que le jeton couvre bien ce dépôt avec la permission « Contents : Read and write ».";
    case 404:
      return "Introuvable sur GitHub. Si vous êtes connecté, c'est généralement que le jeton ne donne pas accès à ce dépôt.";
    case 409:
      return "Conflit : le fichier a changé sur GitHub entre-temps. Rechargez la page avant d'enregistrer de nouveau.";
    case 422:
      return `GitHub a rejeté la donnée envoyée. ${apiMessage}`.trim();
    default:
      return apiMessage ? `GitHub a répondu ${status} : ${apiMessage}` : `GitHub a répondu ${status}.`;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(init.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  // GitHub serves its API with `Cache-Control: private, max-age=60`. Without
  // no-store the browser answers a read taken seconds after a write from its
  // own cache, so a product just deleted is still in the list and a commit
  // just pushed is missing from the history.
  const res = await fetch(path.startsWith('http') ? path : API + path, {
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

export async function whoAmI(): Promise<Identity> {
  const user = await request<{ login: string; name: string | null }>('/user');
  return { login: user.login, name: user.name };
}

/**
 * Confirms the token can actually write here before the owner discovers it
 * cannot halfway through an edit. A fine-grained token that lacks the repo
 * answers 404 rather than 403, which `explain` already translates.
 */
export async function checkWriteAccess(): Promise<boolean> {
  const repo = await request<{ permissions?: { push?: boolean } }>(`/repos/${REPO}`);
  return Boolean(repo.permissions?.push);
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

  return out.sort((a, b) => a.product.order - b.product.order || a.product.name.localeCompare(b.product.name, 'fr'));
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
    return out;
  });

  const ordered = {
    slug: product.slug,
    name: product.name,
    category: product.category,
    order: product.order,
    hidden: product.hidden,
    inStock: product.inStock,
    featured: product.featured,
    badge: product.badge,
    icon: product.icon,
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
export async function saveProduct(product: Product, sha?: string): Promise<string> {
  const message = sha ? `Produit modifié : ${product.slug}` : `Produit ajouté : ${product.slug}`;
  const res = await putFile(`${PRODUCTS_PATH}/${product.slug}.json`, toBase64(serialize(product)), message, sha);
  return res.content.sha;
}

export async function deleteProduct(slug: string, sha: string): Promise<void> {
  await request(`/repos/${REPO}/contents/${PRODUCTS_PATH}/${slug}.json`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: `Produit supprimé : ${slug}`, sha, branch: BRANCH }),
  });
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

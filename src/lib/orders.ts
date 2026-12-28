/**
 * The order tracker's store — the owner's browser, and nowhere else.
 *
 * There is no server and no database here, so an order has no record anywhere
 * until someone writes one down. The repository is not that place: a customer's
 * order is their business, and `content/` is a public git history. So the list
 * lives in this browser's localStorage, on the device the owner administers
 * from.
 *
 * What is kept is deliberately thin: the reference, what was bought, the
 * amount, and where the order stands. No name, no phone number, no e-mail —
 * the same line the Messages page already holds, and for the same reason. The
 * reference is the handle; the conversation itself stays in WhatsApp.
 *
 * Being browser-only has a cost worth stating plainly: clear the browser data
 * and the list is gone, and a second device shows a different list. That is
 * what `serialize` and `merge` are for — a copy the owner can move by hand.
 */

export const ORDER_STATUSES = ['awaiting-payment', 'paid', 'delivered'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type TrackedOrder = {
  /** `EG-YYMMDD-XXXX`, as the customer was shown it. */
  ref: string;
  /** What was bought, typed by hand: the tracker is not wired to the catalogue. */
  product: string;
  /** In dinars. 0 means the price was still to be agreed. */
  amountTND: number;
  status: OrderStatus;
  /** ISO 8601, for sorting and for showing how long an order has been waiting. */
  createdAt: string;
  updatedAt: string;
};

const KEY = 'eg-admin-orders';

/** Bumped only if the shape changes; an unknown version is dropped, not guessed at. */
const VERSION = 1;

type Envelope = { version: number; orders: TrackedOrder[] };

const isStatus = (v: unknown): v is OrderStatus =>
  typeof v === 'string' && (ORDER_STATUSES as readonly string[]).includes(v);

/**
 * One order, or null.
 *
 * Everything that comes out of storage is checked field by field. It is the
 * owner's own browser, but a half-written entry from an older build would
 * otherwise crash the page that reads it, and a crashed admin page is worse
 * than a dropped row.
 */
function parseOrder(value: unknown): TrackedOrder | null {
  if (!value || typeof value !== 'object') return null;
  const o = value as Record<string, unknown>;
  if (typeof o.ref !== 'string' || !o.ref.trim()) return null;
  if (!isStatus(o.status)) return null;
  const amount = typeof o.amountTND === 'number' && Number.isFinite(o.amountTND) ? o.amountTND : 0;
  const created = typeof o.createdAt === 'string' ? o.createdAt : new Date().toISOString();
  return {
    ref: o.ref.trim().toUpperCase(),
    product: typeof o.product === 'string' ? o.product : '',
    amountTND: Math.max(0, Math.round(amount)),
    status: o.status,
    createdAt: created,
    updatedAt: typeof o.updatedAt === 'string' ? o.updatedAt : created,
  };
}

/** Newest first, which is the order they are worked through. */
const bySignificance = (a: TrackedOrder, b: TrackedOrder) => b.createdAt.localeCompare(a.createdAt);

export function readOrders(): TrackedOrder[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<Envelope>;
    if (parsed?.version !== VERSION || !Array.isArray(parsed.orders)) return [];
    return parsed.orders.map(parseOrder).filter((o): o is TrackedOrder => o !== null).sort(bySignificance);
  } catch {
    // Unreadable or refused storage. An empty list is recoverable; a thrown
    // error on an admin page is not.
    return [];
  }
}

/** Returns false when the browser refused to store, so the caller can say so. */
export function writeOrders(orders: TrackedOrder[]): boolean {
  try {
    const envelope: Envelope = { version: VERSION, orders };
    window.localStorage.setItem(KEY, JSON.stringify(envelope));
    return true;
  } catch {
    return false;
  }
}

/** A reference is unique: adding one that exists updates it rather than doubling it. */
export function upsert(orders: TrackedOrder[], order: TrackedOrder): TrackedOrder[] {
  const without = orders.filter((o) => o.ref !== order.ref);
  return [order, ...without].sort(bySignificance);
}

export function setStatus(orders: TrackedOrder[], ref: string, status: OrderStatus): TrackedOrder[] {
  return orders.map((o) =>
    o.ref === ref ? { ...o, status, updatedAt: new Date().toISOString() } : o,
  );
}

export function remove(orders: TrackedOrder[], ref: string): TrackedOrder[] {
  return orders.filter((o) => o.ref !== ref);
}

/** The step a given status moves on to, or null at the end of the line. */
export function nextStatus(status: OrderStatus): OrderStatus | null {
  const i = ORDER_STATUSES.indexOf(status);
  return i >= 0 && i < ORDER_STATUSES.length - 1 ? ORDER_STATUSES[i + 1] : null;
}

export function countByStatus(orders: TrackedOrder[]): Record<OrderStatus, number> {
  const counts = { 'awaiting-payment': 0, paid: 0, delivered: 0 } as Record<OrderStatus, number>;
  for (const o of orders) counts[o.status] += 1;
  return counts;
}

/** The list as text, to carry to another device. */
export function serialize(orders: TrackedOrder[]): string {
  return JSON.stringify({ version: VERSION, orders }, null, 2);
}

/**
 * Reads a pasted copy and folds it into the list already here.
 *
 * It merges rather than replaces, and on a reference held by both it keeps the
 * one touched last: moving the list between a phone and a laptop should not
 * silently undo whatever was done on the other one. Throws on text that is not
 * a list of orders at all, so the caller can tell the owner.
 */
export function merge(current: TrackedOrder[], text: string): TrackedOrder[] {
  const parsed = JSON.parse(text) as Partial<Envelope>;
  if (!Array.isArray(parsed?.orders)) throw new Error('Ce texte ne contient pas de liste de commandes.');
  const incoming = parsed.orders.map(parseOrder).filter((o): o is TrackedOrder => o !== null);
  if (!incoming.length) throw new Error('Aucune commande lisible dans ce texte.');

  const byRef = new Map(current.map((o) => [o.ref, o]));
  for (const o of incoming) {
    const existing = byRef.get(o.ref);
    if (!existing || o.updatedAt > existing.updatedAt) byRef.set(o.ref, o);
  }
  return [...byRef.values()].sort(bySignificance);
}

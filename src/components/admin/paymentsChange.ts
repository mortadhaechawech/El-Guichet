import type { PaymentMethod } from '@/lib/payments';

/**
 * Describes a save in one line, for the commit message.
 *
 * "Paiements modifiés" on every save would make Historique useless: the whole
 * point of a log is to say which method was switched on, so naming the actual
 * change matters more than it looks.
 */
export function describeChange(before: PaymentMethod[], after: PaymentMethod[]): string {
  const prev = new Map(before.map((m) => [m.id, m]));
  const toggled: string[] = [];
  const reordered: string[] = [];
  const edited: string[] = [];

  for (const m of after) {
    const old = prev.get(m.id);
    if (!old) continue;
    if (old.enabled !== m.enabled) toggled.push(`${m.short.fr} ${m.enabled ? 'activé' : 'masqué'}`);
    if (old.order !== m.order) reordered.push(m.short.fr);
    const textChanged = (['label', 'short', 'summary', 'details'] as const).some((f) =>
      (['fr', 'ar', 'en'] as const).some((l) => old[f][l] !== m[f][l]),
    );
    if (textChanged) edited.push(m.short.fr);
  }

  // One change is the common case and deserves the clearest message.
  if (toggled.length === 1 && !reordered.length && !edited.length) {
    return `Paiement : ${toggled[0]}`;
  }
  if (!toggled.length && !reordered.length && edited.length === 1) {
    return `Paiement : textes de ${edited[0]} modifiés`;
  }
  if (!toggled.length && reordered.length && !edited.length) {
    return 'Paiement : ordre d’affichage modifié';
  }

  const parts: string[] = [];
  if (toggled.length) parts.push(toggled.join(', '));
  if (edited.length) parts.push(`textes de ${edited.join(', ')}`);
  if (reordered.length) parts.push('ordre modifié');
  return parts.length ? `Paiement : ${parts.join(' · ')}` : 'Paiement : enregistrement sans changement';
}

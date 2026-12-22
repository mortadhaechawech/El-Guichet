'use client';

import { Fragment, type ReactNode } from 'react';
import { useLocale } from '@/components/providers/LocaleProvider';
import { findMethod, methodListText, type PaymentMethodId } from '@/lib/payments';

/**
 * Article prose that names payment methods.
 *
 * A guide is the one place a method cannot be interpolated from a single
 * placeholder: it carries a paragraph of editorial text per method, which the
 * content file has no room for. So instead of generating the prose, the prose
 * stays written and the block around it disappears when the method is off.
 */

/** The active methods as a phrase: "D17", "D17 ou Flouci". */
export function Paiements() {
  const { locale } = useLocale();
  return <>{methodListText(locale)}</>;
}

/** Renders its children only while `id` is an active method. */
export function SiPaiement({ id, children }: { id: PaymentMethodId; children: ReactNode }) {
  const method = findMethod(id);
  if (!method?.enabled) return null;
  return <Fragment>{children}</Fragment>;
}

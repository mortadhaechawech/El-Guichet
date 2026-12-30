import NextLink from 'next/link';
import { getT } from '@/i18n/t';
import { route, type Locale } from '@/i18n';
import type { Product } from '@/lib/catalog';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ProductCard } from '@/components/ui/ProductCard';
import { Icon } from '@/components/ui/Icon';

export function ProductGridSection({
  locale,
  products,
  titleKey,
  neutral = false,
  showAll = true,
}: {
  locale: Locale;
  products: Product[];
  titleKey: 'featured' | 'promo';
  neutral?: boolean;
  showAll?: boolean;
}) {
  const t = getT(locale);
  if (!products.length) return null;

  return (
    <Section neutral={neutral}>
      <SectionHeading
        align="start"
        title={t(`home.${titleKey}.title`)}
        subtitle={t(`home.${titleKey}.subtitle`)}
        action={
          showAll ? (
            <NextLink href={route(locale, 'shop')} className="eg-btn eg-btn--outlined">
              {t('common.seeAll')}
              <Icon icon="arrowRight" size={16} />
            </NextLink>
          ) : undefined
        }
      />
      <div className="eg-cards eg-cards--2-2-4 eg-reveal-group">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} locale={locale} />
        ))}
      </div>
    </Section>
  );
}

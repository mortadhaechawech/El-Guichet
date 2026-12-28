'use client';

import NextLink from 'next/link';
import Button from '@mui/material/Button';
import { useLocale } from '@/components/providers/LocaleProvider';
import { route } from '@/i18n';
import type { Product } from '@/lib/catalog';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { RevealGroup, RevealItem } from '@/components/ui/Motion';
import { ProductCard } from '@/components/ui/ProductCard';
import { Iconify } from '@/components/ui/Iconify';

export function ProductGridSection({
  products,
  titleKey,
  neutral = false,
  showAll = true,
}: {
  products: Product[];
  titleKey: 'featured' | 'promo';
  neutral?: boolean;
  showAll?: boolean;
}) {
  const { locale, t } = useLocale();
  if (!products.length) return null;

  return (
    <Section neutral={neutral}>
      <SectionHeading
        align="start"
        title={t(`home.${titleKey}.title`)}
        subtitle={t(`home.${titleKey}.subtitle`)}
        action={
          showAll ? (
            <Button
              variant="outlined"
              color="inherit"
              component={NextLink}
              href={route(locale, 'shop')}
              endIcon={<Iconify icon="arrowRight" size={16} />}
            >
              {t('common.seeAll')}
            </Button>
          ) : undefined
        }
      />
      <RevealGroup
        sx={{
          display: 'grid',
          gap: 2.5,
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
        }}
      >
        {products.map((p) => (
          <RevealItem key={p.id} variant="scaleIn" sx={{ height: '100%' }}>
            <ProductCard product={p} />
          </RevealItem>
        ))}
      </RevealGroup>
    </Section>
  );
}

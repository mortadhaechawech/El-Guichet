import NextLink from 'next/link';
import { getT } from '@/i18n/t';
import { route, type Locale } from '@/i18n';
import { categories, localized, productsInCategory } from '@/lib/catalog';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Icon } from '@/components/ui/Icon';
import styles from './CategoryGrid.module.css';

export function CategoryGrid({ locale }: { locale: Locale }) {
  const t = getT(locale);

  return (
    <Section>
      <SectionHeading
        align="start"
        eyebrow={t('nav.categories')}
        title={t('home.categories.title')}
        subtitle={t('home.categories.subtitle')}
        action={
          <NextLink href={route(locale, 'shop')} className="eg-btn eg-btn--filled">
            {t('common.seeAll')}
            <Icon icon="arrowRight" size={16} />
          </NextLink>
        }
      />

      <div className="eg-cards eg-cards--1-2-3 eg-reveal-group">
        {categories.map((c) => {
          const count = productsInCategory(c.id).length;
          return (
            <NextLink key={c.id} href={`${route(locale, 'shop')}?c=${c.slug}`} className={styles.card}>
              <span
                className={styles.badge}
                style={{ color: c.accentColor, backgroundColor: `color-mix(in srgb, ${c.accentColor} 14%, transparent)` }}
              >
                <Icon icon={c.icon} size={26} />
              </span>
              <h3 className="eg-h6">{localized(c.name, locale)}</h3>
              <p className={`eg-body2 eg-dim ${styles.text}`}>{localized(c.description, locale)}</p>
              <span className={styles.more}>
                <span className="eg-subtitle2">{t('shop.results', { count })}</span>
                <Icon icon="arrowRight" size={16} />
              </span>
            </NextLink>
          );
        })}
      </div>
    </Section>
  );
}

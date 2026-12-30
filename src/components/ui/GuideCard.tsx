import NextLink from 'next/link';
import { getT } from '@/i18n/t';
import { route, type Locale } from '@/i18n';
import type { Guide } from '@/data/guides';
import { Icon } from './Icon';
import { ProductArt } from './ProductArt';
import styles from './GuideCard.module.css';

export function GuideCard({ guide, locale }: { guide: Guide; locale: Locale }) {
  const t = getT(locale);

  return (
    <NextLink href={route(locale, 'guides', guide.slug)} className={`eg-surface eg-lift ${styles.card}`}>
      <div className={styles.media}>
        <ProductArt icon={guide.icon} accentColor={guide.accentColor} style={{ aspectRatio: '16 / 9' }} />
      </div>
      <div className={styles.body}>
        <span className={styles.meta}>
          <Icon icon="clock" size={14} />
          <span className="eg-caption">{t('guides.readingTime', { count: guide.readingMinutes })}</span>
        </span>
        <h3 className={`eg-h6 ${styles.name}`}>{guide.title[locale]}</h3>
        <p className={`eg-body2 eg-dim ${styles.excerpt}`}>{guide.excerpt[locale]}</p>
        <span className={styles.more}>
          <span className="eg-subtitle2">{t('common.readGuide')}</span>
          <Icon icon="arrowRight" size={16} />
        </span>
      </div>
    </NextLink>
  );
}

import NextLink from 'next/link';
import { getT } from '@/i18n/t';
import { route, type Locale } from '@/i18n';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Icon } from '@/components/ui/Icon';
import { getFaq } from '@/data/faq';
import styles from './FaqPreview.module.css';

/**
 * The FAQ preview.
 *
 * `<details>` rather than MUI's `Accordion`: opening and closing a panel is
 * the browser's own behaviour, so the section is interactive with no
 * JavaScript at all, and it still works before — or without — hydration.
 */
export function FaqPreview({ locale, count = 5 }: { locale: Locale; count?: number }) {
  const t = getT(locale);
  const items = getFaq(locale).slice(0, count);

  return (
    <Section neutral>
      <SectionHeading title={t('home.faq.title')} subtitle={t('home.faq.subtitle')} />
      <div className={`eg-reveal ${styles.list}`}>
        {items.map((item, i) => (
          <details key={i} className={styles.item} open={i === 0}>
            <summary className={styles.summary}>
              <span className="eg-subtitle1">{item.q}</span>
              <Icon icon="chevronDown" size={20} className={styles.chevron} />
            </summary>
            <div className={styles.answer}>
              <p className="eg-body2">{item.a}</p>
            </div>
          </details>
        ))}
        <div className={styles.cta}>
          <NextLink href={route(locale, 'faq')} className="eg-btn eg-btn--large eg-btn--outlined">
            {t('common.seeAll')}
            <Icon icon="arrowRight" size={18} />
          </NextLink>
        </div>
      </div>
    </Section>
  );
}

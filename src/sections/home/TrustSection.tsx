import { getT } from '@/i18n/t';
import type { Locale } from '@/i18n';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Icon } from '@/components/ui/Icon';
import styles from './TrustSection.module.css';

const ITEMS = [
  { key: 'item1', icon: 'shield' },
  { key: 'item2', icon: 'lock' },
  { key: 'item3', icon: 'tag' },
  { key: 'item4', icon: 'check' },
] as const;

/**
 * Deliberately a list of commitments, not a wall of statistics: the site has no
 * customer count, no "years of experience" and no star rating, because none of
 * those can be verified yet.
 *
 * A server component: it prints four fixed lines of text.
 */
export function TrustSection({ locale }: { locale: Locale }) {
  const t = getT(locale);

  return (
    <Section>
      <SectionHeading title={t('home.trust.title')} subtitle={t('home.trust.subtitle')} />
      <div className={`eg-reveal-group ${styles.grid}`}>
        {ITEMS.map((item) => (
          <div key={item.key} className={styles.item}>
            <span className={styles.badge}>
              <Icon icon={item.icon} size={22} />
            </span>
            <div className="eg-stack eg-gap-075">
              <h3 className="eg-h6">{t(`home.trust.${item.key}.title`)}</h3>
              <p className="eg-body2 eg-dim">{t(`home.trust.${item.key}.text`)}</p>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

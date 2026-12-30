import NextLink from 'next/link';
import { getT } from '@/i18n/t';
import { route, type Locale } from '@/i18n';
import { enabledMethods } from '@/lib/payments';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Icon } from '@/components/ui/Icon';
import styles from './PaymentMethods.module.css';

export function PaymentMethodsSection({ locale }: { locale: Locale }) {
  const t = getT(locale);
  const methods = enabledMethods();

  return (
    <Section neutral>
      <SectionHeading title={t('home.payment.title')} subtitle={t('home.payment.subtitle')} />
      <div className="eg-cards eg-cards--1-2-4 eg-reveal-group">
        {methods.map((m) => (
          <div key={m.id} className={`eg-stack eg-gap-15 eg-shadow-card ${styles.card}`}>
            <span
              className={styles.badge}
              style={{ color: m.accent, backgroundColor: `color-mix(in srgb, ${m.accent} 14%, transparent)` }}
            >
              <Icon icon={m.icon} size={26} />
            </span>
            <h3 className="eg-h6">{m.label[locale]}</h3>
            <p className="eg-body2 eg-dim">{m.summary[locale]}</p>
          </div>
        ))}
      </div>

      <div className={styles.cta}>
        <NextLink href={route(locale, 'payment')} className="eg-btn eg-btn--large eg-btn--filled">
          {t('nav.payment')}
          <Icon icon="arrowRight" size={18} />
        </NextLink>
      </div>
    </Section>
  );
}

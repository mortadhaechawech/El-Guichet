import { getT } from '@/i18n/t';
import type { Locale } from '@/i18n';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Icon } from '@/components/ui/Icon';
import styles from './HowItWorksSteps.module.css';

const STEPS = [
  { key: 'step1', icon: 'tag' },
  { key: 'step2', icon: 'wallet' },
  { key: 'step3', icon: 'check' },
] as const;

/**
 * Choisir → Payer en dinars → Recevoir.
 *
 * `showHeading` is turned off on /comment-ca-marche, where the page's own H1
 * already says the same thing.
 */
export function HowItWorksSteps({
  locale,
  showHeading = true,
}: {
  locale: Locale;
  showHeading?: boolean;
}) {
  const t = getT(locale);

  return (
    <Section neutral>
      {showHeading ? (
        <SectionHeading title={t('home.steps.title')} subtitle={t('home.steps.subtitle')} />
      ) : (
        /* The step titles are <h3>; without the visible heading the outline
           would jump straight from the page <h1> to them. */
        <h2 className="eg-visually-hidden">{t('home.steps.title')}</h2>
      )}

      <div className={`eg-reveal-group ${styles.grid}`}>
        {STEPS.map((step, i) => (
          <div key={step.key} className={`eg-stack eg-gap-2 eg-shadow-card ${styles.card}`}>
            <div className="eg-row eg-gap-2">
              <span className={styles.badge}>
                <Icon icon={step.icon} size={28} />
              </span>
              {/* The big "01" is ordinal decoration: the step's own title
                  carries the meaning, so it is drawn with CSS `content`
                  rather than as text a screen reader or a contrast check
                  would treat as content. */}
              <span
                aria-hidden
                className={styles.ordinal}
                data-n={String(i + 1).padStart(2, '0')}
              />
            </div>
            <h3 className="eg-h5">{t(`home.steps.${step.key}.title`)}</h3>
            <p className="eg-body2 eg-dim">{t(`home.steps.${step.key}.text`)}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

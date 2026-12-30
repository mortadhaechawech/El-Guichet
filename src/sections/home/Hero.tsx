import NextLink from 'next/link';
import { getT } from '@/i18n/t';
import { route, type Locale } from '@/i18n';
import { Icon } from '@/components/ui/Icon';
import { enabledMethods } from '@/lib/payments';
import { HeroArt } from './HeroArt';
import styles from './Hero.module.css';

/**
 * The hero. A server component: it prints text and links and nothing else,
 * so there is no reason for it to reach the browser as JavaScript.
 *
 * It holds the `<h1>`, which Lighthouse reports as the page's LCP element.
 * While this section hydrated, that heading could not finish painting until
 * the main thread was free, which is where most of the 3.8s LCP came from.
 */
export function Hero({ locale }: { locale: Locale }) {
  const t = getT(locale);
  const methods = enabledMethods();

  return (
    <section className={styles.hero}>
      <div className="eg-container">
        <div className={styles.grid}>
          <div className={`eg-stack eg-gap-3 eg-reveal-group ${styles.col}`}>
            <span className={`eg-overline ${styles.eyebrow}`} style={{ color: 'var(--eg-accent)' }}>
              {t('home.hero.eyebrow')}
            </span>

            <h1 className="eg-h1" style={{ maxWidth: 620 }}>
              {t('home.hero.titleLine1')}{' '}
              <span className={styles.highlight}>{t('home.hero.titleHighlight')}</span>{' '}
              {t('home.hero.titleLine2')}
            </h1>

            <p className="eg-body1 eg-dim" style={{ maxWidth: 520 }}>
              {t('home.hero.subtitle')}
            </p>

            <div className={styles.ctas}>
              <NextLink href={route(locale, 'shop')} className="eg-btn eg-btn--large eg-btn--filled">
                {t('home.hero.ctaPrimary')}
                <Icon icon="arrowRight" size={18} />
              </NextLink>
              <NextLink href={route(locale, 'howItWorks')} className="eg-btn eg-btn--large eg-btn--outlined">
                {t('home.hero.ctaSecondary')}
              </NextLink>
            </div>

            <div className="eg-row eg-gap-1 eg-dim" style={{ paddingBlockStart: 'var(--mui-spacing)' }}>
              <Icon icon="lock" size={18} />
              <span className="eg-caption">{t('home.hero.noPassword')}</span>
            </div>

            <div className="eg-row eg-wrap eg-gap-1" style={{ paddingBlockStart: 'var(--mui-spacing)' }}>
              {methods.map((m) => (
                <span key={m.id} className="eg-chip">
                  <span style={{ color: m.accent, display: 'flex' }}>
                    <Icon icon={m.icon} size={16} />
                  </span>
                  <span className="eg-caption" style={{ fontWeight: 600 }}>
                    {m.label[locale]}
                  </span>
                </span>
              ))}
            </div>
          </div>

          <div className={`eg-reveal eg-reveal--scale ${styles.art}`}>
            <HeroArt />
          </div>
        </div>
      </div>
    </section>
  );
}

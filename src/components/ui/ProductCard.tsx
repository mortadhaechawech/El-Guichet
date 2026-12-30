import Link from 'next/link';
import { getT } from '@/i18n/t';
import { route, type Locale } from '@/i18n';
import {
  badgeOf,
  categoryArt,
  discountPercent,
  formatPrice,
  fromPrice,
  getCategory,
  localized,
  productArt,
  type Product,
} from '@/lib/catalog';
import { Icon } from './Icon';
import { ProductArt } from './ProductArt';
import { DiscountBadge, ProductBadge, StockBadge } from './Badges';
import styles from './ProductCard.module.css';

/**
 * The catalogue card: generated art, category eyebrow, name, from-price in
 * dinars with the old price struck through, delivery time and a stock pill.
 *
 * The whole card is one link, so there is a single tab stop and the hit area is
 * the full card on touch.
 *
 * A server component. It is the page's most repeated component — up to eight
 * on the home page and far more in the shop — so taking MUI out of it is what
 * removes most of the hydration work on both.
 */
export function ProductCard({
  product,
  locale,
  /* The grid sets this on its first row, which is what a visitor sees before
     scrolling. */
  priority = false,
}: {
  product: Product;
  locale: Locale;
  priority?: boolean;
}) {
  const t = getT(locale);
  const category = getCategory(product.category);
  const price = fromPrice(product);
  const badge = badgeOf(product);
  const bestDiscount = product.plans.reduce<number | null>((best, p) => {
    const d = discountPercent(p);
    return d && (!best || d > best) ? d : best;
  }, null);

  return (
    <Link href={route(locale, 'product', product.slug)} className={`eg-surface eg-lift ${styles.card}`}>
      <div className={styles.media}>
        <ProductArt
          {...categoryArt(product.category)}
          image={product.image || productArt(product.slug)}
          priority={priority}
          name={localized(product.name, locale)}
          alt={localized(product.name, locale)}
          style={{ aspectRatio: '1 / 1' }}
        />
        <div className={styles.badges}>
          {bestDiscount ? <DiscountBadge percent={bestDiscount} /> : null}
          {badge ? <ProductBadge badge={badge} label={t(`common.badges.${badge}`)} /> : null}
        </div>
      </div>

      <div className={styles.body}>
        {category ? (
          <span className="eg-overline" style={{ color: 'var(--eg-accent)' }}>
            {localized(category.name, locale)}
          </span>
        ) : null}

        <h3 className={`eg-h6 ${styles.name}`}>{localized(product.name, locale)}</h3>

        <div className={styles.price}>
          {price !== null ? (
            <>
              <span className="eg-caption eg-dim">{t('common.from')}</span>
              <p className="eg-h6" style={{ fontWeight: 700 }}>
                {formatPrice(price, locale)} {t('common.currency')}
              </p>
            </>
          ) : (
            /* Only a quote product reaches this now: anything else with no
               price is pulled from the shop rather than listed at a price
               nobody can read. */
            <span className="eg-subtitle2 eg-dim">
              {t(product.quoteOnly ? 'common.priceOnQuote' : 'common.priceToConfirm')}
            </span>
          )}
        </div>

        <div className={styles.spacer} />

        {/* Two cards sit side by side on a phone now, and on one line the
            delivery time was cut to "1 à 6…". Stacked, it reads in full. */}
        <div className={styles.foot}>
          <span className={styles.delivery}>
            <Icon icon="clock" size={16} />
            <span className={`eg-caption ${styles.nowrap}`}>{localized(product.deliveryTime, locale)}</span>
          </span>
          <StockBadge
            stock={product.stock}
            labels={{ in: t('common.inStock'), out: t('common.outOfStock'), onRequest: t('common.onRequest') }}
          />
        </div>
      </div>
    </Link>
  );
}

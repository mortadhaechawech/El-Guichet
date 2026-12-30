import type { StockStatus, Warranty } from '@/lib/catalog';
import { CONTACT, SITE, SOCIAL, WHATSAPP } from '@/config';
import { absolute } from '@/lib/seo';
import { getDictionary, localizedPath, type Locale } from '@/i18n';

/** The social profiles that are actually filled in; `sameAs` must not be empty. */
const SOCIAL_LINKS = Object.values(SOCIAL).filter((v): v is string => typeof v === 'string' && v.length > 0);

/**
 * Structured data is emitted as a `<script type="application/ld+json">` with a
 * stringified, escaped payload. `</script>` inside the JSON is escaped so a
 * product name can never break out of the tag.
 */
function JsonLd({ data }: { data: unknown }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

export function OrganizationJsonLd({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'Organization',
        '@id': `${absolute('/')}#organization`,
        name: SITE.name,
        url: absolute(localizedPath(locale, '/')),
        // A logo lets Google show the brand in its knowledge panel. It must be
        // a raster image it can fetch: an SVG favicon is not accepted here.
        logo: { '@type': 'ImageObject', url: absolute('/icon-512.png'), width: 512, height: 512 },
        image: absolute(`/og/${locale}.png`),
        description: dict.footer.about,
        slogan: dict.brand.tagline,
        ...(SOCIAL_LINKS.length ? { sameAs: SOCIAL_LINKS } : {}),
        areaServed: { '@type': 'Country', name: 'Tunisia' },
        address: { '@type': 'PostalAddress', addressLocality: CONTACT.city, addressCountry: CONTACT.country },
        email: CONTACT.email,
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'customer support',
            telephone: `+${WHATSAPP.number}`,
            availableLanguage: ['fr', 'ar', 'en'],
          },
          // A second entry rather than an email on the first: a ContactPoint
          // describes one way of reaching support, and Google reads the two
          // channels separately.
          {
            '@type': 'ContactPoint',
            contactType: 'customer support',
            email: CONTACT.email,
            availableLanguage: ['fr', 'ar', 'en'],
          },
        ],
      }}
    />
  );
}

export function ProductJsonLd({
  name,
  description,
  url,
  image,
  price,
  stock,
  category,
  warranty,
}: {
  name: string;
  description: string;
  url: string;
  /** Site-relative path to the product's card, e.g. /og/produit-netflix.png. */
  image: string;
  price: number | null;
  stock: StockStatus;
  category: string;
  warranty?: Warranty;
}) {
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'Product',
        name,
        description,
        url,
        image: [absolute(image)],
        category,
        // No `brand`. It declared elGuichet as the brand of ChatGPT Plus,
        // which is false: elGuichet is the seller, and `seller` below says so.
        // The real brand is OpenAI, Netflix, Valve — but the catalogue holds
        // no field for it, and Google would rather read nothing than read a
        // brand that contradicts the product name it is matching against.
        // Worth adding properly the day each product carries its vendor.
        // Only advertise an offer once a real price exists.
        ...(price !== null
          ? {
              offers: {
                '@type': 'Offer',
                price: String(price),
                priceCurrency: SITE.currency,
                // LimitedAvailability for "on request": the product is real
                // and orderable, but not off the shelf. PreOrder would claim a
                // release date that does not exist.
                availability: {
                  in: 'https://schema.org/InStock',
                  out: 'https://schema.org/OutOfStock',
                  'on-request': 'https://schema.org/LimitedAvailability',
                }[stock] as string,
                url,
                // Refer to the Organization node instead of repeating a bare
                // name: a seller with no url is an incomplete entity, and
                // Google reads the @id back to the one emitted site-wide.
                seller: { '@id': `${absolute('/')}#organization` },
                /*
                 * Delivery, as Google reads it for a merchant listing. The
                 * goods are digital, so nothing is shipped and nothing is
                 * charged for it: a rate of 0 in the offer's own currency,
                 * which is what the documentation asks for free delivery.
                 *
                 * Tunisia only, because that is who the shop prices for and
                 * takes payment from. The times are the ones the site already
                 * promises: an order is handled the same day or the next
                 * (`handlingTime` 0 to 1 day), and once it leaves there is no
                 * transit at all, the code or the activation arrives at once
                 * (`transitTime` 0). `DAY` is the unit code the documentation
                 * uses in its own example.
                 */
                shippingDetails: {
                  '@type': 'OfferShippingDetails',
                  shippingRate: { '@type': 'MonetaryAmount', value: '0', currency: SITE.currency },
                  shippingDestination: { '@type': 'DefinedRegion', addressCountry: CONTACT.country },
                  deliveryTime: {
                    '@type': 'ShippingDeliveryTime',
                    handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' },
                    transitTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'DAY' },
                  },
                },
                /*
                 * Returns, exactly as the refund page states them: a digital
                 * product that has been delivered — a gift-card code sent, a
                 * subscription activated — cannot be given back, so returns
                 * are not permitted. What the page grants before that point is
                 * cancellation of an order we have not carried out yet, which
                 * is not a return and has no place here.
                 *
                 * `merchantReturnDays`, `returnMethod` and `returnFees` are
                 * left out on purpose: the documentation asks for them only
                 * where a return window exists.
                 *
                 * This is not the warranty. A code that does not work, or a
                 * subscription that stops, is repaired or replaced under the
                 * guarantee the fiche states, which `warranty` below carries.
                 */
                hasMerchantReturnPolicy: {
                  '@type': 'MerchantReturnPolicy',
                  applicableCountry: CONTACT.country,
                  returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
                },
                // UN/CEFACT codes, which is what schema.org expects here:
                // DAY for a day, MON for a month.
                ...(warranty
                  ? {
                      warranty: {
                        '@type': 'WarrantyPromise',
                        durationOfWarranty: {
                          '@type': 'QuantitativeValue',
                          value: warranty.value,
                          unitCode: warranty.unit === 'month' ? 'MON' : 'DAY',
                        },
                      },
                    }
                  : {}),
              },
            }
          : {}),
      }}
    />
  );
}

export function FaqJsonLd({ items }: { items: { q: string; a: string }[] }) {
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: items.map((i) => ({
          '@type': 'Question',
          name: i.q,
          acceptedAnswer: { '@type': 'Answer', text: i.a },
        })),
      }}
    />
  );
}

export function ArticleJsonLd({
  headline,
  description,
  url,
  datePublished,
  dateModified,
  image,
}: {
  headline: string;
  description: string;
  url: string;
  datePublished: string;
  dateModified?: string;
  image?: string;
}) {
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline,
        description,
        url,
        datePublished,
        dateModified: dateModified ?? datePublished,
        ...(image ? { image: [absolute(image)] } : {}),
        // Both point at the Organization node the shell emits on every page,
        // rather than repeating a bare name Google cannot resolve.
        author: { '@id': `${absolute('/')}#organization` },
        publisher: { '@id': `${absolute('/')}#organization` },
      }}
    />
  );
}

export function BreadcrumbJsonLd({ items }: { items: { name: string; url: string }[] }) {
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((it, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: it.name,
          item: it.url,
        })),
      }}
    />
  );
}

/**
 * WebSite, with the search action.
 *
 * Emitted once, on the home page of each locale. `SearchAction` tells Google
 * the site has its own search and may earn a search box under the result —
 * the `q` parameter below is the one ShopView already reads, so the URL it
 * produces is a real, working search, not a promise.
 */
export function WebSiteJsonLd({ locale }: { locale: Locale }) {
  const home = absolute(localizedPath(locale, '/'));
  const shop = absolute(localizedPath(locale, '/boutique'));
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': `${home}#website`,
        name: SITE.name,
        url: home,
        inLanguage: locale,
        publisher: { '@id': `${absolute('/')}#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: { '@type': 'EntryPoint', urlTemplate: `${shop}?q={search_term_string}` },
          'query-input': 'required name=search_term_string',
        },
      }}
    />
  );
}

/**
 * An ordered list of products, for the shop and the category pages.
 *
 * Only names and URLs: the per-product detail belongs on the product page,
 * and repeating prices here would mean two places to keep correct.
 */
export function ItemListJsonLd({
  name,
  url,
  items,
}: {
  name: string;
  url: string;
  items: { name: string; url: string }[];
}) {
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name,
        url,
        numberOfItems: items.length,
        itemListElement: items.map((it, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: it.name,
          url: it.url,
        })),
      }}
    />
  );
}

import { CONTACT, SITE, WHATSAPP } from '@/config';
import { absolute } from '@/lib/seo';
import { getDictionary, localizedPath, type Locale } from '@/i18n';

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
        name: SITE.name,
        url: absolute(localizedPath(locale, '/')),
        description: dict.footer.about,
        slogan: dict.brand.tagline,
        areaServed: { '@type': 'Country', name: 'Tunisia' },
        address: { '@type': 'PostalAddress', addressLocality: CONTACT.city, addressCountry: CONTACT.country },
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'customer support',
            telephone: `+${WHATSAPP.number}`,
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
  price,
  inStock,
  category,
}: {
  name: string;
  description: string;
  url: string;
  price: number | null;
  inStock: boolean;
  category: string;
}) {
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'Product',
        name,
        description,
        url,
        category,
        brand: { '@type': 'Brand', name: SITE.name },
        // Only advertise an offer once a real price exists.
        ...(price !== null
          ? {
              offers: {
                '@type': 'Offer',
                price: String(price),
                priceCurrency: SITE.currency,
                availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
                url,
                seller: { '@type': 'Organization', name: SITE.name },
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
        author: { '@type': 'Organization', name: SITE.name },
        publisher: { '@type': 'Organization', name: SITE.name },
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

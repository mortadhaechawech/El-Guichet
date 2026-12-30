import { Hero } from '@/sections/home/Hero';
import { HowItWorksSteps } from '@/sections/home/HowItWorksSteps';
import { CategoryGrid } from '@/sections/home/CategoryGrid';
import { ProductGridSection } from '@/sections/home/FeaturedProducts';
import { PaymentMethodsSection } from '@/sections/home/PaymentMethods';
import { TrustSection } from '@/sections/home/TrustSection';
import { FaqPreview } from '@/sections/home/FaqPreview';
import { GuidesPreview } from '@/sections/home/GuidesPreview';
import { ReviewsSection } from '@/sections/ReviewsSection';
import { featuredProducts, promoProducts } from '@/lib/catalog';
import type { Locale } from '@/i18n';

/**
 * The home page.
 *
 * It takes the locale as a prop rather than reading context, because that is
 * what lets the sections below be server components: context is a client
 * feature, and one `useLocale()` in a section was enough to send the whole
 * section to the browser as JavaScript.
 */
export function HomeView({ locale }: { locale: Locale }) {
  const featured = featuredProducts().slice(0, 8);
  const promos = promoProducts().slice(0, 4);

  return (
    <>
      <Hero locale={locale} />
      <HowItWorksSteps locale={locale} />
      <CategoryGrid locale={locale} />
      <ProductGridSection locale={locale} products={featured} titleKey="featured" neutral />
      <ProductGridSection locale={locale} products={promos} titleKey="promo" />
      <PaymentMethodsSection locale={locale} />
      <TrustSection locale={locale} />
      <GuidesPreview locale={locale} />
      <ReviewsSection locale={locale} />
      <FaqPreview locale={locale} />
    </>
  );
}

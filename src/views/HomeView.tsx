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

export function HomeView() {
  const featured = featuredProducts().slice(0, 8);
  const promos = promoProducts().slice(0, 4);

  return (
    <>
      <Hero />
      <HowItWorksSteps />
      <CategoryGrid />
      <ProductGridSection products={featured} titleKey="featured" neutral />
      <ProductGridSection products={promos} titleKey="promo" />
      <PaymentMethodsSection />
      <TrustSection />
      <GuidesPreview />
      <ReviewsSection />
      <FaqPreview />
    </>
  );
}

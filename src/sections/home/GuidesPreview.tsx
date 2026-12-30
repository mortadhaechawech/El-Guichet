import NextLink from 'next/link';
import { getT } from '@/i18n/t';
import { route, type Locale } from '@/i18n';
import { sortedGuides } from '@/data/guides';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Icon } from '@/components/ui/Icon';
import { GuideCard } from '@/components/ui/GuideCard';

export function GuidesPreview({ locale }: { locale: Locale }) {
  const t = getT(locale);
  const guides = sortedGuides().slice(0, 3);
  if (!guides.length) return null;

  return (
    <Section neutral>
      <SectionHeading
        align="start"
        title={t('home.guides.title')}
        subtitle={t('home.guides.subtitle')}
        action={
          <NextLink href={route(locale, 'guides')} className="eg-btn eg-btn--outlined">
            {t('common.seeAll')}
            <Icon icon="arrowRight" size={16} />
          </NextLink>
        }
      />
      <div className="eg-cards eg-cards--1-3 eg-reveal-group">
        {guides.map((g) => (
          <GuideCard key={g.slug} guide={g} locale={locale} />
        ))}
      </div>
    </Section>
  );
}

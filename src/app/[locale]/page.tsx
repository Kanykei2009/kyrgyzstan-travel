import { setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/home/hero";
import { MapSection, RegionsSection, PopularSection, SeasonalSection, FindTripSection, CompareSection, HiddenSection, StaysSection, AiSection, StoriesSection, ExperiencesSection } from "@/components/home/sections";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <Hero />
      <MapSection />
      <RegionsSection />
      <PopularSection />
      <SeasonalSection />
      <FindTripSection />
      <CompareSection />
      <HiddenSection />
      <StaysSection />
      <AiSection />
      <StoriesSection />
      <ExperiencesSection />
    </>
  );
}

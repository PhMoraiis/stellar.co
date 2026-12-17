import CasesSection from "@/components/CasesSection";
import FAQ from "@/components/FAQ";
import FastAbout from "@/components/Fast-About";
import Hero from "@/components/Hero";
import PageShell from "@/components/PageShell";
import PreFooter from "@/components/PreFooter";
import Pricing from "@/components/Pricing";
import ServicesSection from "@/components/ServicesSection";
import Stats from "@/components/Stats";

export default async function Home() {
  return (
    <PageShell>
      <Hero />
      <FastAbout />
      <ServicesSection />
      <Stats />
      <CasesSection />
      <Pricing />
      <FAQ />
      <PreFooter />
    </PageShell>
  );
}

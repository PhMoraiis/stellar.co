import { notFound } from "next/navigation";
import CasesSection from "@/components/CasesSection";
import FAQ from "@/components/FAQ";
import FastAbout from "@/components/Fast-About";
import Hero from "@/components/Hero";
import PageShell from "@/components/PageShell";
import PreFooter from "@/components/PreFooter";
import Pricing from "@/components/Pricing";
import ServicesSection from "@/components/ServicesSection";
import Stats from "@/components/Stats";
import { isLang } from "@/lib/i18n";

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();

  return (
    <PageShell>
      <Hero />
      <FastAbout />
      <ServicesSection lang={lang} />
      <Stats />
      <CasesSection lang={lang} />
      <Pricing />
      <FAQ />
      <PreFooter />
    </PageShell>
  );
}

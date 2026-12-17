import FAQ from "@/components/FAQ";
import FastAbout from "@/components/Fast-About";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import PreFooter from "@/components/PreFooter";
import Pricing from "@/components/Pricing";
import ScrollToTop from "@/components/ScrollToTop";
import Stats from "@/components/Stats";

export default async function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <FastAbout />
        <Stats />
        <Pricing />
        <FAQ />
        <PreFooter />
      </main>
      <Footer />
      <ScrollToTop />
    </>
  );
}
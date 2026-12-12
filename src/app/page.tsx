import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import ScrollJourney from "@/components/landing/ScrollJourney";
import PricingSection from "@/components/landing/PricingSection";
import SifiraFooter from "@/components/landing/SifiraFooter";

export default function LandingPage() {
  return (
    <div className="w-full min-h-screen bg-[#f7f6f2] text-[#111315]">
      <Navbar />
      <main>
        <Hero />
        <ScrollJourney />
        <PricingSection />
      </main>
      <SifiraFooter />
    </div>
  );
}

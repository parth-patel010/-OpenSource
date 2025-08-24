import Navigation from "@/components/navigation";
import HeroSection from "@/components/hero-section";
import HowItWorksSection from "@/components/how-it-works-section";
import FeaturesSection from "@/components/features-section";
import DemoSection from "@/components/demo-section";
import PricingSection from "@/components/pricing-section";
import CTASection from "@/components/cta-section";
import Footer from "@/components/footer";
import CSSLiquidBackground from "@/components/css-liquid-background";

export default function Home() {
  return (
    <div className="min-h-screen relative">
      <CSSLiquidBackground />
      <div className="relative z-10">
        <Navigation />
        <HeroSection />
        <HowItWorksSection />
        <FeaturesSection />
        <DemoSection />
        <PricingSection />
        <CTASection />
        <Footer />
      </div>
    </div>
  );
}

import LandingNavbar from '../components/landing/LandingNavbar';
import HeroSection from '../components/landing/HeroSection';
import FeaturesSection from '../components/landing/FeaturesSection';
import HowItWorksSection from '../components/landing/HowItWorksSection';
import WhyChooseUsSection from '../components/landing/WhyChooseUsSection';
import PricingSection from '../components/landing/PricingSection';
import FooterSection from '../components/landing/FooterSection';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <LandingNavbar />
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <WhyChooseUsSection />
      <PricingSection />
      <FooterSection />
    </div>
  );
}

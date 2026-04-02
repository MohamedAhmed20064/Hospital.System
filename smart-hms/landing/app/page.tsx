import Navbar from "@/components/layout/Navbar";

// دي الصفحة الرئيسية للاندنج، بنجمع فيها كل السيكشنز
import Hero from "../components/sections/Hero";
import Features from "../components/sections/Features";
import HowItWorks from "../components/sections/HowItWorks";
import Pricing from "../components/sections/Pricing";
import Footer from "../components/sections/Footer";
import Navbar from "../components/layout/Navbar";

export default function HomePage() {
  return (
    <>
      {/* النافبار */}
      <Navbar />
      {/* الهيرو */}
      <Hero />
      {/* المميزات */}
      <Features />
      {/* إزاي النظام شغال */}
      <HowItWorks />
      {/* الأسعار */}
      <Pricing />
      {/* الفوتر */}
      <Footer />
    </>
  );
}

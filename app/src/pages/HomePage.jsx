import { useState } from 'react';
import Navbar from '../components/landing/Navbar';
import HeroSection from '../components/landing/HeroSection';
import HowItWorksSection from '../components/landing/HowItWorksSection';
import CapabilitiesSection from '../components/landing/CapabilitiesSection';
import UseCasesSection from '../components/landing/UseCasesSection';
import CtaSection from '../components/landing/CtaSection';
import Footer from '../components/landing/Footer';
import DemoModal from '../components/landing/DemoModal';

/**
 * ResolveX Marketing Landing Page built faithfully from Stitch specifications.
 */
export default function HomePage() {
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-cloud-white text-on-cloud-white">
      <Navbar />

      <main className="flex-1">
        <HeroSection />
        <HowItWorksSection />
        <CapabilitiesSection />
        <UseCasesSection />
        <CtaSection onBookDemo={() => setDemoOpen(true)} />
      </main>

      <Footer />
      <DemoModal isOpen={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  );
}

import { Header } from "@/components/Header";
import { HeroSection } from "@/components/HeroSection";
import { FeaturesSection } from "@/components/FeaturesSection";
import { ExecutivePitch } from "@/components/ExecutivePitch";
import { UploadSection } from "@/components/UploadSection";
import { DashboardSection } from "@/components/DashboardSection";
import { IntegrationsSection } from "@/components/IntegrationsSection";
import { ComplianceSection } from "@/components/ComplianceSection";
import { Footer } from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <HeroSection />
        <FeaturesSection />
        <ExecutivePitch />
        <UploadSection />
        <DashboardSection />
        <IntegrationsSection />
        <ComplianceSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;

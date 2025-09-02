import { Button } from "@/components/ui/button";
import { ArrowRight, FileCheck, Zap, Shield } from "lucide-react";
import heroImage from "@/assets/hero-image.jpg";

export const HeroSection = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-dashboard py-20">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                <Zap className="w-3 h-3 mr-1" />
                70% Faster Test Case Generation
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
                AI-Powered <span className="bg-gradient-hero bg-clip-text text-transparent">Healthcare</span> Test Automation
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed">
                Generate comprehensive, regulatory-compliant test cases from your requirements documents in minutes, not weeks. Built for FDA, IEC 62304, and ISO standards.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" className="bg-gradient-hero hover:shadow-glow transition-all text-base">
                Start Free Trial
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button variant="outline" size="lg" className="text-base">
                View Demo
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-8 border-t">
              <div className="text-center">
                <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-2 mx-auto">
                  <FileCheck className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-sm mb-1">Multi-Format</h3>
                <p className="text-xs text-muted-foreground">PDF, Word, XML, Markdown</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center w-12 h-12 bg-accent/10 rounded-lg mb-2 mx-auto">
                  <Shield className="h-6 w-6 text-accent" />
                </div>
                <h3 className="font-semibold text-sm mb-1">Compliant</h3>
                <p className="text-xs text-muted-foreground">FDA, ISO, IEC standards</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center w-12 h-12 bg-info/10 rounded-lg mb-2 mx-auto">
                  <Zap className="h-6 w-6 text-info" />
                </div>
                <h3 className="font-semibold text-sm mb-1">Enterprise</h3>
                <p className="text-xs text-muted-foreground">Jira, Azure, Polarion</p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="relative rounded-2xl overflow-hidden shadow-enterprise">
              <img 
                src={heroImage} 
                alt="AI-powered healthcare test case generation platform"
                className="w-full h-auto object-cover"
              />
              <div className="absolute inset-0 bg-gradient-hero/10"></div>
            </div>
            <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-hero rounded-full opacity-20 blur-xl"></div>
            <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-accent/30 rounded-full opacity-20 blur-xl"></div>
          </div>
        </div>
      </div>
    </section>
  );
};
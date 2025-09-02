import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ArrowRight, Zap } from "lucide-react";
import integrationsImage from "@/assets/integrations-dashboard.jpg";

const integrations = [
  { name: "Jira", description: "Native API integration with bidirectional sync", status: "Available" },
  { name: "Azure DevOps", description: "Work items, test plans, and pipeline integration", status: "Available" },
  { name: "Polarion", description: "Requirements and test management sync", status: "Available" },
  { name: "TestRail", description: "Test case and result synchronization", status: "Coming Soon" },
  { name: "PTC Integrity", description: "Lifecycle management integration", status: "Coming Soon" },
  { name: "IBM DOORS", description: "Requirements traceability matrix", status: "Available" }
];

export const IntegrationsSection = () => {
  return (
    <section id="integrations" className="py-20 bg-gradient-dashboard">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Seamless Enterprise Integrations
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Connect directly with your existing ALM platforms and development tools. Deploy generated test cases instantly to your preferred workflow management system.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <Card className="shadow-enterprise bg-card border-0 overflow-hidden">
              <div className="relative">
                <img 
                  src={integrationsImage} 
                  alt="Enterprise integrations dashboard showing connections to various ALM platforms"
                  className="w-full h-64 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-hero/10"></div>
                <div className="absolute top-4 left-4 flex items-center space-x-2">
                  <div className="w-3 h-3 bg-success rounded-full animate-pulse"></div>
                  <span className="text-xs font-medium text-white bg-black/50 px-2 py-1 rounded-full">
                    Live Sync Active
                  </span>
                </div>
              </div>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Integration Status</h3>
                  <div className="flex items-center text-success text-sm">
                    <CheckCircle2 className="h-4 w-4 mr-1" />
                    All Systems Connected
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <div className="text-lg font-bold text-primary">3</div>
                    <div className="text-xs text-muted-foreground">Active Syncs</div>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <div className="text-lg font-bold text-accent">847</div>
                    <div className="text-xs text-muted-foreground">Cases Deployed</div>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <div className="text-lg font-bold text-info">99.9%</div>
                    <div className="text-xs text-muted-foreground">Uptime</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <div className="space-y-4">
              {integrations.map((integration, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-card rounded-lg shadow-card border">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-gradient-hero rounded-lg flex items-center justify-center">
                      <Zap className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm">{integration.name}</h4>
                      <p className="text-xs text-muted-foreground">{integration.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      integration.status === 'Available' 
                        ? 'bg-success/10 text-success' 
                        : 'bg-warning/10 text-warning'
                    }`}>
                      {integration.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-6 border-t">
              <h3 className="font-semibold mb-3">Enterprise Features</h3>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  <span>Bidirectional real-time synchronization</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  <span>Custom field mapping and transformation</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  <span>Automated workflow triggers and notifications</span>
                </div>
              </div>
              
              <Button className="mt-4 bg-gradient-hero hover:shadow-glow transition-all">
                Configure Integrations
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
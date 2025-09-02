import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, CheckCircle2, FileCheck, Lock } from "lucide-react";
import complianceImage from "@/assets/compliance-icons.jpg";

const standards = [
  {
    name: "FDA 21 CFR Part 820",
    description: "Quality System Regulation compliance for medical devices",
    coverage: "98%",
    status: "Certified"
  },
  {
    name: "IEC 62304",
    description: "Medical device software lifecycle processes",
    coverage: "96%",
    status: "Certified"
  },
  {
    name: "ISO 13485",
    description: "Medical devices quality management systems",
    coverage: "94%",
    status: "Certified"
  },
  {
    name: "ISO 9001",
    description: "Quality management systems requirements",
    coverage: "97%",
    status: "Certified"
  },
  {
    name: "ISO 27001",
    description: "Information security management systems",
    coverage: "95%",
    status: "Certified"
  },
  {
    name: "GDPR",
    description: "General Data Protection Regulation compliance",
    coverage: "100%",
    status: "Compliant"
  }
];

export const ComplianceSection = () => {
  return (
    <section id="compliance" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Built for Regulatory Excellence
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Every test case generated includes embedded compliance rules and automatic traceability matrix generation to ensure your medical device meets the strictest regulatory standards.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          <Card className="shadow-enterprise bg-gradient-card border-0">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-primary" />
              </div>
              <CardTitle>Automated Compliance</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-muted-foreground">
                Built-in rules engine automatically applies regulatory requirements to every generated test case, ensuring consistent compliance across all projects.
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-enterprise bg-gradient-card border-0">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileCheck className="h-8 w-8 text-accent" />
              </div>
              <CardTitle>Traceability Matrix</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-muted-foreground">
                Automatic generation of complete traceability matrices linking requirements to test cases, enabling seamless audit trails and regulatory submissions.
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-enterprise bg-gradient-card border-0">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-info/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lock className="h-8 w-8 text-info" />
              </div>
              <CardTitle>Data Security</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-muted-foreground">
                Enterprise-grade security with encryption at rest and in transit, role-based access controls, and comprehensive audit logging for GDPR compliance.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="grid gap-4">
              {standards.map((standard, index) => (
                <Card key={index} className="shadow-card bg-card border-0">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-sm">{standard.name}</h4>
                      <Badge variant={standard.status === 'Certified' ? 'default' : 'secondary'} className="text-xs">
                        {standard.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-3">{standard.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <CheckCircle2 className="h-4 w-4 text-success" />
                        <span className="text-xs">Coverage: {standard.coverage}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div className="relative">
            <Card className="shadow-enterprise bg-card border-0 overflow-hidden">
              <div className="relative">
                <img 
                  src={complianceImage} 
                  alt="Healthcare compliance standards and regulatory certification icons"
                  className="w-full h-80 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-hero/20"></div>
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="bg-card/90 backdrop-blur-sm rounded-lg p-4">
                    <h3 className="font-semibold mb-2 flex items-center">
                      <Shield className="h-4 w-4 mr-2 text-primary" />
                      Compliance Dashboard
                    </h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-lg font-bold text-success">99.2%</div>
                        <div className="text-xs text-muted-foreground">Overall Score</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-primary">6</div>
                        <div className="text-xs text-muted-foreground">Standards Met</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
            
            <div className="absolute -top-6 -left-6 w-24 h-24 bg-accent/20 rounded-full blur-xl"></div>
            <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-primary/10 rounded-full blur-xl"></div>
          </div>
        </div>
      </div>
    </section>
  );
};
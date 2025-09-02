import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Brain, GitBranch, BarChart3, Shield, Clock } from "lucide-react";

const features = [
  {
    icon: Upload,
    title: "Multi-Format Document Processing",
    description: "Upload PDF, Word, XML, Markdown, and plain text requirements. Our AI understands complex healthcare documentation and extracts key test scenarios automatically.",
    color: "text-primary"
  },
  {
    icon: Brain,
    title: "AI-Powered Test Generation",
    description: "Advanced language models trained on healthcare regulations generate comprehensive test cases with full traceability to source requirements.",
    color: "text-accent"
  },
  {
    icon: Shield,
    title: "Regulatory Compliance",
    description: "Built-in compliance rules for FDA, IEC 62304, ISO 9001, ISO 13485, and ISO 27001 ensure your test cases meet regulatory standards.",
    color: "text-info"
  },
  {
    icon: GitBranch,
    title: "Enterprise Integrations",
    description: "Native bidirectional sync with Jira, Polarion, Azure DevOps, and other ALM platforms. Deploy test cases directly to your existing workflows.",
    color: "text-warning"
  },
  {
    icon: BarChart3,
    title: "Analytics & Reporting",
    description: "Track generation metrics, compliance coverage, and manual effort savings with comprehensive dashboards and automated reporting.",
    color: "text-success"
  },
  {
    icon: Clock,
    title: "5-Minute Processing",
    description: "Process 50-page requirement documents and generate complete test suites in under 5 minutes with 99.9% uptime guarantee.",
    color: "text-destructive"
  }
];

export const FeaturesSection = () => {
  return (
    <section id="features" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Powerful Features for Healthcare Teams
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Everything you need to automate test case generation while maintaining the highest standards of regulatory compliance and traceability.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="shadow-card hover:shadow-enterprise transition-all duration-300 bg-gradient-card border-0">
              <CardHeader>
                <div className={`w-12 h-12 rounded-lg bg-card flex items-center justify-center mb-4 shadow-sm`}>
                  <feature.icon className={`h-6 w-6 ${feature.color}`} />
                </div>
                <CardTitle className="text-xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
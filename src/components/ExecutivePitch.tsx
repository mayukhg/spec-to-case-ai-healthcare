import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, Clock, Shield, DollarSign, Users, Target, ArrowRight } from "lucide-react";

const metrics = [
  {
    icon: TrendingUp,
    value: "70%",
    label: "Reduction in Test Creation Time",
    description: "From weeks to hours"
  },
  {
    icon: DollarSign,
    value: "$2.4M",
    label: "Annual Cost Savings",
    description: "Per 100-person QA team"
  },
  {
    icon: Clock,
    value: "5 min",
    label: "Processing Time",
    description: "50-page requirements doc"
  },
  {
    icon: Shield,
    value: "100%",
    label: "Regulatory Compliance",
    description: "FDA, ISO, IEC standards"
  }
];

const businessDrivers = [
  {
    title: "Accelerate Time-to-Market",
    description: "Reduce product development cycles by eliminating test case bottlenecks",
    impact: "3-6 months faster releases"
  },
  {
    title: "Scale QA Operations",
    description: "Handle 10x more requirements without proportional headcount increase",
    impact: "90% efficiency improvement"
  },
  {
    title: "Ensure Regulatory Compliance",
    description: "Built-in compliance rules prevent costly regulatory delays",
    impact: "$50M+ risk mitigation"
  },
  {
    title: "Enterprise Integration",
    description: "Seamless integration with existing ALM platforms and workflows",
    impact: "Zero disruption deployment"
  }
];

export const ExecutivePitch = () => {
  return (
    <section className="py-20 bg-gradient-dashboard">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-primary/10 text-primary border border-primary/20 mb-6">
            <Target className="w-4 h-4 mr-2" />
            Executive Brief
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Transform Healthcare QA with <span className="bg-gradient-hero bg-clip-text text-transparent">AI Automation</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-4xl mx-auto leading-relaxed">
            Reduce manual testing effort by 70%, ensure 100% regulatory compliance, and accelerate product delivery with our AI-powered test case generation platform.
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {metrics.map((metric, index) => (
            <Card key={index} className="text-center shadow-card hover:shadow-enterprise transition-all duration-300 bg-gradient-card border-0">
              <CardContent className="pt-6">
                <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-4 mx-auto">
                  <metric.icon className="h-6 w-6 text-primary" />
                </div>
                <div className="text-3xl font-bold text-foreground mb-2">{metric.value}</div>
                <div className="font-semibold text-foreground mb-1">{metric.label}</div>
                <div className="text-sm text-muted-foreground">{metric.description}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Business Value Proposition */}
        <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
          <div>
            <h3 className="text-2xl font-bold text-foreground mb-6">Executive Summary</h3>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                Healthcare software companies face a critical bottleneck: manual test case creation from complex regulatory requirements. This process consumes 60-80% of QA team capacity and delays product launches by months.
              </p>
              <p>
                Our AI-powered platform automates this entire workflow, generating comprehensive, compliant test cases from any requirements format in minutes. The result: dramatically faster product delivery, reduced costs, and zero compromise on regulatory compliance.
              </p>
              <p className="text-foreground font-semibold">
                ROI realized within 3 months of deployment across enterprise healthcare software teams.
              </p>
            </div>
          </div>
          
          <div className="space-y-6">
            <Card className="shadow-card bg-gradient-card border-0">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="h-5 w-5 mr-2 text-primary" />
                  Market Opportunity
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Healthcare Software Testing Market</span>
                  <span className="font-semibold">$8.2B by 2027</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Manual Testing Costs (Annual)</span>
                  <span className="font-semibold">$120K per QA engineer</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Regulatory Compliance Failures</span>
                  <span className="font-semibold text-destructive">$50M+ average cost</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Business Drivers */}
        <div className="mb-16">
          <h3 className="text-2xl font-bold text-foreground text-center mb-12">Strategic Business Impact</h3>
          <div className="grid md:grid-cols-2 gap-8">
            {businessDrivers.map((driver, index) => (
              <Card key={index} className="shadow-card hover:shadow-enterprise transition-all duration-300 bg-gradient-card border-0">
                <CardHeader>
                  <CardTitle className="text-lg">{driver.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-3">{driver.description}</p>
                  <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-success/10 text-success border border-success/20">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    {driver.impact}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Investment & Timeline */}
        <div className="text-center">
          <Card className="max-w-4xl mx-auto shadow-enterprise bg-gradient-card border-0">
            <CardHeader>
              <CardTitle className="text-2xl">Implementation Timeline & Investment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="grid md:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary mb-2">Week 1-2</div>
                  <div className="font-semibold mb-2">Setup & Integration</div>
                  <div className="text-sm text-muted-foreground">Connect existing ALM platforms, configure compliance rules</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent mb-2">Week 3-4</div>
                  <div className="font-semibold mb-2">Pilot Deployment</div>
                  <div className="text-sm text-muted-foreground">Test with select projects, validate outputs, train teams</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-success mb-2">Month 2+</div>
                  <div className="font-semibold mb-2">Full Production</div>
                  <div className="text-sm text-muted-foreground">Enterprise-wide deployment, ROI realization</div>
                </div>
              </div>
              
              <div className="pt-6 border-t">
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Button size="lg" className="bg-gradient-hero hover:shadow-glow transition-all">
                    Schedule Executive Demo
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="lg">
                    Download Business Case
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground mt-4">
                  45-minute presentation • Custom ROI analysis • Implementation roadmap
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};
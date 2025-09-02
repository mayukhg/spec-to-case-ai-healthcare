import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, FileCheck, Clock, Shield, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient, AnalyticsMetrics } from "@/lib/api";
import { toast } from "sonner";

export const DashboardSection = () => {
  const { isAuthenticated, user } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchAnalytics();
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated, user]);

  const fetchAnalytics = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.getAnalyticsDashboard({
        period: 'monthly',
        organizationId: user?.organizationId,
      });

      if (response.success && response.data) {
        setAnalytics(response.data);
      } else {
        throw new Error(response.error?.message || 'Failed to fetch analytics');
      }
    } catch (error) {
      console.error('Analytics fetch error:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setIsLoading(false);
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
  };

  const formatTime = (hours: number) => {
    if (hours >= 24) {
      const days = Math.floor(hours / 24);
      const remainingHours = Math.floor(hours % 24);
      return `${days}d ${remainingHours}h`;
    }
    return `${Math.floor(hours)}h`;
  };

  if (!isAuthenticated) {
    return (
      <section id="dashboard" className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Real-Time Analytics & Insights
            </h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              Please log in to view your analytics dashboard and track the impact of automation on your development lifecycle.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="dashboard" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Real-Time Analytics & Insights
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Monitor your test generation pipeline, track compliance coverage, and measure the impact of automation on your development lifecycle.
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">Loading analytics...</span>
          </div>
        ) : (
          <>
            <div className="grid lg:grid-cols-4 gap-6 mb-12">
              <Card className="shadow-card bg-gradient-card border-0">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Test Cases Generated</CardTitle>
                  <FileCheck className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {analytics ? formatNumber(analytics.testCasesGenerated) : '0'}
                  </div>
                  <p className="text-xs text-success flex items-center">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    +23% from last month
                  </p>
                </CardContent>
              </Card>

              <Card className="shadow-card bg-gradient-card border-0">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Time Saved</CardTitle>
                  <Clock className="h-4 w-4 text-accent" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {analytics ? formatTime(analytics.timeSaved) : '0h'}
                  </div>
                  <p className="text-xs text-success flex items-center">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    +18% efficiency gain
                  </p>
                </CardContent>
              </Card>

              <Card className="shadow-card bg-gradient-card border-0">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
                  <Shield className="h-4 w-4 text-info" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {analytics ? `${analytics.complianceScore.toFixed(1)}%` : '0%'}
                  </div>
                  <p className="text-xs text-success flex items-center">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    +2.1% this quarter
                  </p>
                </CardContent>
              </Card>

              <Card className="shadow-card bg-gradient-card border-0">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
                  <TrendingUp className="h-4 w-4 text-warning" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {analytics ? analytics.activeProjects : '0'}
                  </div>
                  <p className="text-xs text-muted-foreground">Across 3 teams</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
              <Card className="shadow-enterprise bg-card border-0">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Shield className="h-5 w-5 mr-2 text-primary" />
                    Compliance Coverage
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {analytics?.complianceBreakdown ? (
                    Object.entries(analytics.complianceBreakdown).map(([standard, score]) => (
                      <div key={standard} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>{standard.replace(/_/g, ' ')}</span>
                          <span className="font-medium">{score}%</span>
                        </div>
                        <Progress value={score} className="h-2" />
                      </div>
                    ))
                  ) : (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>FDA Requirements</span>
                        <span className="font-medium">94%</span>
                      </div>
                      <Progress value={94} className="h-2" />
                      <div className="flex justify-between text-sm">
                        <span>IEC 62304</span>
                        <span className="font-medium">98%</span>
                      </div>
                      <Progress value={98} className="h-2" />
                      <div className="flex justify-between text-sm">
                        <span>ISO 13485</span>
                        <span className="font-medium">91%</span>
                      </div>
                      <Progress value={91} className="h-2" />
                      <div className="flex justify-between text-sm">
                        <span>ISO 27001</span>
                        <span className="font-medium">96%</span>
                      </div>
                      <Progress value={96} className="h-2" />
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="shadow-enterprise bg-card border-0">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <FileCheck className="h-5 w-5 mr-2 text-accent" />
                    Recent Test Generation
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium text-sm">Medical Device Requirements</p>
                        <p className="text-xs text-muted-foreground">145 test cases generated</p>
                      </div>
                      <div className="text-xs text-success font-medium">Complete</div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium text-sm">Software Safety Specs</p>
                        <p className="text-xs text-muted-foreground">89 test cases generated</p>
                      </div>
                      <div className="text-xs text-success font-medium">Complete</div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium text-sm">Cybersecurity Framework</p>
                        <p className="text-xs text-muted-foreground">Processing... 67%</p>
                      </div>
                      <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="w-2/3 h-full bg-primary"></div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
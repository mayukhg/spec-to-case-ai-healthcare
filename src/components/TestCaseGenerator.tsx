import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient, Document, TestCase } from "@/lib/api";
import { toast } from "sonner";
import { Loader2, Play, FileText, CheckCircle2 } from "lucide-react";

interface TestCaseGeneratorProps {
  document: Document;
  onTestCasesGenerated?: (testCases: TestCase[]) => void;
}

export const TestCaseGenerator: React.FC<TestCaseGeneratorProps> = ({
  document,
  onTestCasesGenerated,
}) => {
  const { isAuthenticated } = useAuth();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedTestCases, setGeneratedTestCases] = useState<TestCase[]>([]);
  const [options, setOptions] = useState({
    complianceStandards: ["FDA_21_CFR_820", "IEC_62304"],
    includeTraceability: true,
    priority: "medium" as const,
    category: "",
    customPrompt: "",
  });

  const complianceStandards = [
    { value: "FDA_21_CFR_820", label: "FDA 21 CFR Part 820" },
    { value: "IEC_62304", label: "IEC 62304" },
    { value: "ISO_13485", label: "ISO 13485" },
    { value: "ISO_9001", label: "ISO 9001" },
    { value: "ISO_27001", label: "ISO 27001" },
    { value: "GDPR", label: "GDPR" },
    { value: "HIPAA", label: "HIPAA" },
  ];

  const priorities = [
    { value: "critical", label: "Critical" },
    { value: "high", label: "High" },
    { value: "medium", label: "Medium" },
    { value: "low", label: "Low" },
  ];

  const handleGenerate = async () => {
    if (!isAuthenticated) {
      toast.error("Please log in to generate test cases");
      return;
    }

    if (document.status !== "processed") {
      toast.error("Document must be processed before generating test cases");
      return;
    }

    setIsGenerating(true);
    try {
      const response = await apiClient.generateTestCases({
        documentId: document.id,
        options,
      });

      if (response.success && response.data) {
        setGeneratedTestCases(response.data.testCases);
        onTestCasesGenerated?.(response.data.testCases);
        toast.success(`Generated ${response.data.testCases.length} test cases successfully!`);
      } else {
        throw new Error(response.error?.message || "Failed to generate test cases");
      }
    } catch (error) {
      console.error("Test case generation error:", error);
      toast.error(error instanceof Error ? error.message : "Failed to generate test cases");
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleComplianceStandard = (standard: string) => {
    setOptions(prev => ({
      ...prev,
      complianceStandards: prev.complianceStandards.includes(standard)
        ? prev.complianceStandards.filter(s => s !== standard)
        : [...prev.complianceStandards, standard],
    }));
  };

  if (!isAuthenticated) {
    return (
      <Card className="shadow-enterprise bg-card border-0">
        <CardContent className="p-6">
          <div className="text-center">
            <p className="text-muted-foreground">Please log in to generate test cases</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="shadow-enterprise bg-card border-0">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Play className="h-5 w-5 mr-2 text-primary" />
            Generate Test Cases
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select
                value={options.priority}
                onValueChange={(value) => setOptions(prev => ({ ...prev, priority: value as any }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {priorities.map((priority) => (
                    <SelectItem key={priority.value} value={priority.value}>
                      {priority.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Category (Optional)</Label>
              <Select
                value={options.category}
                onValueChange={(value) => setOptions(prev => ({ ...prev, category: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="functional">Functional</SelectItem>
                  <SelectItem value="security">Security</SelectItem>
                  <SelectItem value="performance">Performance</SelectItem>
                  <SelectItem value="usability">Usability</SelectItem>
                  <SelectItem value="compliance">Compliance</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Compliance Standards</Label>
            <div className="flex flex-wrap gap-2">
              {complianceStandards.map((standard) => (
                <div key={standard.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={standard.value}
                    checked={options.complianceStandards.includes(standard.value)}
                    onCheckedChange={() => toggleComplianceStandard(standard.value)}
                  />
                  <Label htmlFor={standard.value} className="text-sm">
                    {standard.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="include-traceability"
                checked={options.includeTraceability}
                onCheckedChange={(checked) => setOptions(prev => ({ ...prev, includeTraceability: !!checked }))}
              />
              <Label htmlFor="include-traceability">Include Traceability Matrix</Label>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="custom-prompt">Custom Instructions (Optional)</Label>
            <Textarea
              id="custom-prompt"
              placeholder="Add any specific instructions for test case generation..."
              value={options.customPrompt}
              onChange={(e) => setOptions(prev => ({ ...prev, customPrompt: e.target.value }))}
              rows={3}
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={isGenerating || document.status !== "processed"}
            className="w-full bg-gradient-hero hover:shadow-glow transition-all"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Test Cases...
              </>
            ) : (
              <>
                <Play className="mr-2 h-4 w-4" />
                Generate Test Cases
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {generatedTestCases.length > 0 && (
        <Card className="shadow-enterprise bg-card border-0">
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="h-5 w-5 mr-2 text-accent" />
              Generated Test Cases ({generatedTestCases.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {generatedTestCases.map((testCase) => (
                <div key={testCase.id} className="p-4 border rounded-lg bg-muted/30">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-sm">{testCase.title}</h4>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="text-xs">
                        {testCase.priority}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {testCase.category}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{testCase.description}</p>
                  
                  <div className="space-y-2">
                    <h5 className="text-xs font-medium text-muted-foreground">Test Steps:</h5>
                    <ol className="text-sm space-y-1">
                      {testCase.steps.map((step) => (
                        <li key={step.id} className="flex items-start space-x-2">
                          <span className="text-muted-foreground">{step.stepNumber}.</span>
                          <span>{step.action}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="mt-3 pt-3 border-t">
                    <h5 className="text-xs font-medium text-muted-foreground mb-1">Expected Result:</h5>
                    <p className="text-sm">{testCase.expectedResult}</p>
                  </div>

                  {testCase.complianceStandards.length > 0 && (
                    <div className="mt-3 pt-3 border-t">
                      <h5 className="text-xs font-medium text-muted-foreground mb-2">Compliance Standards:</h5>
                      <div className="flex flex-wrap gap-1">
                        {testCase.complianceStandards.map((standard) => (
                          <Badge key={standard} variant="outline" className="text-xs">
                            {standard.replace(/_/g, ' ')}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

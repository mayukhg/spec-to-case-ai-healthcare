import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, FileText, CheckCircle2, ArrowRight } from "lucide-react";

export const UploadSection = () => {
  return (
    <section className="py-20 bg-gradient-dashboard">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              Upload Once, Generate Hundreds of Test Cases
            </h2>
            <p className="text-lg text-muted-foreground">
              Simply drag and drop your requirements documents. Our AI analyzes the content, understands regulatory context, and generates comprehensive test cases with full traceability.
            </p>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <CheckCircle2 className="h-5 w-5 text-success" />
                <span className="text-sm">Supports PDF, Word, XML, Markdown formats</span>
              </div>
              <div className="flex items-center space-x-3">
                <CheckCircle2 className="h-5 w-5 text-success" />
                <span className="text-sm">Automatic compliance rule application</span>
              </div>
              <div className="flex items-center space-x-3">
                <CheckCircle2 className="h-5 w-5 text-success" />
                <span className="text-sm">Real-time processing status updates</span>
              </div>
            </div>

            <Button className="bg-gradient-hero hover:shadow-glow transition-all">
              Try Upload Demo
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>

          <div className="relative">
            <Card className="shadow-enterprise bg-card border-0">
              <CardContent className="p-8">
                <div className="border-2 border-dashed border-border rounded-lg p-12 text-center bg-muted/30">
                  <div className="flex items-center justify-center w-16 h-16 bg-primary/10 rounded-lg mb-4 mx-auto">
                    <Upload className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Drop your requirements here</h3>
                  <p className="text-sm text-muted-foreground mb-4">Or click to browse files</p>
                  <Button variant="outline" size="sm">Select Files</Button>
                </div>

                <div className="mt-6 space-y-3">
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FileText className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">FDA_Requirements_v2.1.pdf</span>
                    </div>
                    <CheckCircle2 className="h-4 w-4 text-success" />
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FileText className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">IEC_62304_Specs.docx</span>
                    </div>
                    <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                      <div className="w-3/4 h-full bg-primary"></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="absolute -top-6 -right-6 w-20 h-20 bg-gradient-hero rounded-full opacity-10 blur-xl"></div>
          </div>
        </div>
      </div>
    </section>
  );
};
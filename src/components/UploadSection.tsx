import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, FileText, CheckCircle2, ArrowRight, AlertCircle, Loader2 } from "lucide-react";
import { useState, useCallback, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient, Document } from "@/lib/api";
import { toast } from "sonner";

export const UploadSection = () => {
  const { isAuthenticated } = useAuth();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  }, []);

  const handleFiles = async (files: FileList) => {
    if (!isAuthenticated) {
      toast.error("Please log in to upload documents");
      return;
    }

    const file = files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/xml', 'text/xml', 'text/markdown', 'text/plain'];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Unsupported file type. Please upload PDF, Word, XML, Markdown, or TXT files.");
      return;
    }

    // Validate file size (50MB limit)
    if (file.size > 50 * 1024 * 1024) {
      toast.error("File size must be less than 50MB");
      return;
    }

    setIsUploading(true);
    
    try {
      const response = await apiClient.uploadDocument(file);
      
      if (response.success && response.data) {
        setDocuments(prev => [response.data!, ...prev]);
        toast.success("Document uploaded successfully! Processing will begin shortly.");
      } else {
        throw new Error(response.error?.message || "Upload failed");
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error(error instanceof Error ? error.message : "Failed to upload document");
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'processed':
        return <CheckCircle2 className="h-4 w-4 text-success" />;
      case 'processing':
        return <Loader2 className="h-4 w-4 text-primary animate-spin" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-destructive" />;
      default:
        return <Loader2 className="h-4 w-4 text-muted-foreground animate-spin" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'processed':
        return 'Complete';
      case 'processing':
        return 'Processing...';
      case 'failed':
        return 'Failed';
      default:
        return 'Uploaded';
    }
  };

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

            <Button 
              className="bg-gradient-hero hover:shadow-glow transition-all"
              onClick={openFileDialog}
              disabled={isUploading}
            >
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  Try Upload Demo
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </div>

          <div className="relative">
            <Card className="shadow-enterprise bg-card border-0">
              <CardContent className="p-8">
                <div 
                  className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                    dragActive 
                      ? 'border-primary bg-primary/5' 
                      : 'border-border bg-muted/30'
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <div className="flex items-center justify-center w-16 h-16 bg-primary/10 rounded-lg mb-4 mx-auto">
                    <Upload className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Drop your requirements here</h3>
                  <p className="text-sm text-muted-foreground mb-4">Or click to browse files</p>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={openFileDialog}
                    disabled={isUploading}
                  >
                    {isUploading ? "Uploading..." : "Select Files"}
                  </Button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.xml,.md,.txt"
                  onChange={handleFileInput}
                  className="hidden"
                />

                {documents.length > 0 && (
                  <div className="mt-6 space-y-3">
                    {documents.slice(0, 3).map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <FileText className="h-4 w-4 text-primary" />
                          <span className="text-sm font-medium truncate max-w-[200px]">
                            {doc.originalName}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-muted-foreground">
                            {getStatusText(doc.status)}
                          </span>
                          {getStatusIcon(doc.status)}
                        </div>
                      </div>
                    ))}
                    {documents.length > 3 && (
                      <div className="text-center">
                        <span className="text-xs text-muted-foreground">
                          +{documents.length - 3} more documents
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="absolute -top-6 -right-6 w-20 h-20 bg-gradient-hero rounded-full opacity-10 blur-xl"></div>
          </div>
        </div>
      </div>
    </section>
  );
};
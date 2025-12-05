import { useState } from "react";
import { FileUp, Loader2, Sparkles, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface CreateFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGenerateFromNL: (description: string) => Promise<void>;
  onExtractFromPDF: (file: File) => Promise<void>;
  isGenerating: boolean;
}

export function CreateFormDialog({
  open,
  onOpenChange,
  onGenerateFromNL,
  onExtractFromPDF,
  isGenerating,
}: CreateFormDialogProps) {
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const { toast } = useToast();

  const handleNLSubmit = async () => {
    if (description.trim().length < 10) {
      toast({
        title: "Description too short",
        description: "Please provide a more detailed description of your form.",
        variant: "destructive",
      });
      return;
    }
    await onGenerateFromNL(description);
    setDescription("");
  };

  const handlePDFSubmit = async () => {
    if (!selectedFile) {
      toast({
        title: "No file selected",
        description: "Please select a PDF file to extract fields from.",
        variant: "destructive",
      });
      return;
    }
    await onExtractFromPDF(selectedFile);
    setSelectedFile(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== "application/pdf") {
        toast({
          title: "Invalid file type",
          description: "Please select a PDF file.",
          variant: "destructive",
        });
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      if (file.type !== "application/pdf") {
        toast({
          title: "Invalid file type",
          description: "Please select a PDF file.",
          variant: "destructive",
        });
        return;
      }
      setSelectedFile(file);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="text-2xl">Create New Form</DialogTitle>
          <DialogDescription>
            Generate a form using AI from a description or extract fields from an existing PDF.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="natural-language" className="mt-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="natural-language" data-testid="tab-natural-language">
              <Wand2 className="h-4 w-4 mr-2" />
              Describe Form
            </TabsTrigger>
            <TabsTrigger value="pdf-upload" data-testid="tab-pdf-upload">
              <FileUp className="h-4 w-4 mr-2" />
              Upload PDF
            </TabsTrigger>
          </TabsList>

          <TabsContent value="natural-language" className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="description">Describe your form</Label>
              <Textarea
                id="description"
                placeholder="Example: 'New patient intake form with demographics (name, date of birth, address), insurance information, emergency contact, medical history (allergies, medications, conditions), and HIPAA consent checkbox.'"
                className="min-h-[150px] resize-none"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                data-testid="input-form-description"
              />
              <p className="text-xs text-muted-foreground">
                {description.length} characters
              </p>
            </div>
            <Button 
              className="w-full" 
              size="lg"
              onClick={handleNLSubmit}
              disabled={isGenerating || description.trim().length < 10}
              data-testid="button-generate-form"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating Form...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Generate Form
                </>
              )}
            </Button>
          </TabsContent>

          <TabsContent value="pdf-upload" className="mt-6 space-y-4">
            <div 
              className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                dragOver 
                  ? "border-primary bg-primary/5" 
                  : "border-muted-foreground/25 hover:border-muted-foreground/50"
              }`}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
            >
              <input
                type="file"
                id="pdf-upload"
                accept=".pdf"
                className="hidden"
                onChange={handleFileChange}
                data-testid="input-pdf-file"
              />
              <label htmlFor="pdf-upload" className="cursor-pointer">
                <div className="flex flex-col items-center gap-4">
                  <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                    <FileUp className="h-8 w-8 text-muted-foreground" />
                  </div>
                  {selectedFile ? (
                    <div>
                      <p className="font-medium">{selectedFile.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {(selectedFile.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="font-medium">Drop your PDF here or click to browse</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Supports PDF files up to 10MB
                      </p>
                    </div>
                  )}
                </div>
              </label>
            </div>
            <Button 
              className="w-full" 
              size="lg"
              onClick={handlePDFSubmit}
              disabled={isGenerating || !selectedFile}
              data-testid="button-extract-pdf"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Extracting Fields...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Extract Fields
                </>
              )}
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

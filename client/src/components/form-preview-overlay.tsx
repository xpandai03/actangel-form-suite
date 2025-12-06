import { useState } from "react";
import { X, CheckCircle2, FileText, Loader2, RotateCcw, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FieldRenderer } from "@/components/field-renderer";
import type { Form } from "@shared/schema";

interface FormPreviewOverlayProps {
  form: Form;
  onClose: () => void;
}

export function FormPreviewOverlay({ form, onClose }: FormPreviewOverlayProps) {
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    let firstErrorId: string | null = null;

    form.sections.forEach(section => {
      section.fields.forEach(field => {
        const value = formValues[field.id];
        
        if (field.required) {
          if (value === undefined || value === null || value === "" || 
              (Array.isArray(value) && value.length === 0)) {
            newErrors[field.id] = "This field is required";
            if (!firstErrorId) firstErrorId = field.id;
          }
        }
        
        if (value && field.type === "email") {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value)) {
            newErrors[field.id] = "Please enter a valid email address";
            if (!firstErrorId) firstErrorId = field.id;
          }
        }
      });
    });

    setErrors(newErrors);

    if (firstErrorId) {
      const element = document.querySelector(`[data-testid="field-container-${firstErrorId}"]`);
      element?.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    console.log("Preview submit values:", formValues);
    setIsSubmitting(false);
    setIsSubmitted(true);
  };

  const handleFillAgain = () => {
    setIsSubmitted(false);
    setFormValues({});
    setErrors({});
  };

  return (
    <div 
      className="fixed inset-0 bg-black/70 dark:bg-black/80 flex items-center justify-center z-[9999]"
      data-testid="preview-overlay"
    >
      <div className="bg-background w-full max-w-3xl max-h-[90vh] overflow-hidden rounded-lg shadow-2xl flex flex-col mx-4">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b bg-muted/30 shrink-0">
          <div className="flex items-center gap-3">
            <Eye className="h-5 w-5 text-muted-foreground" />
            <span className="font-semibold">Preview Mode</span>
            <Badge variant="secondary" className="text-xs">Responses not saved</Badge>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            data-testid="button-close-preview"
          >
            <X className="h-4 w-4 mr-1.5" />
            Close Preview
          </Button>
        </div>

        <div className="overflow-y-auto flex-1">
          {isSubmitted ? (
            <div className="py-16 px-8 text-center">
              <div className="h-20 w-20 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="h-10 w-10 text-amber-600 dark:text-amber-400" />
              </div>
              <h2 className="text-2xl font-semibold mb-2">Preview Only</h2>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                This was a preview submission. Your response was not saved to the database.
              </p>
              <div className="flex items-center justify-center gap-3">
                <Button 
                  variant="outline" 
                  onClick={handleFillAgain}
                  data-testid="button-fill-again"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Fill Again
                </Button>
                <Button onClick={onClose} data-testid="button-close-preview-success">
                  Close Preview
                </Button>
              </div>
            </div>
          ) : (
            <div className="p-8">
              <div className="mb-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-10 w-10 rounded-md bg-primary flex items-center justify-center">
                    <FileText className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <span className="text-sm font-medium text-muted-foreground">Xpand Form Suite</span>
                </div>
                <h1 className="text-3xl font-bold mb-4" data-testid="preview-form-title">
                  {form.title}
                </h1>
                {form.description && (
                  <p className="text-lg text-muted-foreground" data-testid="preview-form-description">
                    {form.description}
                  </p>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-12">
                {form.sections.map((section) => (
                  <div key={section.id}>
                    <div className="border-b pb-3 mb-6">
                      <h2 className="text-xl font-semibold">{section.title}</h2>
                      {section.description && (
                        <p className="text-sm text-muted-foreground mt-1">{section.description}</p>
                      )}
                    </div>
                    
                    <div className="space-y-6">
                      {section.fields.map((field) => (
                        <FieldRenderer
                          key={field.id}
                          field={field}
                          value={formValues[field.id]}
                          onChange={(value) => {
                            setFormValues({ ...formValues, [field.id]: value });
                            if (errors[field.id]) {
                              const newErrors = { ...errors };
                              delete newErrors[field.id];
                              setErrors(newErrors);
                            }
                          }}
                          error={errors[field.id]}
                        />
                      ))}
                    </div>
                  </div>
                ))}

                <div className="pt-6">
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full sm:w-auto px-12"
                    disabled={isSubmitting}
                    data-testid="button-preview-submit"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Submit Form"
                    )}
                  </Button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { X, CheckCircle2, FileText, Loader2, RotateCcw, Eye, ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FieldRenderer } from "@/components/field-renderer";
import { FieldRendererV2, isFieldRequired } from "@/components/renderers/field-renderer-v2";
import type { Form, FormTheme, FormField } from "@shared/schema";
import type { FormFieldV2 } from "@shared/schema_v2";

// V2 block types that indicate a form uses V2 schema
const V2_BLOCK_TYPES = ["static_text", "consent_block", "initial", "signature"];

/**
 * Detect if a form uses V2 schema by checking for V2 block types
 * or explicit schemaVersion marker
 */
function isV2Form(form: Form): boolean {
  // Check explicit schema version (if set)
  if ((form as any).schemaVersion === 2) {
    return true;
  }

  // Check if any field has a V2 block type
  return form.sections.some(section =>
    section.fields.some(field => V2_BLOCK_TYPES.includes(field.type))
  );
}

const defaultTheme: FormTheme = {
  primaryColor: "#111827",
  backgroundColor: "#f9fafb",
  cardColor: "#ffffff",
  textColor: "#111827",
};

function getThemeStyles(theme?: FormTheme): React.CSSProperties {
  const resolved = { ...defaultTheme, ...theme };
  return {
    "--form-primary": resolved.primaryColor,
    "--form-background": resolved.backgroundColor,
    "--form-card": resolved.cardColor,
    "--form-text": resolved.textColor,
  } as React.CSSProperties;
}

interface FormPreviewOverlayProps {
  form: Form;
  onClose: () => void;
}

export function FormPreviewOverlay({ form, onClose }: FormPreviewOverlayProps) {
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentFieldIndex, setCurrentFieldIndex] = useState(0);

  const themeStyles = getThemeStyles(form.theme);
  const isTypeform = form.renderStyle === "typeform";
  const useV2 = isV2Form(form);

  const allFields: { field: FormField | FormFieldV2; sectionTitle: string }[] = form.sections.flatMap(
    section => section.fields.map(field => ({ field: field as FormField | FormFieldV2, sectionTitle: section.title }))
  );

  const currentField = allFields[currentFieldIndex];
  const totalFields = allFields.length;
  const progress = totalFields > 0 ? ((currentFieldIndex + 1) / totalFields) * 100 : 0;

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
    setCurrentFieldIndex(0);
  };

  const handleTypeformNext = () => {
    if (currentField) {
      const value = formValues[currentField.field.id];
      // Use V2-aware required check
      const fieldRequired = useV2
        ? isFieldRequired(currentField.field as FormFieldV2)
        : (currentField.field as FormField).required;

      if (fieldRequired && (value === undefined || value === null || value === "")) {
        setErrors({ [currentField.field.id]: "This field is required" });
        return;
      }
      if (errors[currentField.field.id]) {
        setErrors({});
      }
    }
    if (currentFieldIndex < totalFields - 1) {
      setCurrentFieldIndex(currentFieldIndex + 1);
    }
  };

  const handleTypeformPrev = () => {
    if (currentFieldIndex > 0) {
      setCurrentFieldIndex(currentFieldIndex - 1);
    }
  };

  const handleTypeformSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    console.log("Preview submit values:", formValues);
    setIsSubmitting(false);
    setIsSubmitted(true);
  };

  return (
    <div 
      className="fixed inset-0 bg-black/70 dark:bg-black/80 flex items-center justify-center z-[9999]"
      data-testid="preview-overlay"
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-hidden rounded-lg shadow-2xl flex flex-col mx-4 form-public"
        style={{ ...themeStyles, backgroundColor: "var(--form-background)", color: "var(--form-text)" }}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b shrink-0" style={{ backgroundColor: "var(--form-card)" }}>
          <div className="flex items-center gap-3">
            <Eye className="h-5 w-5 opacity-60" />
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
            <div className="py-16 px-8 text-center" style={{ backgroundColor: "var(--form-card)" }}>
              <div className="h-20 w-20 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="h-10 w-10 text-amber-600 dark:text-amber-400" />
              </div>
              <h2 className="text-2xl font-semibold mb-2">Preview Only</h2>
              <p className="opacity-70 mb-6 max-w-md mx-auto">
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
          ) : isTypeform && totalFields > 0 ? (
            <div className="flex flex-col min-h-[400px]">
              <div className="w-full h-1 bg-muted">
                <div 
                  className="h-full transition-all duration-300"
                  style={{ width: `${progress}%`, backgroundColor: "var(--form-primary)" }}
                />
              </div>

              <div className="flex-1 flex flex-col items-center justify-center px-8 py-12">
                {currentField && (
                  <div className="typeform-legal-container space-y-8 typeform-block-fade" data-testid="preview-typeform-field-container" key={currentFieldIndex}>
                    <div className="space-y-2">
                      <div className="flex items-center gap-3 mb-4">
                        {form.theme?.logoUrl ? (
                          <img src={form.theme.logoUrl} alt="Logo" className="h-8 w-auto" />
                        ) : (
                          <div className="h-8 w-8 rounded-md flex items-center justify-center" style={{ backgroundColor: "var(--form-primary)" }}>
                            <FileText className="h-4 w-4 text-white" />
                          </div>
                        )}
                        <span className="text-sm font-medium opacity-70">
                          {form.theme?.brandName || "Xpand Form Suite"}
                        </span>
                      </div>
                      <p className="text-sm opacity-60">{currentField.sectionTitle}</p>
                      <p className="text-xs opacity-40">Question {currentFieldIndex + 1} of {totalFields}</p>
                    </div>

                    <div className="typeform-consent-page">
                      {useV2 ? (
                        <FieldRendererV2
                          field={currentField.field as FormFieldV2}
                          value={formValues[currentField.field.id]}
                          onChange={(value) => {
                            setFormValues({ ...formValues, [currentField.field.id]: value });
                            if (errors[currentField.field.id]) {
                              setErrors({});
                            }
                          }}
                          error={errors[currentField.field.id]}
                        />
                      ) : (
                        <FieldRenderer
                          field={currentField.field as FormField}
                          value={formValues[currentField.field.id]}
                          onChange={(value) => {
                            setFormValues({ ...formValues, [currentField.field.id]: value });
                            if (errors[currentField.field.id]) {
                              setErrors({});
                            }
                          }}
                          error={errors[currentField.field.id]}
                        />
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-4 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleTypeformPrev}
                        disabled={currentFieldIndex === 0}
                        data-testid="button-preview-typeform-prev"
                      >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back
                      </Button>

                      {currentFieldIndex === totalFields - 1 ? (
                        <Button
                          type="button"
                          onClick={handleTypeformSubmit}
                          disabled={isSubmitting}
                          style={{ backgroundColor: "var(--form-primary)" }}
                          data-testid="button-preview-typeform-submit"
                        >
                          {isSubmitting ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Submitting...
                            </>
                          ) : (
                            "Submit"
                          )}
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          onClick={handleTypeformNext}
                          style={{ backgroundColor: "var(--form-primary)" }}
                          data-testid="button-preview-typeform-next"
                        >
                          Next
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-8">
              <div className="mb-10">
                <div className="flex items-center gap-3 mb-4">
                  {form.theme?.logoUrl ? (
                    <img src={form.theme.logoUrl} alt="Logo" className="h-10 w-auto" />
                  ) : (
                    <div className="h-10 w-10 rounded-md flex items-center justify-center" style={{ backgroundColor: "var(--form-primary)" }}>
                      <FileText className="h-5 w-5 text-white" />
                    </div>
                  )}
                  <span className="text-sm font-medium opacity-70">
                    {form.theme?.brandName || "Xpand Form Suite"}
                  </span>
                </div>
                <h1 className="text-3xl font-bold mb-4" data-testid="preview-form-title">
                  {form.title}
                </h1>
                {form.description && (
                  <p className="text-lg opacity-70" data-testid="preview-form-description">
                    {form.description}
                  </p>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                {form.sections.map((section, sectionIndex) => (
                  <div key={section.id}>
                    <div className={`section-header ${sectionIndex === 0 ? '' : 'border-t pt-6'}`} style={{ borderColor: '#e5e7eb' }}>
                      <h2 className="section-title">{section.title}</h2>
                      {section.description && (
                        <p className="section-description">{section.description}</p>
                      )}
                    </div>

                    <div>
                      {section.fields.map((field) => (
                        <div key={field.id} className="field-container">
                          {useV2 ? (
                            <FieldRendererV2
                              field={field as FormFieldV2}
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
                          ) : (
                            <FieldRenderer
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
                          )}
                        </div>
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
                    style={{ backgroundColor: "var(--form-primary)" }}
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

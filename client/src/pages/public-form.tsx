import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams } from "wouter";
import { CheckCircle2, FileText, Loader2, AlertCircle, ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FieldRenderer } from "@/components/field-renderer";
import { ThemeToggle } from "@/components/theme-toggle";
import { useToast } from "@/hooks/use-toast";
import type { Form, FormTheme, FormField } from "@shared/schema";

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

export default function PublicForm() {
  const params = useParams<{ id: string }>();
  const { toast } = useToast();
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [currentFieldIndex, setCurrentFieldIndex] = useState(0);

  const { data: form, isLoading, error } = useQuery<Form>({
    queryKey: ["/api/forms", params.id, "public"],
    queryFn: async () => {
      const res = await fetch(`/api/forms/${params.id}/public`);
      if (!res.ok) throw new Error("Form not found");
      return res.json();
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data: Record<string, any>) => {
      const res = await fetch(`/api/forms/${params.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data }),
      });
      if (!res.ok) throw new Error("Submission failed");
      return res.json();
    },
    onSuccess: () => {
      setIsSubmitted(true);
    },
    onError: () => {
      toast({
        title: "Submission failed",
        description: "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const validateForm = (): boolean => {
    if (!form) return false;
    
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      submitMutation.mutate(formValues);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-2xl mx-auto px-4 py-12">
          <Skeleton className="h-10 w-3/4 mb-4" />
          <Skeleton className="h-6 w-full mb-12" />
          <div className="space-y-8">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !form) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="h-12 w-12 mx-auto text-destructive mb-4" />
            <h2 className="text-xl font-semibold mb-2">Form Not Found</h2>
            <p className="text-muted-foreground">
              This form may have been removed or is not yet published.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const themeStyles = getThemeStyles(form?.theme);
  const isTypeform = form?.renderStyle === "typeform";
  
  const allFields: { field: FormField; sectionTitle: string }[] = form?.sections.flatMap(
    section => section.fields.map(field => ({ field, sectionTitle: section.title }))
  ) || [];
  
  const currentField = allFields[currentFieldIndex];
  const totalFields = allFields.length;
  const progress = totalFields > 0 ? ((currentFieldIndex + 1) / totalFields) * 100 : 0;

  const handleTypeformNext = () => {
    if (currentField) {
      const value = formValues[currentField.field.id];
      if (currentField.field.required && (value === undefined || value === null || value === "")) {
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

  const handleTypeformSubmit = () => {
    if (validateForm()) {
      submitMutation.mutate(formValues);
    }
  };

  if (isSubmitted) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center"
        style={{ ...themeStyles, backgroundColor: "var(--form-background)", color: "var(--form-text)" }}
      >
        <Card className="max-w-md w-full mx-4" style={{ backgroundColor: "var(--form-card)" }}>
          <CardContent className="pt-8 pb-8 text-center">
            <div className="h-20 w-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
            </div>
            <h2 className="text-2xl font-semibold mb-2" data-testid="text-success-title">
              Thank You!
            </h2>
            <p className="text-muted-foreground mb-6">
              Your response has been submitted successfully.
            </p>
            <Button 
              variant="outline" 
              onClick={() => {
                setIsSubmitted(false);
                setFormValues({});
                setErrors({});
                setCurrentFieldIndex(0);
              }}
              data-testid="button-submit-another"
            >
              Submit Another Response
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isTypeform && form) {
    return (
      <div 
        className="min-h-screen flex flex-col"
        style={{ ...themeStyles, backgroundColor: "var(--form-background)", color: "var(--form-text)" }}
      >
        <header className="flex items-center justify-between gap-4 p-4">
          <div className="flex items-center gap-3">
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
          <ThemeToggle />
        </header>

        <div className="w-full h-1 bg-muted">
          <div 
            className="h-full transition-all duration-300"
            style={{ width: `${progress}%`, backgroundColor: "var(--form-primary)" }}
          />
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
          {currentField && (
            <div className="w-full max-w-xl space-y-8" data-testid="typeform-field-container">
              <div className="space-y-2">
                <p className="text-sm opacity-60">{currentField.sectionTitle}</p>
                <p className="text-xs opacity-40">Question {currentFieldIndex + 1} of {totalFields}</p>
              </div>

              <FieldRenderer
                field={currentField.field}
                value={formValues[currentField.field.id]}
                onChange={(value) => {
                  setFormValues({ ...formValues, [currentField.field.id]: value });
                  if (errors[currentField.field.id]) {
                    setErrors({});
                  }
                }}
                error={errors[currentField.field.id]}
              />

              <div className="flex items-center justify-between gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleTypeformPrev}
                  disabled={currentFieldIndex === 0}
                  data-testid="button-typeform-prev"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>

                {currentFieldIndex === totalFields - 1 ? (
                  <Button
                    type="button"
                    onClick={handleTypeformSubmit}
                    disabled={submitMutation.isPending}
                    style={{ backgroundColor: "var(--form-primary)" }}
                    data-testid="button-typeform-submit"
                  >
                    {submitMutation.isPending ? (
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
                    data-testid="button-typeform-next"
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
    );
  }

  return (
    <div 
      className="min-h-screen"
      style={{ ...themeStyles, backgroundColor: "var(--form-background)", color: "var(--form-text)" }}
    >
      <header className="flex items-center justify-end p-4">
        <ThemeToggle />
      </header>
      
      <div className="max-w-2xl mx-auto px-4 py-8 pb-16">
        <div className="mb-12">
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
          <h1 className="text-3xl font-bold mb-4" data-testid="text-form-title">
            {form.title}
          </h1>
          {form.description && (
            <p className="text-lg opacity-70" data-testid="text-form-description">
              {form.description}
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-12">
          {form.sections.map((section) => (
            <div key={section.id} data-testid={`section-${section.id}`}>
              <div className="border-b pb-3 mb-6" style={{ borderColor: "var(--form-text)", opacity: 0.2 }}>
                <h2 className="text-xl font-semibold" style={{ opacity: 1 }}>{section.title}</h2>
                {section.description && (
                  <p className="text-sm mt-1" style={{ opacity: 0.7 }}>{section.description}</p>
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
              disabled={submitMutation.isPending}
              style={{ backgroundColor: "var(--form-primary)" }}
              data-testid="button-submit-form"
            >
              {submitMutation.isPending ? (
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
    </div>
  );
}

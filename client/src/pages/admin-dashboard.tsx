import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { FileText, Plus, Search, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminHeader } from "@/components/admin-header";
import { FormCard } from "@/components/form-card";
import { EmptyState } from "@/components/empty-state";
import { CreateFormDialog } from "@/components/create-form-dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Form } from "@shared/schema";

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      setLocation("/login");
      return;
    }
    setIsAuthenticated(true);
  }, [setLocation]);

  const { data: forms, isLoading } = useQuery<Form[]>({
    queryKey: ["/api/forms"],
    enabled: isAuthenticated === true,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/forms/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forms"] });
      toast({
        title: "Form deleted",
        description: "The form has been permanently deleted.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete the form. Please try again.",
        variant: "destructive",
      });
    },
  });

  const generateMutation = useMutation({
    mutationFn: async (description: string) => {
      const res = await apiRequest("POST", "/api/forms/generate", { description });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/forms"] });
      setIsCreateDialogOpen(false);
      setLocation(`/admin/forms/${data.id}/edit`);
      toast({
        title: "Form generated",
        description: "Your form has been created. You can now edit it.",
      });
    },
    onError: () => {
      toast({
        title: "Generation failed",
        description: "Failed to generate form. Please try again.",
        variant: "destructive",
      });
    },
  });

  const extractMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("pdf", file);
      const token = localStorage.getItem("adminToken");
      const res = await fetch("/api/forms/extract-from-pdf", {
        method: "POST",
        body: formData,
        headers: token ? { "x-session-token": token } : {},
      });
      if (!res.ok) {
        let errorMessage = `Failed to extract (${res.status})`;
        try {
          const errorData = await res.json();
          if (errorData.error) {
            errorMessage = errorData.error;
          }
        } catch {
          const text = await res.text();
          if (text) {
            errorMessage = text;
          }
        }
        throw new Error(errorMessage);
      }
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/forms"] });
      setIsCreateDialogOpen(false);
      setLocation(`/admin/forms/${data.id}/edit`);
      toast({
        title: "Fields extracted",
        description: "Form fields have been extracted from the PDF.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Extraction failed",
        description: error.message || "Failed to extract fields from PDF. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleCopyLink = (id: string) => {
    const url = `${window.location.origin}/f/${id}`;
    navigator.clipboard.writeText(url);
    toast({
      title: "Link copied",
      description: "Public form link has been copied to clipboard.",
    });
  };

  const filteredForms = forms?.filter(form =>
    form.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    form.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader />
      
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-semibold">Forms</h1>
            <p className="text-muted-foreground mt-1">
              Create and manage your intake forms
            </p>
          </div>
          <Button 
            size="lg" 
            onClick={() => setIsCreateDialogOpen(true)}
            data-testid="button-create-form"
          >
            <Plus className="h-5 w-5 mr-2" />
            Create New Form
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border rounded-lg p-6 space-y-4">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <div className="flex gap-2 pt-4">
                  <Skeleton className="h-9 w-20" />
                  <Skeleton className="h-9 w-28" />
                </div>
              </div>
            ))}
          </div>
        ) : forms && forms.length > 0 ? (
          <>
            <div className="mb-6">
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search forms..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-forms"
                />
              </div>
            </div>
            
            {filteredForms && filteredForms.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredForms.map((form) => (
                  <FormCard
                    key={form.id}
                    form={form}
                    onEdit={(id) => setLocation(`/admin/forms/${id}/edit`)}
                    onViewSubmissions={(id) => setLocation(`/admin/forms/${id}/submissions`)}
                    onCopyLink={handleCopyLink}
                    onDelete={(id) => deleteMutation.mutate(id)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                No forms found matching "{searchQuery}"
              </div>
            )}
          </>
        ) : (
          <EmptyState
            icon={FileText}
            title="No forms yet"
            description="Create your first form using AI. Describe what you need or upload an existing PDF to get started."
            actionLabel="Create Your First Form"
            onAction={() => setIsCreateDialogOpen(true)}
          />
        )}
      </main>

      <CreateFormDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onGenerateFromNL={async (description) => {
          await generateMutation.mutateAsync(description);
        }}
        onExtractFromPDF={async (file) => {
          await extractMutation.mutateAsync(file);
        }}
        isGenerating={generateMutation.isPending || extractMutation.isPending}
      />
    </div>
  );
}

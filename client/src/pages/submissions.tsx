import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { ArrowLeft, FileSpreadsheet, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminHeader } from "@/components/admin-header";
import { SubmissionTable } from "@/components/submission-table";
import { EmptyState } from "@/components/empty-state";
import { useToast } from "@/hooks/use-toast";
import type { Form, Submission } from "@shared/schema";

export default function Submissions() {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      setLocation("/login");
      return;
    }
    setIsAuthenticated(true);
  }, [setLocation]);

  const { data: form, isLoading: formLoading } = useQuery<Form>({
    queryKey: ["/api/forms", params.id],
    enabled: isAuthenticated === true,
  });

  const { data: submissions, isLoading: submissionsLoading } = useQuery<Submission[]>({
    queryKey: ["/api/forms", params.id, "submissions"],
    enabled: isAuthenticated === true,
  });

  const handleExportCSV = () => {
    window.open(`/api/forms/${params.id}/export`, "_blank");
    toast({
      title: "Export started",
      description: "Your CSV file will download shortly.",
    });
  };

  const isLoading = formLoading || submissionsLoading;

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <AdminHeader />
        <main className="max-w-7xl mx-auto px-6 py-8">
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-5 w-96 mb-8" />
          <Skeleton className="h-64 w-full" />
        </main>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="min-h-screen bg-background">
        <AdminHeader />
        <main className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center py-12">
            <p className="text-muted-foreground">Form not found</p>
            <Button 
              variant="outline" 
              className="mt-4"
              onClick={() => setLocation("/admin")}
            >
              Back to Dashboard
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader />
      
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => setLocation("/admin")}
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold" data-testid="text-page-title">
              {form.title}
            </h1>
            <p className="text-muted-foreground">
              View and export form submissions
            </p>
          </div>
        </div>

        {submissions && submissions.length > 0 ? (
          <SubmissionTable
            submissions={submissions}
            form={form}
            onExportCSV={handleExportCSV}
          />
        ) : (
          <EmptyState
            icon={FileSpreadsheet}
            title="No submissions yet"
            description="Submissions will appear here once users start filling out your form."
            testId="empty-submissions"
          />
        )}
      </main>
    </div>
  );
}

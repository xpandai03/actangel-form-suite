import { useState } from "react";
import { Download, Eye, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Submission, Form } from "@shared/schema";
import { format } from "date-fns";

interface SubmissionTableProps {
  submissions: Submission[];
  form: Form;
  onExportCSV: () => void;
}

export function SubmissionTable({ submissions, form, onExportCSV }: SubmissionTableProps) {
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);

  // Get all unique field labels for column headers
  const allFields = form.sections.flatMap(s => s.fields);
  const displayFields = allFields.slice(0, 4); // Show first 4 fields in table

  const getFieldValue = (submission: Submission, fieldId: string) => {
    const value = submission.data[fieldId];
    if (value === null || value === undefined) return "-";
    if (Array.isArray(value)) return value.join(", ");
    if (typeof value === "boolean") return value ? "Yes" : "No";
    return String(value);
  };

  const getFieldLabel = (fieldId: string) => {
    const field = allFields.find(f => f.id === fieldId);
    return field?.label || fieldId;
  };

  return (
    <>
      <div className="border rounded-lg">
        <div className="flex items-center justify-between p-4 border-b">
          <div>
            <h3 className="font-semibold">Submissions</h3>
            <p className="text-sm text-muted-foreground">
              {submissions.length} response{submissions.length !== 1 ? "s" : ""}
            </p>
          </div>
          <Button 
            variant="outline" 
            onClick={onExportCSV}
            disabled={submissions.length === 0}
            data-testid="button-export-csv"
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
        
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[180px]">Submitted</TableHead>
                {displayFields.map(field => (
                  <TableHead key={field.id} className="min-w-[150px]">
                    {field.label}
                  </TableHead>
                ))}
                <TableHead className="w-[80px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {submissions.length === 0 ? (
                <TableRow>
                  <TableCell 
                    colSpan={displayFields.length + 2} 
                    className="h-32 text-center text-muted-foreground"
                  >
                    No submissions yet
                  </TableCell>
                </TableRow>
              ) : (
                submissions.map((submission) => (
                  <TableRow key={submission.id} data-testid={`row-submission-${submission.id}`}>
                    <TableCell className="font-medium">
                      {format(new Date(submission.submittedAt), "MMM d, yyyy h:mm a")}
                    </TableCell>
                    {displayFields.map(field => (
                      <TableCell key={field.id} className="max-w-[200px] truncate">
                        {getFieldValue(submission, field.id)}
                      </TableCell>
                    ))}
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setSelectedSubmission(submission)}
                        data-testid={`button-view-submission-${submission.id}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={!!selectedSubmission} onOpenChange={() => setSelectedSubmission(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between gap-4">
              <span>Submission Details</span>
              {selectedSubmission && (
                <span className="text-sm font-normal text-muted-foreground">
                  {format(new Date(selectedSubmission.submittedAt), "MMMM d, yyyy 'at' h:mm a")}
                </span>
              )}
            </DialogTitle>
          </DialogHeader>
          
          <ScrollArea className="max-h-[60vh] pr-4">
            {selectedSubmission && (
              <div className="space-y-6">
                {form.sections.map(section => (
                  <div key={section.id} className="space-y-4">
                    <h4 className="font-semibold text-lg border-b pb-2">{section.title}</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {section.fields.map(field => (
                        <div key={field.id} className="space-y-1">
                          <p className="text-sm font-medium text-muted-foreground">
                            {field.label}
                          </p>
                          <p className="text-sm" data-testid={`detail-value-${field.id}`}>
                            {getFieldValue(selectedSubmission, field.id)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
}

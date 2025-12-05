import { Copy, Edit, Eye, Link2, MoreVertical, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { Form } from "@shared/schema";
import { format } from "date-fns";

interface FormCardProps {
  form: Form;
  onEdit: (id: string) => void;
  onViewSubmissions: (id: string) => void;
  onCopyLink: (id: string) => void;
  onDelete: (id: string) => void;
}

export function FormCard({
  form,
  onEdit,
  onViewSubmissions,
  onCopyLink,
  onDelete,
}: FormCardProps) {
  const fieldCount = form.sections.reduce((acc, s) => acc + s.fields.length, 0);
  const formattedDate = format(new Date(form.createdAt), "MMM d, yyyy");

  return (
    <Card 
      className="group transition-shadow hover:shadow-md"
      data-testid={`card-form-${form.id}`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg leading-tight truncate" data-testid={`text-form-title-${form.id}`}>
              {form.title}
            </h3>
          </div>
          <Badge
            variant={form.status === "published" ? "default" : "secondary"}
            className="shrink-0"
            data-testid={`badge-form-status-${form.id}`}
          >
            {form.status === "published" ? "Published" : "Draft"}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="pb-3">
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4 min-h-[40px]">
          {form.description || "No description provided"}
        </p>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span>{form.sections.length} section{form.sections.length !== 1 ? "s" : ""}</span>
          <span>{fieldCount} field{fieldCount !== 1 ? "s" : ""}</span>
          <span>{formattedDate}</span>
        </div>
      </CardContent>
      
      <CardFooter className="pt-3 border-t flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(form.id)}
            data-testid={`button-edit-form-${form.id}`}
          >
            <Edit className="h-4 w-4 mr-1.5" />
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onViewSubmissions(form.id)}
            data-testid={`button-submissions-${form.id}`}
          >
            <Eye className="h-4 w-4 mr-1.5" />
            Submissions
          </Button>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" data-testid={`button-form-menu-${form.id}`}>
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {form.status === "published" && (
              <>
                <DropdownMenuItem onClick={() => onCopyLink(form.id)}>
                  <Link2 className="h-4 w-4 mr-2" />
                  Copy Public Link
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => window.open(`/f/${form.id}`, "_blank")}>
                  <Eye className="h-4 w-4 mr-2" />
                  View Form
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <DropdownMenuItem 
                  className="text-destructive focus:text-destructive"
                  onSelect={(e) => e.preventDefault()}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Form
                </DropdownMenuItem>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this form?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete "{form.title}" and all its submissions. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => onDelete(form.id)}
                    className="bg-destructive text-destructive-foreground"
                    data-testid={`button-confirm-delete-${form.id}`}
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardFooter>
    </Card>
  );
}

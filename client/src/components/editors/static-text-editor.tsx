/**
 * StaticTextEditor
 *
 * Editor component for static_text blocks in the Form Builder.
 * Allows editing of title and multi-paragraph body text.
 */

import { useState } from "react";
import { FileText, GripVertical, Settings2, Trash2 } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { StaticTextBlock } from "@shared/schema_v2";

interface StaticTextEditorProps {
  field: StaticTextBlock;
  onUpdate: (field: StaticTextBlock) => void;
  onDelete: () => void;
}

export function StaticTextEditor({ field, onUpdate, onDelete }: StaticTextEditorProps) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  // Get a preview of the body text (first 60 chars)
  const bodyPreview = field.body.length > 60
    ? field.body.substring(0, 60) + "..."
    : field.body;

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className={`flex items-center gap-3 py-3 px-3 rounded-md border bg-card transition-all ${
          isDragging ? "opacity-50 shadow-lg z-50" : "hover-elevate"
        }`}
        data-testid={`field-item-${field.id}`}
      >
        <div
          className="cursor-grab text-muted-foreground touch-none"
          data-testid={`field-drag-${field.id}`}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-5 w-5" />
        </div>

        <div className="h-8 w-8 rounded bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
          <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" />
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-medium truncate" data-testid={`field-label-${field.id}`}>
            {field.title || "Static Text"}
          </p>
          <p className="text-xs text-muted-foreground truncate">{bodyPreview}</p>
        </div>

        <Badge variant="outline" className="text-xs shrink-0 bg-blue-50 dark:bg-blue-900/20">
          Info
        </Badge>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsSheetOpen(true)}
            data-testid={`button-edit-field-${field.id}`}
          >
            <Settings2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onDelete}
            className="text-destructive"
            data-testid={`button-delete-field-${field.id}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit Static Text Block</SheetTitle>
            <SheetDescription>
              Display informational or legal text that doesn't require user input.
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="static-title">Title (Optional)</Label>
              <Input
                id="static-title"
                value={field.title || ""}
                onChange={(e) => onUpdate({ ...field, title: e.target.value })}
                placeholder="Section heading..."
                data-testid="input-static-title"
              />
              <p className="text-xs text-muted-foreground">
                Optional heading displayed above the text block
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="static-body">Body Text</Label>
              <Textarea
                id="static-body"
                value={field.body}
                onChange={(e) => onUpdate({ ...field, body: e.target.value })}
                placeholder="Enter the legal or informational text..."
                className="min-h-[300px] font-mono text-sm"
                data-testid="input-static-body"
              />
              <p className="text-xs text-muted-foreground">
                Use blank lines to separate paragraphs. All text will be displayed exactly as entered.
              </p>
            </div>

            <div className="rounded-md bg-muted/50 p-4">
              <h4 className="text-sm font-medium mb-2">Preview</h4>
              <div className="prose prose-sm max-w-none dark:prose-invert">
                {field.title && (
                  <h3 className="text-base font-semibold mb-2">{field.title}</h3>
                )}
                {field.body.split(/\n\n+/).map((para, i) => (
                  <p key={i} className="text-sm mb-2 last:mb-0">{para}</p>
                ))}
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

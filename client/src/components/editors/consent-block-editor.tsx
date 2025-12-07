/**
 * ConsentBlockEditor
 *
 * Editor component for consent_block in the Form Builder.
 * Allows editing of title, body text, acknowledgment label, and required state.
 */

import { useState } from "react";
import { CheckSquare, GripVertical, Settings2, Trash2 } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { ConsentBlock } from "@shared/schema_v2";

interface ConsentBlockEditorProps {
  field: ConsentBlock;
  onUpdate: (field: ConsentBlock) => void;
  onDelete: () => void;
}

export function ConsentBlockEditor({ field, onUpdate, onDelete }: ConsentBlockEditorProps) {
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

  // Get a preview of the body text (first 50 chars)
  const bodyPreview = field.body.length > 50
    ? field.body.substring(0, 50) + "..."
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

        <div className="h-8 w-8 rounded bg-green-100 dark:bg-green-900/30 flex items-center justify-center shrink-0">
          <CheckSquare className="h-4 w-4 text-green-600 dark:text-green-400" />
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-medium truncate" data-testid={`field-label-${field.id}`}>
            {field.title}
          </p>
          <p className="text-xs text-muted-foreground truncate">{bodyPreview}</p>
        </div>

        {field.required && (
          <Badge variant="secondary" className="text-xs shrink-0">Required</Badge>
        )}

        <Badge variant="outline" className="text-xs shrink-0 bg-green-50 dark:bg-green-900/20">
          Consent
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
            <SheetTitle>Edit Consent Block</SheetTitle>
            <SheetDescription>
              Legal text with a required acknowledgment checkbox.
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="consent-title">Title</Label>
              <Input
                id="consent-title"
                value={field.title}
                onChange={(e) => onUpdate({ ...field, title: e.target.value })}
                placeholder="Consent section title..."
                data-testid="input-consent-title"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="consent-body">Legal Text</Label>
              <Textarea
                id="consent-body"
                value={field.body}
                onChange={(e) => onUpdate({ ...field, body: e.target.value })}
                placeholder="Enter the legal text that the user must acknowledge..."
                className="min-h-[200px] font-mono text-sm"
                data-testid="input-consent-body"
              />
              <p className="text-xs text-muted-foreground">
                This text will be displayed in a scrollable box above the acknowledgment checkbox.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="consent-acknowledge">Acknowledgment Label</Label>
              <Input
                id="consent-acknowledge"
                value={field.acknowledgeLabel || ""}
                onChange={(e) => onUpdate({ ...field, acknowledgeLabel: e.target.value })}
                placeholder="I have read and understand the above"
                data-testid="input-consent-acknowledge"
              />
              <p className="text-xs text-muted-foreground">
                Text displayed next to the checkbox. Default: "I have read and understand the above"
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="consent-required">Required</Label>
                <p className="text-xs text-muted-foreground">User must check to proceed</p>
              </div>
              <Switch
                id="consent-required"
                checked={field.required}
                onCheckedChange={(checked) => onUpdate({ ...field, required: checked })}
                data-testid="switch-consent-required"
              />
            </div>

            <div className="rounded-md bg-muted/50 p-4">
              <h4 className="text-sm font-medium mb-3">Preview</h4>
              <div className="space-y-3">
                <h5 className="font-medium">{field.title}</h5>
                <div className="max-h-32 overflow-y-auto border rounded p-3 bg-background text-sm">
                  {field.body.split(/\n\n+/).map((para, i) => (
                    <p key={i} className="mb-2 last:mb-0">{para}</p>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox disabled />
                  <span className="text-sm">
                    {field.acknowledgeLabel || "I have read and understand the above"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

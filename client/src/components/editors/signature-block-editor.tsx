/**
 * SignatureBlockEditor
 *
 * Editor component for signature blocks in the Form Builder.
 * Allows editing of the signature label.
 */

import { useState } from "react";
import { PenLine, GripVertical, Settings2, Trash2 } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { SignatureBlock } from "@shared/schema_v2";

interface SignatureBlockEditorProps {
  field: SignatureBlock;
  onUpdate: (field: SignatureBlock) => void;
  onDelete: () => void;
}

export function SignatureBlockEditor({ field, onUpdate, onDelete }: SignatureBlockEditorProps) {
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

        <div className="h-8 w-8 rounded bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center shrink-0">
          <PenLine className="h-4 w-4 text-purple-600 dark:text-purple-400" />
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-medium truncate" data-testid={`field-label-${field.id}`}>
            {field.label || "Signature"}
          </p>
          <p className="text-xs text-muted-foreground">Electronic signature capture</p>
        </div>

        <Badge variant="secondary" className="text-xs shrink-0">Required</Badge>

        <Badge variant="outline" className="text-xs shrink-0 bg-purple-50 dark:bg-purple-900/20">
          Signature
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
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Edit Signature Block</SheetTitle>
            <SheetDescription>
              Capture an electronic signature from the user.
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="signature-label">Label</Label>
              <Input
                id="signature-label"
                value={field.label || ""}
                onChange={(e) => onUpdate({ ...field, label: e.target.value })}
                placeholder="Signature"
                data-testid="input-signature-label"
              />
              <p className="text-xs text-muted-foreground">
                Examples: "Patient Signature", "Guardian Signature", "Witness Signature"
              </p>
            </div>

            <div className="rounded-md bg-muted/20 p-4 border">
              <p className="text-sm text-muted-foreground mb-2">
                <strong>Note:</strong> Signature blocks are always required.
                Users will type their full legal name as their electronic signature.
              </p>
            </div>

            <div className="rounded-md bg-muted/50 p-4">
              <h4 className="text-sm font-medium mb-3">Preview</h4>
              <div className="space-y-4 p-4 border rounded-lg bg-background">
                <div className="space-y-2">
                  <p className="text-sm font-medium">
                    {field.label || "Signature"}
                    <span className="text-destructive ml-1">*</span>
                  </p>
                  <Input
                    disabled
                    placeholder="Type your full legal name"
                    className="h-14 text-lg italic border-0 border-b-2 rounded-none"
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">
                    Date
                    <span className="text-destructive ml-1">*</span>
                  </p>
                  <Input
                    type="date"
                    disabled
                    className="w-48"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  By typing your name above, you are signing this document electronically.
                </p>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

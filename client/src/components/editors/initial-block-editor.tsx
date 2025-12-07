/**
 * InitialBlockEditor
 *
 * Editor component for initial blocks in the Form Builder.
 * Allows editing of label and required state.
 */

import { useState } from "react";
import { Edit3, GripVertical, Settings2, Trash2 } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { InitialBlock } from "@shared/schema_v2";

interface InitialBlockEditorProps {
  field: InitialBlock;
  onUpdate: (field: InitialBlock) => void;
  onDelete: () => void;
}

export function InitialBlockEditor({ field, onUpdate, onDelete }: InitialBlockEditorProps) {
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

        <div className="h-8 w-8 rounded bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
          <Edit3 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-medium truncate" data-testid={`field-label-${field.id}`}>
            {field.label}
          </p>
          <p className="text-xs text-muted-foreground">Initials required</p>
        </div>

        {field.required && (
          <Badge variant="secondary" className="text-xs shrink-0">Required</Badge>
        )}

        <Badge variant="outline" className="text-xs shrink-0 bg-amber-50 dark:bg-amber-900/20">
          Initial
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
            <SheetTitle>Edit Initial Block</SheetTitle>
            <SheetDescription>
              A field where users provide their initials to acknowledge a specific item.
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="initial-label">Label</Label>
              <Input
                id="initial-label"
                value={field.label}
                onChange={(e) => onUpdate({ ...field, label: e.target.value })}
                placeholder="What is the user initialing?"
                data-testid="input-initial-label"
              />
              <p className="text-xs text-muted-foreground">
                Describes what the user is acknowledging with their initials
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="initial-required">Required</Label>
                <p className="text-xs text-muted-foreground">User must provide initials</p>
              </div>
              <Switch
                id="initial-required"
                checked={field.required}
                onCheckedChange={(checked) => onUpdate({ ...field, required: checked })}
                data-testid="switch-initial-required"
              />
            </div>

            <div className="rounded-md bg-muted/50 p-4">
              <h4 className="text-sm font-medium mb-3">Preview</h4>
              <div className="space-y-2">
                <p className="text-sm font-medium">
                  {field.label}
                  {field.required && <span className="text-destructive ml-1">*</span>}
                </p>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-muted-foreground">Initials:</span>
                  <Input
                    disabled
                    placeholder="___"
                    className="w-20 text-center"
                  />
                </div>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

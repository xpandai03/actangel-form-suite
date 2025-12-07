/**
 * SectionEditorV2
 *
 * Enhanced section editor that supports both V1 fields and V2 legal blocks.
 * Includes ability to add new V2 block types (when enabled).
 *
 * Feature Toggle:
 * Set ENABLE_V2_BLOCK_CREATION to false to hide V2 block creation options.
 */

import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  GripVertical,
  Plus,
  Trash2,
  FileText,
  CheckSquare,
  Edit3,
  PenLine,
} from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FieldEditorV2 } from "./field-editor-v2";
import type { FormSectionV2, FormFieldV2 } from "@shared/schema_v2";
import { v4 as uuid } from "uuid";

// Feature toggle for V2 block creation
// Set to false to hide V2 block creation options
const ENABLE_V2_BLOCK_CREATION = true;

interface SectionEditorV2Props {
  section: FormSectionV2;
  onUpdate: (section: FormSectionV2) => void;
  onDelete: () => void;
}

export function SectionEditorV2({ section, onUpdate, onDelete }: SectionEditorV2Props) {
  const [isOpen, setIsOpen] = useState(true);
  const [isEditingTitle, setIsEditingTitle] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Add a V1 interactive field
  const addInteractiveField = () => {
    const newField: FormFieldV2 = {
      id: uuid(),
      type: "text",
      label: "New Field",
      required: false,
    } as FormFieldV2;
    onUpdate({
      ...section,
      fields: [...section.fields, newField],
    });
  };

  // Add V2 block types
  const addStaticTextBlock = () => {
    const newField: FormFieldV2 = {
      id: uuid(),
      type: "static_text",
      title: "Information",
      body: "Enter your informational or legal text here...",
    };
    onUpdate({
      ...section,
      fields: [...section.fields, newField],
    });
  };

  const addConsentBlock = () => {
    const newField: FormFieldV2 = {
      id: uuid(),
      type: "consent_block",
      title: "Consent",
      body: "Enter the legal text that requires acknowledgment...",
      acknowledgeLabel: "I have read and understand the above",
      required: true,
    };
    onUpdate({
      ...section,
      fields: [...section.fields, newField],
    });
  };

  const addInitialBlock = () => {
    const newField: FormFieldV2 = {
      id: uuid(),
      type: "initial",
      label: "I acknowledge the above",
      required: true,
    };
    onUpdate({
      ...section,
      fields: [...section.fields, newField],
    });
  };

  const addSignatureBlock = () => {
    const newField: FormFieldV2 = {
      id: uuid(),
      type: "signature",
      label: "Signature",
    };
    onUpdate({
      ...section,
      fields: [...section.fields, newField],
    });
  };

  const updateField = (index: number, field: FormFieldV2) => {
    const newFields = [...section.fields];
    newFields[index] = field;
    onUpdate({ ...section, fields: newFields });
  };

  const deleteField = (index: number) => {
    onUpdate({
      ...section,
      fields: section.fields.filter((_, i) => i !== index),
    });
  };

  const handleFieldDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = section.fields.findIndex((f) => f.id === active.id);
    const newIndex = section.fields.findIndex((f) => f.id === over.id);

    if (oldIndex !== -1 && newIndex !== -1) {
      onUpdate({
        ...section,
        fields: arrayMove(section.fields, oldIndex, newIndex),
      });
    }
  };

  // Count fields by category
  const v2BlockCount = section.fields.filter((f) =>
    ["static_text", "consent_block", "initial", "signature"].includes(f.type)
  ).length;
  const interactiveFieldCount = section.fields.length - v2BlockCount;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`border rounded-lg bg-card transition-all ${
        isDragging ? "opacity-50 shadow-lg z-50" : ""
      }`}
      data-testid={`section-${section.id}`}
    >
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className="flex items-center gap-3 p-4 border-b">
          <div
            className="cursor-grab text-muted-foreground touch-none"
            data-testid={`section-drag-${section.id}`}
            {...attributes}
            {...listeners}
          >
            <GripVertical className="h-5 w-5" />
          </div>

          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="icon" className="shrink-0">
              {isOpen ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
          </CollapsibleTrigger>

          <div className="flex-1 min-w-0">
            {isEditingTitle ? (
              <Input
                value={section.title}
                onChange={(e) =>
                  onUpdate({ ...section, title: e.target.value })
                }
                onBlur={() => setIsEditingTitle(false)}
                onKeyDown={(e) => e.key === "Enter" && setIsEditingTitle(false)}
                autoFocus
                className="font-semibold"
                data-testid={`input-section-title-${section.id}`}
              />
            ) : (
              <div
                className="font-semibold cursor-pointer hover:text-primary transition-colors"
                onClick={() => setIsEditingTitle(true)}
                data-testid={`text-section-title-${section.id}`}
              >
                {section.title}
                <span className="ml-2 text-xs font-normal text-muted-foreground">
                  ({interactiveFieldCount} field{interactiveFieldCount !== 1 ? "s" : ""}
                  {v2BlockCount > 0 && `, ${v2BlockCount} block${v2BlockCount !== 1 ? "s" : ""}`})
                </span>
              </div>
            )}
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={onDelete}
            className="text-destructive shrink-0"
            data-testid={`button-delete-section-${section.id}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>

        <CollapsibleContent>
          <div className="p-4 space-y-2">
            {section.fields.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">No fields in this section</p>
                <div className="mt-3 flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={addInteractiveField}
                    data-testid={`button-add-first-field-${section.id}`}
                  >
                    <Plus className="h-4 w-4 mr-1.5" />
                    Add Field
                  </Button>
                  {ENABLE_V2_BLOCK_CREATION && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Plus className="h-4 w-4 mr-1.5" />
                          Add Block
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="center">
                        <DropdownMenuItem onClick={addStaticTextBlock}>
                          <FileText className="h-4 w-4 mr-2 text-blue-500" />
                          Static Text
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={addConsentBlock}>
                          <CheckSquare className="h-4 w-4 mr-2 text-green-500" />
                          Consent Block
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={addInitialBlock}>
                          <Edit3 className="h-4 w-4 mr-2 text-amber-500" />
                          Initial
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={addSignatureBlock}>
                          <PenLine className="h-4 w-4 mr-2 text-purple-500" />
                          Signature
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </div>
            ) : (
              <>
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleFieldDragEnd}
                >
                  <SortableContext
                    items={section.fields.map((f) => f.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {section.fields.map((field, index) => (
                      <FieldEditorV2
                        key={field.id}
                        field={field}
                        onUpdate={(updated) => updateField(index, updated)}
                        onDelete={() => deleteField(index)}
                      />
                    ))}
                  </SortableContext>
                </DndContext>

                <div className="flex items-center gap-2 mt-4">
                  <Button
                    variant="outline"
                    className="flex-1 border-dashed"
                    onClick={addInteractiveField}
                    data-testid={`button-add-field-${section.id}`}
                  >
                    <Plus className="h-4 w-4 mr-1.5" />
                    Add Field
                  </Button>
                  {ENABLE_V2_BLOCK_CREATION && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="outline"
                          className="border-dashed"
                          data-testid={`button-add-block-${section.id}`}
                        >
                          <Plus className="h-4 w-4 mr-1.5" />
                          Add Block
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={addStaticTextBlock}>
                          <FileText className="h-4 w-4 mr-2 text-blue-500" />
                          Static Text
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={addConsentBlock}>
                          <CheckSquare className="h-4 w-4 mr-2 text-green-500" />
                          Consent Block
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={addInitialBlock}>
                          <Edit3 className="h-4 w-4 mr-2 text-amber-500" />
                          Initial
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={addSignatureBlock}>
                          <PenLine className="h-4 w-4 mr-2 text-purple-500" />
                          Signature
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

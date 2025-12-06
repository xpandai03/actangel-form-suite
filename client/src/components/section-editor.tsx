import { useState } from "react";
import { ChevronDown, ChevronRight, GripVertical, Plus, Trash2 } from "lucide-react";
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
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { FieldEditor } from "@/components/field-editor";
import type { FormSection, FormField } from "@shared/schema";
import { v4 as uuid } from "uuid";

interface SectionEditorProps {
  section: FormSection;
  onUpdate: (section: FormSection) => void;
  onDelete: () => void;
}

export function SectionEditor({ section, onUpdate, onDelete }: SectionEditorProps) {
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

  const addField = () => {
    const newField: FormField = {
      id: uuid(),
      label: "New Field",
      type: "text",
      required: false,
    };
    onUpdate({
      ...section,
      fields: [...section.fields, newField],
    });
  };

  const updateField = (index: number, field: FormField) => {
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

  return (
    <div 
      ref={setNodeRef}
      style={style}
      className={`border rounded-lg bg-card transition-all ${isDragging ? "opacity-50 shadow-lg z-50" : ""}`}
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
              {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </Button>
          </CollapsibleTrigger>
          
          <div className="flex-1 min-w-0">
            {isEditingTitle ? (
              <Input
                value={section.title}
                onChange={(e) => onUpdate({ ...section, title: e.target.value })}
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
                  ({section.fields.length} field{section.fields.length !== 1 ? "s" : ""})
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
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-3"
                  onClick={addField}
                  data-testid={`button-add-first-field-${section.id}`}
                >
                  <Plus className="h-4 w-4 mr-1.5" />
                  Add Field
                </Button>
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
                      <FieldEditor
                        key={field.id}
                        field={field}
                        onUpdate={(updated) => updateField(index, updated)}
                        onDelete={() => deleteField(index)}
                      />
                    ))}
                  </SortableContext>
                </DndContext>
                <Button 
                  variant="outline" 
                  className="w-full border-dashed mt-4"
                  onClick={addField}
                  data-testid={`button-add-field-${section.id}`}
                >
                  <Plus className="h-4 w-4 mr-1.5" />
                  Add Field
                </Button>
              </>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

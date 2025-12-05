import { useState } from "react";
import { ChevronDown, ChevronRight, GripVertical, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { FieldEditor } from "@/components/field-editor";
import type { FormSection, FormField, FieldType } from "@shared/schema";
import { v4 as uuid } from "uuid";

interface SectionEditorProps {
  section: FormSection;
  onUpdate: (section: FormSection) => void;
  onDelete: () => void;
  isDragging?: boolean;
}

export function SectionEditor({ section, onUpdate, onDelete, isDragging }: SectionEditorProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [isEditingTitle, setIsEditingTitle] = useState(false);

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

  const moveField = (fromIndex: number, toIndex: number) => {
    const newFields = [...section.fields];
    const [removed] = newFields.splice(fromIndex, 1);
    newFields.splice(toIndex, 0, removed);
    onUpdate({ ...section, fields: newFields });
  };

  return (
    <div 
      className={`border rounded-lg bg-card transition-all ${isDragging ? "opacity-50 shadow-lg" : ""}`}
      data-testid={`section-${section.id}`}
    >
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className="flex items-center gap-3 p-4 border-b">
          <div className="cursor-grab text-muted-foreground" data-testid={`section-drag-${section.id}`}>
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
                {section.fields.map((field, index) => (
                  <FieldEditor
                    key={field.id}
                    field={field}
                    onUpdate={(updated) => updateField(index, updated)}
                    onDelete={() => deleteField(index)}
                  />
                ))}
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

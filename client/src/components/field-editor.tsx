import { useState } from "react";
import { GripVertical, Plus, Settings2, Trash2, X } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { FormField, FieldType } from "@shared/schema";
import { fieldTypes } from "@shared/schema";

const fieldTypeLabels: Record<FieldType, string> = {
  text: "Short Text",
  textarea: "Long Text",
  date: "Date",
  email: "Email",
  phone: "Phone",
  number: "Number",
  dropdown: "Dropdown",
  radio: "Radio Buttons",
  checkbox: "Checkbox",
  multiselect: "Multi-Select",
};

const fieldTypeIcons: Record<FieldType, string> = {
  text: "Aa",
  textarea: "T",
  date: "D",
  email: "@",
  phone: "#",
  number: "123",
  dropdown: "v",
  radio: "O",
  checkbox: "V",
  multiselect: "[v]",
};

interface FieldEditorProps {
  field: FormField;
  onUpdate: (field: FormField) => void;
  onDelete: () => void;
}

export function SortableFieldEditor({ field, onUpdate, onDelete }: FieldEditorProps) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [newOption, setNewOption] = useState("");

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

  const hasOptions = ["dropdown", "radio", "multiselect"].includes(field.type);

  const handleTypeChange = (type: FieldType) => {
    const needsOptions = ["dropdown", "radio", "multiselect"].includes(type);
    onUpdate({
      ...field,
      type,
      options: needsOptions && (!field.options || field.options.length === 0) 
        ? ["Option 1", "Option 2"] 
        : field.options,
    });
  };

  const addOption = () => {
    if (newOption.trim()) {
      onUpdate({
        ...field,
        options: [...(field.options || []), newOption.trim()],
      });
      setNewOption("");
    }
  };

  const removeOption = (index: number) => {
    onUpdate({
      ...field,
      options: field.options?.filter((_, i) => i !== index),
    });
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...(field.options || [])];
    newOptions[index] = value;
    onUpdate({ ...field, options: newOptions });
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
        
        <div className="h-8 w-8 rounded bg-muted flex items-center justify-center text-xs font-mono text-muted-foreground shrink-0">
          {fieldTypeIcons[field.type]}
        </div>
        
        <div className="flex-1 min-w-0">
          <p className="font-medium truncate" data-testid={`field-label-${field.id}`}>{field.label}</p>
          <p className="text-xs text-muted-foreground">{fieldTypeLabels[field.type]}</p>
        </div>
        
        {field.required && (
          <Badge variant="secondary" className="text-xs shrink-0">Required</Badge>
        )}
        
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
            <SheetTitle>Edit Field</SheetTitle>
            <SheetDescription>
              Configure the field properties and validation rules.
            </SheetDescription>
          </SheetHeader>
          
          <div className="mt-6 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="field-label">Label</Label>
              <Input
                id="field-label"
                value={field.label}
                onChange={(e) => onUpdate({ ...field, label: e.target.value })}
                data-testid="input-field-label"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="field-type">Field Type</Label>
              <Select value={field.type} onValueChange={handleTypeChange}>
                <SelectTrigger id="field-type" data-testid="select-field-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {fieldTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {fieldTypeLabels[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="field-placeholder">Placeholder</Label>
              <Input
                id="field-placeholder"
                value={field.placeholder || ""}
                onChange={(e) => onUpdate({ ...field, placeholder: e.target.value })}
                placeholder="Enter placeholder text..."
                data-testid="input-field-placeholder"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="field-help">Help Text</Label>
              <Input
                id="field-help"
                value={field.helpText || ""}
                onChange={(e) => onUpdate({ ...field, helpText: e.target.value })}
                placeholder="Additional instructions..."
                data-testid="input-field-help"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="field-required">Required</Label>
                <p className="text-xs text-muted-foreground">Field must be filled out</p>
              </div>
              <Switch
                id="field-required"
                checked={field.required}
                onCheckedChange={(checked) => onUpdate({ ...field, required: checked })}
                data-testid="switch-field-required"
              />
            </div>
            
            {hasOptions && (
              <div className="space-y-3">
                <Label>Options</Label>
                <div className="space-y-2">
                  {field.options?.map((option, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Input
                        value={option}
                        onChange={(e) => updateOption(index, e.target.value)}
                        data-testid={`input-option-${index}`}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeOption(index)}
                        disabled={field.options && field.options.length <= 1}
                        data-testid={`button-remove-option-${index}`}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  <div className="flex items-center gap-2">
                    <Input
                      value={newOption}
                      onChange={(e) => setNewOption(e.target.value)}
                      placeholder="Add new option..."
                      onKeyDown={(e) => e.key === "Enter" && addOption()}
                      data-testid="input-new-option"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={addOption}
                      disabled={!newOption.trim()}
                      data-testid="button-add-option"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

export { SortableFieldEditor as FieldEditor };

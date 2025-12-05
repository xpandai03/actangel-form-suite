import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { FormField } from "@shared/schema";

interface FieldRendererProps {
  field: FormField;
  value: any;
  onChange: (value: any) => void;
  error?: string;
}

export function FieldRenderer({ field, value, onChange, error }: FieldRendererProps) {
  const renderInput = () => {
    switch (field.type) {
      case "text":
        return (
          <Input
            type="text"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            className={error ? "border-destructive" : ""}
            data-testid={`input-${field.id}`}
          />
        );
        
      case "textarea":
        return (
          <Textarea
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            className={`min-h-[120px] ${error ? "border-destructive" : ""}`}
            data-testid={`textarea-${field.id}`}
          />
        );
        
      case "email":
        return (
          <Input
            type="email"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder || "email@example.com"}
            className={error ? "border-destructive" : ""}
            data-testid={`input-${field.id}`}
          />
        );
        
      case "phone":
        return (
          <Input
            type="tel"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder || "(555) 555-5555"}
            className={error ? "border-destructive" : ""}
            data-testid={`input-${field.id}`}
          />
        );
        
      case "number":
        return (
          <Input
            type="number"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            className={error ? "border-destructive" : ""}
            data-testid={`input-${field.id}`}
          />
        );
        
      case "date":
        return (
          <Input
            type="date"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            className={error ? "border-destructive" : ""}
            data-testid={`input-${field.id}`}
          />
        );
        
      case "dropdown":
        return (
          <Select value={value || ""} onValueChange={onChange}>
            <SelectTrigger 
              className={error ? "border-destructive" : ""} 
              data-testid={`select-${field.id}`}
            >
              <SelectValue placeholder={field.placeholder || "Select an option..."} />
            </SelectTrigger>
            <SelectContent>
              {field.options?.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
        
      case "radio":
        return (
          <RadioGroup value={value || ""} onValueChange={onChange} data-testid={`radio-group-${field.id}`}>
            <div className="space-y-3">
              {field.options?.map((option) => (
                <div key={option} className="flex items-center space-x-3">
                  <RadioGroupItem 
                    value={option} 
                    id={`${field.id}-${option}`}
                    data-testid={`radio-${field.id}-${option}`}
                  />
                  <Label htmlFor={`${field.id}-${option}`} className="font-normal cursor-pointer">
                    {option}
                  </Label>
                </div>
              ))}
            </div>
          </RadioGroup>
        );
        
      case "checkbox":
        return (
          <div className="flex items-center space-x-3">
            <Checkbox
              id={field.id}
              checked={value || false}
              onCheckedChange={onChange}
              data-testid={`checkbox-${field.id}`}
            />
            <Label htmlFor={field.id} className="font-normal cursor-pointer">
              {field.placeholder || "I agree"}
            </Label>
          </div>
        );
        
      case "multiselect":
        const selectedValues = Array.isArray(value) ? value : [];
        return (
          <div className="space-y-3 border rounded-md p-4" data-testid={`multiselect-${field.id}`}>
            {field.options?.map((option) => (
              <div key={option} className="flex items-center space-x-3">
                <Checkbox
                  id={`${field.id}-${option}`}
                  checked={selectedValues.includes(option)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      onChange([...selectedValues, option]);
                    } else {
                      onChange(selectedValues.filter((v: string) => v !== option));
                    }
                  }}
                  data-testid={`multiselect-option-${field.id}-${option}`}
                />
                <Label htmlFor={`${field.id}-${option}`} className="font-normal cursor-pointer">
                  {option}
                </Label>
              </div>
            ))}
          </div>
        );
        
      default:
        return (
          <Input
            type="text"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            data-testid={`input-${field.id}`}
          />
        );
    }
  };

  return (
    <div className="space-y-2" data-testid={`field-container-${field.id}`}>
      <Label htmlFor={field.id} className="text-sm font-medium">
        {field.label}
        {field.required && <span className="text-destructive ml-1">*</span>}
      </Label>
      {renderInput()}
      {field.helpText && (
        <p className="text-xs text-muted-foreground">{field.helpText}</p>
      )}
      {error && (
        <p className="text-xs text-destructive" data-testid={`error-${field.id}`}>{error}</p>
      )}
    </div>
  );
}

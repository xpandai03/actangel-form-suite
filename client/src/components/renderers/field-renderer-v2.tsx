/**
 * FieldRendererV2
 *
 * Extended field renderer that supports both V1 interactive fields
 * and V2 legal document block types.
 *
 * This component acts as a router, delegating to the appropriate
 * specialized renderer based on field type.
 *
 * V1 Fields: text, textarea, email, phone, number, date, dropdown, radio, checkbox, multiselect
 * V2 Blocks: static_text, consent_block, initial, signature
 *
 * Feature Toggle:
 * Set ENABLE_V2_BLOCKS to false to disable V2 block rendering.
 * When disabled, V2 blocks will render a placeholder message.
 */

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

import { StaticTextBlockRenderer } from "./static-text-block-renderer";
import { ConsentBlockRenderer } from "./consent-block-renderer";
import { InitialBlockRenderer } from "./initial-block-renderer";
import { SignatureBlockRenderer } from "./signature-block-renderer";

import type { FormFieldV2 } from "@shared/schema_v2";
import {
  isStaticTextBlock,
  isConsentBlock,
  isInitialBlock,
  isSignatureBlock,
} from "@shared/schema_v2";

// Feature toggle for V2 blocks
// Set to false to disable V2 block rendering (for gradual rollout)
const ENABLE_V2_BLOCKS = true;

interface FieldRendererV2Props {
  field: FormFieldV2;
  value: any;
  onChange: (value: any) => void;
  error?: string;
}

export function FieldRendererV2({ field, value, onChange, error }: FieldRendererV2Props) {
  // Handle V2 block types
  if (ENABLE_V2_BLOCKS) {
    if (isStaticTextBlock(field)) {
      // Static text doesn't need value/onChange - it's display only
      return <StaticTextBlockRenderer field={field} />;
    }

    if (isConsentBlock(field)) {
      return (
        <ConsentBlockRenderer
          field={field}
          value={value}
          onChange={onChange}
          error={error}
        />
      );
    }

    if (isInitialBlock(field)) {
      return (
        <InitialBlockRenderer
          field={field}
          value={value}
          onChange={onChange}
          error={error}
        />
      );
    }

    if (isSignatureBlock(field)) {
      return (
        <SignatureBlockRenderer
          field={field}
          value={value}
          onChange={onChange}
          error={error}
        />
      );
    }
  } else {
    // V2 blocks disabled - show placeholder
    if (isStaticTextBlock(field) || isConsentBlock(field) || isInitialBlock(field) || isSignatureBlock(field)) {
      return (
        <div className="p-4 border border-dashed rounded-md bg-muted/20">
          <p className="text-sm text-muted-foreground">
            [V2 Block: {field.type}] - Enable V2 blocks to view this content
          </p>
        </div>
      );
    }
  }

  // Handle V1 interactive field types
  // Type assertion needed because we've ruled out V2 types above
  const v1Field = field as any;

  const renderInput = () => {
    switch (v1Field.type) {
      case "text":
        return (
          <Input
            type="text"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={v1Field.placeholder}
            className={error ? "border-destructive" : ""}
            data-testid={`input-${v1Field.id}`}
          />
        );

      case "textarea":
        return (
          <Textarea
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={v1Field.placeholder}
            className={`min-h-[120px] ${error ? "border-destructive" : ""}`}
            data-testid={`textarea-${v1Field.id}`}
          />
        );

      case "email":
        return (
          <Input
            type="email"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={v1Field.placeholder || "email@example.com"}
            className={error ? "border-destructive" : ""}
            data-testid={`input-${v1Field.id}`}
          />
        );

      case "phone":
        return (
          <Input
            type="tel"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={v1Field.placeholder || "(555) 555-5555"}
            className={error ? "border-destructive" : ""}
            data-testid={`input-${v1Field.id}`}
          />
        );

      case "number":
        return (
          <Input
            type="number"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={v1Field.placeholder}
            className={error ? "border-destructive" : ""}
            data-testid={`input-${v1Field.id}`}
          />
        );

      case "date":
        return (
          <Input
            type="date"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            className={error ? "border-destructive" : ""}
            data-testid={`input-${v1Field.id}`}
          />
        );

      case "dropdown":
        return (
          <Select value={value || ""} onValueChange={onChange}>
            <SelectTrigger
              className={error ? "border-destructive" : ""}
              data-testid={`select-${v1Field.id}`}
            >
              <SelectValue placeholder={v1Field.placeholder || "Select an option..."} />
            </SelectTrigger>
            <SelectContent>
              {v1Field.options?.map((option: string) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case "radio":
        return (
          <RadioGroup
            value={value || ""}
            onValueChange={onChange}
            data-testid={`radio-group-${v1Field.id}`}
          >
            <div className="space-y-3">
              {v1Field.options?.map((option: string) => (
                <div key={option} className="flex items-center space-x-3">
                  <RadioGroupItem
                    value={option}
                    id={`${v1Field.id}-${option}`}
                    data-testid={`radio-${v1Field.id}-${option}`}
                  />
                  <Label
                    htmlFor={`${v1Field.id}-${option}`}
                    className="font-normal cursor-pointer"
                  >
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
              id={v1Field.id}
              checked={value || false}
              onCheckedChange={onChange}
              data-testid={`checkbox-${v1Field.id}`}
            />
            <Label htmlFor={v1Field.id} className="font-normal cursor-pointer">
              {v1Field.placeholder || "I agree"}
            </Label>
          </div>
        );

      case "multiselect":
        const selectedValues = Array.isArray(value) ? value : [];
        return (
          <div
            className="space-y-3 border rounded-md p-4"
            data-testid={`multiselect-${v1Field.id}`}
          >
            {v1Field.options?.map((option: string) => (
              <div key={option} className="flex items-center space-x-3">
                <Checkbox
                  id={`${v1Field.id}-${option}`}
                  checked={selectedValues.includes(option)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      onChange([...selectedValues, option]);
                    } else {
                      onChange(selectedValues.filter((v: string) => v !== option));
                    }
                  }}
                  data-testid={`multiselect-option-${v1Field.id}-${option}`}
                />
                <Label
                  htmlFor={`${v1Field.id}-${option}`}
                  className="font-normal cursor-pointer"
                >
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
            placeholder={v1Field.placeholder}
            data-testid={`input-${v1Field.id}`}
          />
        );
    }
  };

  return (
    <div className="space-y-2" data-testid={`field-container-${v1Field.id}`}>
      <Label htmlFor={v1Field.id} className="text-sm font-medium">
        {v1Field.label}
        {v1Field.required && <span className="text-destructive ml-1">*</span>}
      </Label>
      {renderInput()}
      {v1Field.helpText && (
        <p className="text-xs text-muted-foreground">{v1Field.helpText}</p>
      )}
      {error && (
        <p className="text-xs text-destructive" data-testid={`error-${v1Field.id}`}>
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Check if a field requires user input (for validation purposes)
 * Static text blocks don't require input
 */
export function fieldRequiresInput(field: FormFieldV2): boolean {
  return field.type !== "static_text";
}

/**
 * Get the label for a field (used in Typeform mode)
 * V2 blocks have different label sources
 */
export function getFieldLabel(field: FormFieldV2): string {
  if (isStaticTextBlock(field)) {
    return field.title || "Information";
  }
  if (isConsentBlock(field)) {
    return field.title;
  }
  if (isInitialBlock(field)) {
    return field.label;
  }
  if (isSignatureBlock(field)) {
    return field.label || "Signature";
  }
  // V1 fields
  return (field as any).label || "";
}

/**
 * Check if a field is required (for validation)
 */
export function isFieldRequired(field: FormFieldV2): boolean {
  // Static text is never required (no input)
  if (isStaticTextBlock(field)) {
    return false;
  }
  if (isConsentBlock(field)) {
    return field.required;
  }
  if (isInitialBlock(field)) {
    return field.required;
  }
  if (isSignatureBlock(field)) {
    return true; // Signatures are always required
  }
  // V1 fields
  return (field as any).required || false;
}

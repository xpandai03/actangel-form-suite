/**
 * FieldEditorV2
 *
 * Unified field editor that handles both V1 interactive fields
 * and V2 legal document block types.
 *
 * Routes to the appropriate specialized editor based on field type.
 *
 * Feature Toggle:
 * Set ENABLE_V2_EDITORS to false to hide V2 block editors.
 */

import { FieldEditor } from "@/components/field-editor";
import { StaticTextEditor } from "./static-text-editor";
import { ConsentBlockEditor } from "./consent-block-editor";
import { InitialBlockEditor } from "./initial-block-editor";
import { SignatureBlockEditor } from "./signature-block-editor";

import type { FormFieldV2 } from "@shared/schema_v2";
import {
  isStaticTextBlock,
  isConsentBlock,
  isInitialBlock,
  isSignatureBlock,
} from "@shared/schema_v2";

// Feature toggle for V2 block editors
// Set to false to disable V2 block editing (for gradual rollout)
const ENABLE_V2_EDITORS = true;

interface FieldEditorV2Props {
  field: FormFieldV2;
  onUpdate: (field: FormFieldV2) => void;
  onDelete: () => void;
}

export function FieldEditorV2({ field, onUpdate, onDelete }: FieldEditorV2Props) {
  // Handle V2 block types
  if (ENABLE_V2_EDITORS) {
    if (isStaticTextBlock(field)) {
      return (
        <StaticTextEditor
          field={field}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      );
    }

    if (isConsentBlock(field)) {
      return (
        <ConsentBlockEditor
          field={field}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      );
    }

    if (isInitialBlock(field)) {
      return (
        <InitialBlockEditor
          field={field}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      );
    }

    if (isSignatureBlock(field)) {
      return (
        <SignatureBlockEditor
          field={field}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      );
    }
  }

  // Fall back to V1 field editor for interactive fields
  // Type cast needed because FieldEditor expects V1 FormField type
  return (
    <FieldEditor
      field={field as any}
      onUpdate={onUpdate as any}
      onDelete={onDelete}
    />
  );
}

/**
 * Get the display label for a field (for use in section headers, etc.)
 */
export function getEditorFieldLabel(field: FormFieldV2): string {
  if (isStaticTextBlock(field)) {
    return field.title || "Static Text";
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
  return (field as any).label || "Field";
}

/**
 * Get the type label for display (e.g., "Short Text", "Consent Block")
 */
export function getEditorFieldTypeLabel(field: FormFieldV2): string {
  switch (field.type) {
    case "static_text":
      return "Static Text";
    case "consent_block":
      return "Consent Block";
    case "initial":
      return "Initial";
    case "signature":
      return "Signature";
    case "text":
      return "Short Text";
    case "textarea":
      return "Long Text";
    case "email":
      return "Email";
    case "phone":
      return "Phone";
    case "number":
      return "Number";
    case "date":
      return "Date";
    case "dropdown":
      return "Dropdown";
    case "radio":
      return "Radio Buttons";
    case "checkbox":
      return "Checkbox";
    case "multiselect":
      return "Multi-Select";
    default:
      return "Unknown";
  }
}

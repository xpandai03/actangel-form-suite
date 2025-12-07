/**
 * Schema Adapter Layer
 *
 * Provides compatibility functions to convert between V1 and V2 form schemas.
 * This ensures the system won't break as we introduce new types.
 *
 * Key functions:
 * - normalizeFormSchema: Converts V1 or V2 schema to V2 format
 * - normalizeToV1: Converts V2 schema back to V1 (for legacy compatibility)
 * - isV2Schema: Detects if a schema uses V2 features
 */

import type {
  Form,
  FormField,
  FormSection,
  FormSchemaDefinition,
} from "./schema";

import type {
  FormV2,
  FormFieldV2,
  FormSectionV2,
  FormSchemaDefinitionV2,
  StaticTextBlock,
  ConsentBlock,
  InitialBlock,
  SignatureBlock,
} from "./schema_v2";

import {
  legalBlockTypes,
  type LegalBlockType,
} from "./schema_v2";

// =============================================================================
// TYPE DETECTION
// =============================================================================

/**
 * Check if a field type is a V2 legal block type
 */
function isLegalBlockType(type: string): type is LegalBlockType {
  return legalBlockTypes.includes(type as LegalBlockType);
}

/**
 * Check if a form uses V2 schema features
 * Returns true if any field uses V2 legal block types
 */
export function isV2Schema(form: Form | FormV2): boolean {
  // Check for explicit schema version marker
  if ("schemaVersion" in form && form.schemaVersion === 2) {
    return true;
  }

  // Check if any field uses V2 types
  for (const section of form.sections) {
    for (const field of section.fields) {
      if (isLegalBlockType(field.type)) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Check if a form schema definition uses V2 features
 */
export function isV2SchemaDefinition(
  schema: FormSchemaDefinition | FormSchemaDefinitionV2
): boolean {
  for (const section of schema.sections) {
    for (const field of section.fields) {
      if (isLegalBlockType(field.type)) {
        return true;
      }
    }
  }
  return false;
}

// =============================================================================
// V1 → V2 CONVERSION
// =============================================================================

/**
 * Convert a V1 field to V2 format
 * V1 fields are already compatible with V2, just need type assertion
 */
function convertFieldToV2(field: FormField): FormFieldV2 {
  // V1 fields are a subset of V2 fields, so they're directly compatible
  return field as unknown as FormFieldV2;
}

/**
 * Convert a V1 section to V2 format
 */
function convertSectionToV2(section: FormSection): FormSectionV2 {
  return {
    id: section.id,
    title: section.title,
    description: section.description,
    fields: section.fields.map(convertFieldToV2),
  };
}

/**
 * Normalize a form schema (V1 or V2) to V2 format
 *
 * This is the primary adapter function. It ensures any schema
 * passed to it is returned in V2 format.
 */
export function normalizeFormSchema(form: Form | FormV2): FormV2 {
  // If already V2, return as-is
  if (isV2Schema(form)) {
    return form as FormV2;
  }

  // Convert V1 to V2
  const v1Form = form as Form;
  return {
    id: v1Form.id,
    title: v1Form.title,
    description: v1Form.description,
    sections: v1Form.sections.map(convertSectionToV2),
    status: v1Form.status,
    renderStyle: v1Form.renderStyle,
    theme: v1Form.theme,
    schemaVersion: 2,
    createdAt: v1Form.createdAt,
    updatedAt: v1Form.updatedAt,
  };
}

/**
 * Normalize a form schema definition (V1 or V2) to V2 format
 */
export function normalizeSchemaDefinition(
  schema: FormSchemaDefinition | FormSchemaDefinitionV2
): FormSchemaDefinitionV2 {
  return {
    title: schema.title,
    description: schema.description,
    sections: schema.sections.map((section) => ({
      id: section.id,
      title: section.title,
      description: section.description,
      fields: section.fields.map((field) => field as unknown as FormFieldV2),
    })),
  };
}

// =============================================================================
// V2 → V1 CONVERSION (for legacy compatibility)
// =============================================================================

/**
 * Strategy for handling V2-only fields when converting to V1
 */
export type V2ToV1Strategy =
  | "drop" // Remove V2 fields entirely
  | "convert" // Convert V2 fields to closest V1 equivalent
  | "error"; // Throw error if V2 fields present

/**
 * Convert a V2 field to V1 format
 *
 * @param field - The V2 field to convert
 * @param strategy - How to handle V2-only field types
 * @returns The V1 field, or null if the field should be dropped
 */
function convertFieldToV1(
  field: FormFieldV2,
  strategy: V2ToV1Strategy
): FormField | null {
  // If it's already a V1-compatible field, return as-is
  if (!isLegalBlockType(field.type)) {
    return field as unknown as FormField;
  }

  // Handle V2-only field types based on strategy
  switch (strategy) {
    case "drop":
      return null;

    case "error":
      throw new Error(
        `Cannot convert V2 field type "${field.type}" to V1 schema. ` +
          `Use strategy "drop" or "convert" to handle V2 fields.`
      );

    case "convert":
      return convertLegalBlockToV1Field(field);

    default:
      throw new Error(`Unknown V2 to V1 conversion strategy: ${strategy}`);
  }
}

/**
 * Convert a V2 legal block to the closest V1 field equivalent
 */
function convertLegalBlockToV1Field(
  field: StaticTextBlock | ConsentBlock | InitialBlock | SignatureBlock
): FormField {
  switch (field.type) {
    case "static_text":
      // Convert static text to a textarea (read-only in practice)
      return {
        id: field.id,
        type: "textarea",
        label: field.title || "Information",
        required: false,
        placeholder: field.body.substring(0, 100) + "...",
        helpText: "This is informational text from the original document.",
      };

    case "consent_block":
      // Convert consent block to a checkbox
      return {
        id: field.id,
        type: "checkbox",
        label: field.acknowledgeLabel || field.title,
        required: field.required,
        helpText: field.body.substring(0, 200) + "...",
      };

    case "initial":
      // Convert initial to a text field
      return {
        id: field.id,
        type: "text",
        label: field.label,
        required: field.required,
        placeholder: "Enter your initials",
      };

    case "signature":
      // Convert signature to a text field (signature capture not in V1)
      return {
        id: field.id,
        type: "text",
        label: field.label || "Signature",
        required: true,
        placeholder: "Type your full name as signature",
      };

    default:
      // This should never happen with proper typing
      throw new Error(`Unknown legal block type: ${(field as any).type}`);
  }
}

/**
 * Convert a V2 section to V1 format
 */
function convertSectionToV1(
  section: FormSectionV2,
  strategy: V2ToV1Strategy
): FormSection {
  const v1Fields: FormField[] = [];

  for (const field of section.fields) {
    const v1Field = convertFieldToV1(field, strategy);
    if (v1Field !== null) {
      v1Fields.push(v1Field);
    }
  }

  return {
    id: section.id,
    title: section.title,
    description: section.description,
    fields: v1Fields,
  };
}

/**
 * Convert a V2 form back to V1 format
 *
 * @param form - The V2 form to convert
 * @param strategy - How to handle V2-only field types (default: "convert")
 * @returns The form in V1 format
 */
export function normalizeToV1(
  form: FormV2,
  strategy: V2ToV1Strategy = "convert"
): Form {
  return {
    id: form.id,
    title: form.title,
    description: form.description,
    sections: form.sections.map((section) =>
      convertSectionToV1(section, strategy)
    ),
    status: form.status,
    renderStyle: form.renderStyle,
    theme: form.theme,
    createdAt: form.createdAt,
    updatedAt: form.updatedAt,
  };
}

/**
 * Convert a V2 schema definition to V1 format
 */
export function normalizeSchemaDefinitionToV1(
  schema: FormSchemaDefinitionV2,
  strategy: V2ToV1Strategy = "convert"
): FormSchemaDefinition {
  return {
    title: schema.title,
    description: schema.description,
    sections: schema.sections.map((section) =>
      convertSectionToV1(section, strategy)
    ),
  };
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Count V2-only fields in a form
 */
export function countV2Fields(form: Form | FormV2): number {
  let count = 0;
  for (const section of form.sections) {
    for (const field of section.fields) {
      if (isLegalBlockType(field.type)) {
        count++;
      }
    }
  }
  return count;
}

/**
 * Get all V2-only fields from a form
 */
export function getV2Fields(
  form: FormV2
): (StaticTextBlock | ConsentBlock | InitialBlock | SignatureBlock)[] {
  const v2Fields: (StaticTextBlock | ConsentBlock | InitialBlock | SignatureBlock)[] = [];

  for (const section of form.sections) {
    for (const field of section.fields) {
      if (isLegalBlockType(field.type)) {
        v2Fields.push(
          field as StaticTextBlock | ConsentBlock | InitialBlock | SignatureBlock
        );
      }
    }
  }

  return v2Fields;
}

/**
 * Validate that a form can be safely used with V1 components
 * Returns true if the form contains no V2-only fields
 */
export function isV1Compatible(form: Form | FormV2): boolean {
  return countV2Fields(form) === 0;
}

/**
 * Get a summary of field types used in a form
 */
export function getFieldTypeSummary(
  form: Form | FormV2
): Record<string, number> {
  const summary: Record<string, number> = {};

  for (const section of form.sections) {
    for (const field of section.fields) {
      summary[field.type] = (summary[field.type] || 0) + 1;
    }
  }

  return summary;
}

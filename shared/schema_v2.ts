import { z } from "zod";

/**
 * Schema V2 for Xpand Form Suite
 *
 * This file introduces new block types to support legal consent documents:
 * - static_text: Non-interactive text blocks for legal paragraphs
 * - consent_block: Legal text with required acknowledgment checkbox
 * - initial: Fields requiring user initials
 * - signature: Signature capture blocks
 *
 * All existing field types from V1 are preserved for backwards compatibility.
 */

// =============================================================================
// FIELD TYPES (V1 + V2)
// =============================================================================

// Original V1 interactive field types
export const interactiveFieldTypes = [
  "text",
  "textarea",
  "date",
  "email",
  "phone",
  "number",
  "dropdown",
  "radio",
  "checkbox",
  "multiselect"
] as const;

export type InteractiveFieldType = typeof interactiveFieldTypes[number];

// New V2 block types for legal documents
export const legalBlockTypes = [
  "static_text",
  "consent_block",
  "initial",
  "signature"
] as const;

export type LegalBlockType = typeof legalBlockTypes[number];

// Combined field types (V1 + V2)
export const fieldTypesV2 = [
  ...interactiveFieldTypes,
  ...legalBlockTypes
] as const;

export type FieldTypeV2 = typeof fieldTypesV2[number];

// =============================================================================
// V1 FIELD SCHEMA (preserved for backwards compatibility)
// =============================================================================

export const interactiveFieldSchema = z.object({
  id: z.string(),
  label: z.string(),
  type: z.enum(interactiveFieldTypes),
  required: z.boolean().default(false),
  options: z.array(z.string()).optional(),
  placeholder: z.string().optional(),
  helpText: z.string().optional(),
});

export type InteractiveField = z.infer<typeof interactiveFieldSchema>;

// =============================================================================
// V2 BLOCK SCHEMAS (new types for legal documents)
// =============================================================================

/**
 * StaticTextBlock
 *
 * Used for displaying non-interactive legal paragraphs, explanatory text,
 * or informational content that does not require user input.
 *
 * Example use cases:
 * - Legal disclosure paragraphs
 * - Policy explanations
 * - Mandated reporting information
 * - Telehealth service terms
 */
export const staticTextBlockSchema = z.object({
  id: z.string(),
  type: z.literal("static_text"),
  title: z.string().optional(),
  body: z.string(), // Multi-paragraph content, may contain markdown
});

export type StaticTextBlock = z.infer<typeof staticTextBlockSchema>;

/**
 * ConsentBlock
 *
 * Combines legal explanatory text with a required acknowledgment checkbox.
 * Used when the user must explicitly consent to specific terms.
 *
 * Example use cases:
 * - HIPAA privacy acknowledgment
 * - Informed consent sections
 * - Financial responsibility agreements
 * - Confidentiality exception disclosures
 */
export const consentBlockSchema = z.object({
  id: z.string(),
  type: z.literal("consent_block"),
  title: z.string(),
  body: z.string(), // Legal explanation text
  acknowledgeLabel: z.string().optional().default("I have read and understand the above"),
  required: z.boolean().default(true),
});

export type ConsentBlock = z.infer<typeof consentBlockSchema>;

/**
 * InitialBlock
 *
 * Used for fields that require the user to provide their initials.
 * Common in legal documents where specific sections need individual acknowledgment.
 *
 * Example use cases:
 * - Section-by-section consent
 * - Policy acknowledgments
 * - Specific terms agreement
 */
export const initialBlockSchema = z.object({
  id: z.string(),
  type: z.literal("initial"),
  label: z.string(),
  required: z.boolean().default(true),
});

export type InitialBlock = z.infer<typeof initialBlockSchema>;

/**
 * SignatureBlock
 *
 * Used for capturing user signatures, typically at the end of legal documents.
 *
 * Example use cases:
 * - Final form signature
 * - Witness signature
 * - Guardian/parent signature for minors
 */
export const signatureBlockSchema = z.object({
  id: z.string(),
  type: z.literal("signature"),
  label: z.string().optional().default("Signature"),
});

export type SignatureBlock = z.infer<typeof signatureBlockSchema>;

// =============================================================================
// COMBINED FIELD/BLOCK UNION (V2)
// =============================================================================

/**
 * FormFieldV2
 *
 * Union type that encompasses all field types:
 * - All V1 interactive fields (text, checkbox, dropdown, etc.)
 * - All V2 legal blocks (static_text, consent_block, initial, signature)
 */
export const formFieldV2Schema = z.discriminatedUnion("type", [
  // V1 interactive fields - need individual schemas for discriminated union
  z.object({
    id: z.string(),
    type: z.literal("text"),
    label: z.string(),
    required: z.boolean().default(false),
    placeholder: z.string().optional(),
    helpText: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    type: z.literal("textarea"),
    label: z.string(),
    required: z.boolean().default(false),
    placeholder: z.string().optional(),
    helpText: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    type: z.literal("date"),
    label: z.string(),
    required: z.boolean().default(false),
    placeholder: z.string().optional(),
    helpText: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    type: z.literal("email"),
    label: z.string(),
    required: z.boolean().default(false),
    placeholder: z.string().optional(),
    helpText: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    type: z.literal("phone"),
    label: z.string(),
    required: z.boolean().default(false),
    placeholder: z.string().optional(),
    helpText: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    type: z.literal("number"),
    label: z.string(),
    required: z.boolean().default(false),
    placeholder: z.string().optional(),
    helpText: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    type: z.literal("dropdown"),
    label: z.string(),
    required: z.boolean().default(false),
    options: z.array(z.string()).optional(),
    placeholder: z.string().optional(),
    helpText: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    type: z.literal("radio"),
    label: z.string(),
    required: z.boolean().default(false),
    options: z.array(z.string()).optional(),
    helpText: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    type: z.literal("checkbox"),
    label: z.string(),
    required: z.boolean().default(false),
    helpText: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    type: z.literal("multiselect"),
    label: z.string(),
    required: z.boolean().default(false),
    options: z.array(z.string()).optional(),
    helpText: z.string().optional(),
  }),
  // V2 legal blocks
  staticTextBlockSchema,
  consentBlockSchema,
  initialBlockSchema,
  signatureBlockSchema,
]);

export type FormFieldV2 = z.infer<typeof formFieldV2Schema>;

// =============================================================================
// SECTION SCHEMA (V2)
// =============================================================================

/**
 * FormSectionV2
 *
 * Section that can contain both interactive fields and legal blocks.
 * Sections represent major parts of a form (e.g., PART I, PART II).
 */
export const formSectionV2Schema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  fields: z.array(formFieldV2Schema),
});

export type FormSectionV2 = z.infer<typeof formSectionV2Schema>;

// =============================================================================
// FORM SCHEMA DEFINITION (V2)
// =============================================================================

/**
 * FormSchemaDefinitionV2
 *
 * The core form structure containing title, description, and sections.
 * Used for AI-generated forms and form schema validation.
 */
export const formSchemaDefinitionV2 = z.object({
  title: z.string(),
  description: z.string().optional(),
  sections: z.array(formSectionV2Schema),
});

export type FormSchemaDefinitionV2 = z.infer<typeof formSchemaDefinitionV2>;

// =============================================================================
// FORM STATUS AND RENDER STYLE (unchanged from V1)
// =============================================================================

export const formStatusEnum = ["draft", "published"] as const;
export type FormStatus = typeof formStatusEnum[number];

export const renderStyleEnum = ["classic", "typeform"] as const;
export type RenderStyle = typeof renderStyleEnum[number];

export const stylePresetEnum = ["light", "dark", "clinic", "medspa"] as const;
export type StylePreset = typeof stylePresetEnum[number];

// =============================================================================
// FORM THEME (unchanged from V1)
// =============================================================================

export const formThemeSchema = z.object({
  brandName: z.string().optional(),
  logoUrl: z.string().optional(),
  primaryColor: z.string().optional(),
  backgroundColor: z.string().optional(),
  cardColor: z.string().optional(),
  textColor: z.string().optional(),
  stylePreset: z.enum(stylePresetEnum).optional(),
});

export type FormTheme = z.infer<typeof formThemeSchema>;

// =============================================================================
// COMPLETE FORM (V2)
// =============================================================================

/**
 * FormV2
 *
 * Complete form with metadata, supporting both V1 and V2 field types.
 * Includes schema version for migration tracking.
 */
export const formV2Schema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  sections: z.array(formSectionV2Schema),
  status: z.enum(formStatusEnum).default("draft"),
  renderStyle: z.enum(renderStyleEnum).optional(),
  theme: formThemeSchema.optional(),
  schemaVersion: z.literal(2).optional(), // Identifies V2 forms
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type FormV2 = z.infer<typeof formV2Schema>;

// Insert form schema (for creating new forms)
export const insertFormV2Schema = formV2Schema.omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
export type InsertFormV2 = z.infer<typeof insertFormV2Schema>;

// =============================================================================
// TYPE GUARDS (utility functions for runtime type checking)
// =============================================================================

/**
 * Check if a field is a static text block
 */
export function isStaticTextBlock(field: FormFieldV2): field is StaticTextBlock {
  return field.type === "static_text";
}

/**
 * Check if a field is a consent block
 */
export function isConsentBlock(field: FormFieldV2): field is ConsentBlock {
  return field.type === "consent_block";
}

/**
 * Check if a field is an initial block
 */
export function isInitialBlock(field: FormFieldV2): field is InitialBlock {
  return field.type === "initial";
}

/**
 * Check if a field is a signature block
 */
export function isSignatureBlock(field: FormFieldV2): field is SignatureBlock {
  return field.type === "signature";
}

/**
 * Check if a field is a V2 legal block type
 */
export function isLegalBlock(field: FormFieldV2): field is StaticTextBlock | ConsentBlock | InitialBlock | SignatureBlock {
  return legalBlockTypes.includes(field.type as LegalBlockType);
}

/**
 * Check if a field is a V1 interactive field type
 */
export function isInteractiveField(field: FormFieldV2): field is InteractiveField {
  return interactiveFieldTypes.includes(field.type as InteractiveFieldType);
}

/**
 * Check if a field requires user input (not just display)
 * Static text blocks don't require input; everything else does
 */
export function requiresUserInput(field: FormFieldV2): boolean {
  return field.type !== "static_text";
}

// =============================================================================
// SUBMISSION SCHEMA (unchanged from V1)
// =============================================================================

export const submissionSchema = z.object({
  id: z.string(),
  formId: z.string(),
  data: z.record(z.string(), z.any()),
  submittedAt: z.string(),
});

export type Submission = z.infer<typeof submissionSchema>;

export const insertSubmissionSchema = submissionSchema.omit({
  id: true,
  submittedAt: true
});
export type InsertSubmission = z.infer<typeof insertSubmissionSchema>;

// =============================================================================
// API REQUEST/RESPONSE TYPES
// =============================================================================

export const generateFormRequestSchema = z.object({
  description: z.string().min(10, "Please provide a more detailed description"),
});

export type GenerateFormRequest = z.infer<typeof generateFormRequestSchema>;

// For natural language form generation (V2)
export const aiFormResponseV2Schema = formSchemaDefinitionV2;
export type AIFormResponseV2 = z.infer<typeof aiFormResponseV2Schema>;

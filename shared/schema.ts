import { z } from "zod";

// Field types supported in forms
export const fieldTypes = [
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

export type FieldType = typeof fieldTypes[number];

// Form field schema
export const formFieldSchema = z.object({
  id: z.string(),
  label: z.string(),
  type: z.enum(fieldTypes),
  required: z.boolean().default(false),
  options: z.array(z.string()).optional(),
  placeholder: z.string().optional(),
  helpText: z.string().optional(),
});

export type FormField = z.infer<typeof formFieldSchema>;

// Form section schema
export const formSectionSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  fields: z.array(formFieldSchema),
});

export type FormSection = z.infer<typeof formSectionSchema>;

// Form schema (the main unified JSON schema)
export const formSchemaDefinition = z.object({
  title: z.string(),
  description: z.string().optional(),
  sections: z.array(formSectionSchema),
});

export type FormSchemaDefinition = z.infer<typeof formSchemaDefinition>;

// Form status
export const formStatusEnum = ["draft", "published"] as const;
export type FormStatus = typeof formStatusEnum[number];

// Render style options
export const renderStyleEnum = ["classic", "typeform"] as const;
export type RenderStyle = typeof renderStyleEnum[number];

// Style preset options
export const stylePresetEnum = ["light", "dark", "clinic", "medspa"] as const;
export type StylePreset = typeof stylePresetEnum[number];

// Form theme schema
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

// Complete form with metadata
export const formSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  sections: z.array(formSectionSchema),
  status: z.enum(formStatusEnum).default("draft"),
  renderStyle: z.enum(renderStyleEnum).optional(),
  theme: formThemeSchema.optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Form = z.infer<typeof formSchema>;

// Insert form schema (for creating new forms)
export const insertFormSchema = formSchema.omit({ id: true, createdAt: true, updatedAt: true });
export type InsertForm = z.infer<typeof insertFormSchema>;

// Form submission
export const submissionSchema = z.object({
  id: z.string(),
  formId: z.string(),
  data: z.record(z.string(), z.any()),
  submittedAt: z.string(),
});

export type Submission = z.infer<typeof submissionSchema>;

// Insert submission schema
export const insertSubmissionSchema = submissionSchema.omit({ id: true, submittedAt: true });
export type InsertSubmission = z.infer<typeof insertSubmissionSchema>;

// API request/response types
export const generateFormRequestSchema = z.object({
  description: z.string().min(10, "Please provide a more detailed description"),
});

export type GenerateFormRequest = z.infer<typeof generateFormRequestSchema>;

// For natural language form generation
export const aiFormResponseSchema = formSchemaDefinition;
export type AIFormResponse = z.infer<typeof aiFormResponseSchema>;

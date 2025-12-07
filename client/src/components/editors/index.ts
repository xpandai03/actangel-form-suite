/**
 * V2 Block Editors Index
 *
 * Exports all V2 block editor components for the Form Builder.
 */

// Individual block editors
export { StaticTextEditor } from "./static-text-editor";
export { ConsentBlockEditor } from "./consent-block-editor";
export { InitialBlockEditor } from "./initial-block-editor";
export { SignatureBlockEditor } from "./signature-block-editor";

// Combined V2 field editor
export {
  FieldEditorV2,
  getEditorFieldLabel,
  getEditorFieldTypeLabel,
} from "./field-editor-v2";

// V2 Section editor (supports V2 block creation)
export { SectionEditorV2 } from "./section-editor-v2";

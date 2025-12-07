/**
 * V2 Block Renderers Index
 *
 * Exports all V2 block renderer components for legal document support.
 */

// Individual block renderers
export { StaticTextBlockRenderer } from "./static-text-block-renderer";
export { ConsentBlockRenderer } from "./consent-block-renderer";
export { InitialBlockRenderer } from "./initial-block-renderer";
export { SignatureBlockRenderer } from "./signature-block-renderer";

// Combined V2 field renderer
export {
  FieldRendererV2,
  fieldRequiresInput,
  getFieldLabel,
  isFieldRequired,
} from "./field-renderer-v2";

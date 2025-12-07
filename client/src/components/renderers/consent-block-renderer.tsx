/**
 * ConsentBlockRenderer
 *
 * Renders legal text that requires explicit user acknowledgment.
 * Combines a scrollable text body with a required checkbox.
 *
 * Features:
 * - Scrollable container for long legal text (auto-detects long content)
 * - Required checkbox for acknowledgment below the text
 * - Visual indication of required state
 * - Error display for validation
 */

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { ConsentBlock } from "@shared/schema_v2";

interface ConsentBlockRendererProps {
  field: ConsentBlock;
  value: boolean;
  onChange: (value: boolean) => void;
  error?: string;
  /** Enable scrollable mode for long text (used in Typeform) */
  scrollable?: boolean;
}

// Threshold for auto-enabling scrollable mode (character count)
const LONG_TEXT_THRESHOLD = 1500;

export function ConsentBlockRenderer({
  field,
  value,
  onChange,
  error,
  scrollable
}: ConsentBlockRendererProps) {
  // Auto-detect if text is long enough to need scrolling
  const isLongText = field.body.length > LONG_TEXT_THRESHOLD;
  const useScrollable = scrollable ?? isLongText;

  if (useScrollable) {
    return (
      <div
        className={`consent-block-scrollable ${error ? 'border-destructive' : ''}`}
        data-testid={`consent-block-${field.id}`}
      >
        {/* Title */}
        <h3 className="text-lg font-semibold mb-3" data-testid={`consent-title-${field.id}`}>
          {field.title}
          {field.required && <span className="text-destructive ml-1">*</span>}
        </h3>

        {/* Scrollable legal text body */}
        <div className="consent-body-scroll" data-testid={`consent-body-${field.id}`}>
          <div className="legal-text">
            {field.body}
          </div>
        </div>

        {/* Acknowledgment checkbox */}
        <div className="consent-checkbox">
          <Checkbox
            id={field.id}
            checked={value || false}
            onCheckedChange={(checked) => onChange(checked === true)}
            className="mt-0.5"
            data-testid={`consent-checkbox-${field.id}`}
          />
          <Label
            htmlFor={field.id}
            className="cursor-pointer text-sm"
          >
            {field.acknowledgeLabel || "I have read and understand the above"}
          </Label>
        </div>

        {/* Error message */}
        {error && (
          <p
            className="text-xs text-destructive mt-2"
            data-testid={`consent-error-${field.id}`}
          >
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      className={`consent-block ${error ? 'border-destructive' : ''}`}
      data-testid={`consent-block-${field.id}`}
    >
      {/* Title */}
      <h3 className="text-lg font-semibold mb-3" data-testid={`consent-title-${field.id}`}>
        {field.title}
        {field.required && <span className="text-destructive ml-1">*</span>}
      </h3>

      {/* Legal text body */}
      <div className="legal-text" data-testid={`consent-body-${field.id}`}>
        {field.body}
      </div>

      {/* Acknowledgment checkbox */}
      <div className="consent-checkbox">
        <Checkbox
          id={field.id}
          checked={value || false}
          onCheckedChange={(checked) => onChange(checked === true)}
          className="mt-0.5"
          data-testid={`consent-checkbox-${field.id}`}
        />
        <Label
          htmlFor={field.id}
          className="cursor-pointer text-sm"
        >
          {field.acknowledgeLabel || "I have read and understand the above"}
        </Label>
      </div>

      {/* Error message */}
      {error && (
        <p
          className="text-xs text-destructive mt-2"
          data-testid={`consent-error-${field.id}`}
        >
          {error}
        </p>
      )}
    </div>
  );
}

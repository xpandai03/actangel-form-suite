/**
 * InitialBlockRenderer
 *
 * Renders a field for capturing user initials.
 * Used in legal documents where specific sections require
 * individual acknowledgment via initials.
 *
 * Features:
 * - Short text input optimized for initials (2-4 characters)
 * - Clear labeling of what user is initialing
 * - Required state indication
 * - Input validation display
 */

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { InitialBlock } from "@shared/schema_v2";

interface InitialBlockRendererProps {
  field: InitialBlock;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function InitialBlockRenderer({
  field,
  value,
  onChange,
  error
}: InitialBlockRendererProps) {
  return (
    <div
      className="space-y-3"
      data-testid={`initial-block-${field.id}`}
    >
      {/* Label with context */}
      <Label
        htmlFor={field.id}
        className="text-sm font-medium block"
      >
        {field.label}
        {field.required && <span className="text-destructive ml-1">*</span>}
      </Label>

      {/* Initials input container */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Initials:</span>
          <Input
            id={field.id}
            type="text"
            value={value || ""}
            onChange={(e) => {
              // Convert to uppercase and limit length
              const initials = e.target.value.toUpperCase().slice(0, 4);
              onChange(initials);
            }}
            placeholder="___"
            className={`w-20 text-center font-medium tracking-wider ${error ? 'border-destructive' : ''}`}
            maxLength={4}
            data-testid={`initial-input-${field.id}`}
          />
        </div>
        <span className="text-xs text-muted-foreground">
          (Enter your initials to acknowledge)
        </span>
      </div>

      {/* Error message */}
      {error && (
        <p
          className="text-xs text-destructive"
          data-testid={`initial-error-${field.id}`}
        >
          {error}
        </p>
      )}
    </div>
  );
}

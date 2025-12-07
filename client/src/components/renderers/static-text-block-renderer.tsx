/**
 * StaticTextBlockRenderer
 *
 * Renders non-interactive legal paragraphs and informational text.
 * Displays the title (if present) and body text with proper formatting.
 * Supports markdown-like content with paragraph breaks.
 *
 * Title Styling:
 * - Titles starting with "PART" get larger, uppercase styling
 * - Regular titles get standard heading styling
 *
 * This component is display-only and does not collect user input.
 */

import type { StaticTextBlock } from "@shared/schema_v2";

interface StaticTextBlockRendererProps {
  field: StaticTextBlock;
}

/**
 * Detect if a title should use PART-style formatting
 * Matches titles like "PART I:", "PART 1:", "PART ONE:", etc.
 */
function isPartTitle(title: string): boolean {
  return /^PART\s+[IVXLCDM\d]+:?/i.test(title.trim());
}

export function StaticTextBlockRenderer({ field }: StaticTextBlockRendererProps) {
  const titleIsPartStyle = field.title ? isPartTitle(field.title) : false;

  return (
    <div
      className="static-block"
      data-testid={`static-text-${field.id}`}
    >
      {field.title && (
        <h3
          className={`static-block-title ${titleIsPartStyle ? 'part-style' : ''}`}
          data-testid={`static-text-title-${field.id}`}
        >
          {field.title}
        </h3>
      )}
      <div className="legal-text" data-testid={`static-text-body-${field.id}`}>
        {field.body}
      </div>
    </div>
  );
}

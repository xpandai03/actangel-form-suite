/**
 * SignatureBlockRenderer
 *
 * Renders a signature capture field for legal documents.
 * Currently uses a typed signature approach where users
 * type their full legal name as their signature.
 *
 * Features:
 * - Text input styled as signature line
 * - Clear signature labeling
 * - Date field for signature timestamp
 * - Visual signature-like styling
 *
 * Future enhancement: Canvas-based signature drawing
 */

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { SignatureBlock } from "@shared/schema_v2";

interface SignatureBlockRendererProps {
  field: SignatureBlock;
  value: { signature: string; date: string } | string;
  onChange: (value: { signature: string; date: string }) => void;
  error?: string;
}

export function SignatureBlockRenderer({
  field,
  value,
  onChange,
  error
}: SignatureBlockRendererProps) {
  // Handle both legacy string format and new object format
  const signatureValue = typeof value === 'object' ? value : { signature: value || '', date: '' };

  // Get today's date in YYYY-MM-DD format for default
  const today = new Date().toISOString().split('T')[0];

  const handleSignatureChange = (signature: string) => {
    onChange({
      ...signatureValue,
      signature,
      // Auto-set date when signature is first entered
      date: signatureValue.date || today
    });
  };

  const handleDateChange = (date: string) => {
    onChange({
      ...signatureValue,
      date
    });
  };

  return (
    <div
      className="space-y-4 p-4 border rounded-lg bg-muted/10"
      data-testid={`signature-block-${field.id}`}
    >
      {/* Signature field */}
      <div className="space-y-2">
        <Label
          htmlFor={`${field.id}-signature`}
          className="text-sm font-medium"
        >
          {field.label || "Signature"}
          <span className="text-destructive ml-1">*</span>
        </Label>

        <div className="relative">
          <Input
            id={`${field.id}-signature`}
            type="text"
            value={signatureValue.signature}
            onChange={(e) => handleSignatureChange(e.target.value)}
            placeholder="Type your full legal name"
            className={`
              h-14 text-lg font-signature italic tracking-wide
              border-0 border-b-2 rounded-none bg-transparent
              focus:ring-0 focus:border-primary
              ${error ? 'border-destructive' : 'border-muted-foreground/30'}
            `}
            data-testid={`signature-input-${field.id}`}
          />
          <span className="absolute -bottom-5 left-0 text-xs text-muted-foreground">
            {field.label || "Signature"}
          </span>
        </div>
      </div>

      {/* Date field */}
      <div className="space-y-2 pt-4">
        <Label
          htmlFor={`${field.id}-date`}
          className="text-sm font-medium"
        >
          Date
          <span className="text-destructive ml-1">*</span>
        </Label>

        <Input
          id={`${field.id}-date`}
          type="date"
          value={signatureValue.date}
          onChange={(e) => handleDateChange(e.target.value)}
          className={`w-48 ${error ? 'border-destructive' : ''}`}
          data-testid={`signature-date-${field.id}`}
        />
      </div>

      {/* Legal notice */}
      <p className="text-xs text-muted-foreground pt-2">
        By typing your name above, you are signing this document electronically.
        You agree that your electronic signature is the legal equivalent of your manual signature.
      </p>

      {/* Error message */}
      {error && (
        <p
          className="text-xs text-destructive"
          data-testid={`signature-error-${field.id}`}
        >
          {error}
        </p>
      )}
    </div>
  );
}

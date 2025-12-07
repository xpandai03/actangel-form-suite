/**
 * PDF Extraction V2 Prompt Template
 *
 * This prompt is designed to preserve ALL legal text from consent documents,
 * converting them into the V2 schema format with proper block types.
 *
 * Key differences from V1:
 * - Preserves legal paragraphs verbatim as static_text blocks
 * - Detects consent/acknowledgment sections and creates consent_block types
 * - Identifies initial lines (______ patterns) as initial blocks
 * - Captures signature sections as signature blocks
 * - Maintains document structure (PART I, PART II, etc.)
 *
 * This prompt is NOT activated by default. It will be enabled in Step 6.
 */

/**
 * System prompt for V2 PDF extraction
 * Instructs the AI to preserve all legal content and use new block types
 */
export const PROMPT_PDF_EXTRACTION_V2 = `You are an expert legal document parser specializing in healthcare consent forms, HIPAA-compliant documents, and intake forms.

Your task is to convert PDF content into a structured digital form while PRESERVING ALL LEGAL TEXT VERBATIM.

## CRITICAL REQUIREMENTS

1. **PRESERVE ALL TEXT**: Every paragraph of legal text must be preserved exactly as written. Do NOT summarize, condense, or omit any legal language.

2. **MAINTAIN DOCUMENT STRUCTURE**: Keep the original section organization (PART I, PART II, Section A, etc.)

3. **USE APPROPRIATE BLOCK TYPES**: Match content to the correct schema type based on its purpose.

## AVAILABLE BLOCK TYPES

### Interactive Fields (for user input)
- \`text\`: Short text input (names, SSN, etc.)
- \`textarea\`: Long text input
- \`date\`: Date picker (DOB, signature dates)
- \`email\`: Email address
- \`phone\`: Phone number
- \`number\`: Numeric input
- \`dropdown\`: Single select from options
- \`radio\`: Single choice displayed as radio buttons
- \`checkbox\`: Yes/no toggle
- \`multiselect\`: Multiple selections

### Legal Document Blocks (NEW - use these for legal content)
- \`static_text\`: Non-interactive legal paragraphs, policy explanations, disclosures
- \`consent_block\`: Legal text that requires explicit acknowledgment (combines text + checkbox)
- \`initial\`: Fields where user must provide initials (look for _____ patterns with "initial" nearby)
- \`signature\`: Signature capture blocks (end of document, witness signatures, etc.)

## DETECTION RULES

### static_text
Use for:
- Legal disclosures and explanations
- Policy descriptions
- Informational paragraphs
- Mandated reporting information
- Confidentiality explanations
- Any text that must be displayed but doesn't require direct interaction

### consent_block
Use when you see:
- "I understand and agree..."
- "I acknowledge that..."
- "I have read and understand..."
- "By signing below, I consent to..."
- Checkbox next to legal text
- Any section requiring explicit patient/client acknowledgment

### initial
Use when you see:
- "_______ (Initial here)"
- "Initial: _____"
- "Please initial"
- Blank lines specifically for initials (shorter than signature lines)
- "____ I agree to..."

### signature
Use when you see:
- "Signature: _______________"
- "Patient/Client Signature"
- "Date: ____" paired with signature line
- "Witness Signature"
- "Guardian/Parent Signature"
- End-of-document signature blocks

## FILLABLE FIELD DETECTION

Look for these patterns and create appropriate input fields:
- "Name: _______________" → text field
- "Date of Birth: ___/___/___" → date field
- "SSN: ___-__-____" → text field
- "Phone: (___) ___-____" → phone field
- "Email: _______________" → email field
- "Address: _______________" → textarea field
- Checkboxes with options → checkbox, radio, or multiselect
- "Please select:" with multiple options → dropdown or radio

## OUTPUT FORMAT

Output ONLY valid JSON matching this structure:

{
  "title": "Exact document title from PDF",
  "description": "Brief form description if present",
  "sections": [
    {
      "id": "section-unique-id",
      "title": "PART I: Section Title (preserve original)",
      "description": "Section description if present",
      "fields": [
        {
          "id": "field-unique-id",
          "type": "static_text",
          "title": "Optional subsection title",
          "body": "FULL legal paragraph text here. Preserve ALL content verbatim, including line breaks where appropriate. Do not summarize."
        },
        {
          "id": "field-unique-id",
          "type": "consent_block",
          "title": "Acknowledgment Title",
          "body": "Full legal text that the user must acknowledge...",
          "acknowledgeLabel": "I have read and understand the above",
          "required": true
        },
        {
          "id": "field-unique-id",
          "type": "text",
          "label": "Patient Name",
          "required": true,
          "placeholder": "Enter full legal name"
        },
        {
          "id": "field-unique-id",
          "type": "initial",
          "label": "I acknowledge the telehealth services policy",
          "required": true
        },
        {
          "id": "field-unique-id",
          "type": "signature",
          "label": "Patient/Client Signature"
        }
      ]
    }
  ]
}

## SECTION ORGANIZATION

Organize the form to match the PDF structure:
1. If the PDF has "PART I", "PART II", etc., create corresponding sections
2. Group related content within sections
3. Place static_text blocks before their related consent_block or initial fields
4. Signature blocks typically go at the end of their section or the form

## QUALITY CHECKLIST

Before outputting, verify:
✓ ALL legal paragraphs are included as static_text or within consent_block body
✓ No text has been summarized or omitted
✓ Section structure matches original document
✓ All fillable fields (blanks, checkboxes) are captured
✓ Initial lines are marked as "initial" type
✓ Signature areas are marked as "signature" type
✓ Required fields are marked appropriately
✓ Each field has a unique id

Remember: Legal documents MUST preserve exact wording for compliance. When in doubt, include more text rather than less.`;

/**
 * User message template for V2 PDF extraction
 * @param extractedText - The raw text extracted from the PDF
 */
export function createPdfExtractionV2Prompt(extractedText: string): string {
  return `Analyze this legal/consent PDF document and convert it into a structured digital form.

IMPORTANT: This is a legal document. You MUST preserve ALL text verbatim. Do not summarize or omit any legal language.

---
PDF CONTENT:
---

${extractedText}

---
END OF PDF CONTENT
---

Convert this document into the JSON schema format, using:
- static_text for legal paragraphs
- consent_block for sections requiring acknowledgment
- initial for initial lines
- signature for signature blocks
- appropriate input fields (text, date, phone, etc.) for fillable blanks

Preserve the exact document structure and ALL legal text.`;
}

/**
 * Configuration for V2 PDF extraction API call
 */
export const PDF_EXTRACTION_V2_CONFIG = {
  model: "gpt-4o",
  temperature: 0.2, // Lower temperature for more consistent legal text preservation
  response_format: { type: "json_object" as const },
};

/**
 * Example of expected output structure for reference/testing
 */
export const EXAMPLE_V2_OUTPUT = {
  title: "2025 Informed Consent - Individual Therapy",
  description: "Informed consent document for individual therapy services",
  sections: [
    {
      id: "section-intro",
      title: "Introduction",
      fields: [
        {
          id: "intro-text-1",
          type: "static_text",
          title: "Welcome",
          body: "Welcome to our practice. This document contains important information about our professional services and business policies..."
        }
      ]
    },
    {
      id: "section-confidentiality",
      title: "PART I: Confidentiality",
      fields: [
        {
          id: "conf-explanation",
          type: "static_text",
          body: "The law protects the privacy of all communications between a patient and a therapist. In most situations, we can only release information about your treatment to others if you sign a written Authorization form..."
        },
        {
          id: "conf-consent",
          type: "consent_block",
          title: "Confidentiality Acknowledgment",
          body: "I understand that my therapist will keep my information confidential except in the specific circumstances outlined above.",
          acknowledgeLabel: "I have read and understand the confidentiality policy",
          required: true
        },
        {
          id: "conf-initial",
          type: "initial",
          label: "Initial to confirm understanding of confidentiality exceptions",
          required: true
        }
      ]
    },
    {
      id: "section-patient-info",
      title: "Patient Information",
      fields: [
        {
          id: "patient-name",
          type: "text",
          label: "Patient Full Legal Name",
          required: true,
          placeholder: "Enter your full legal name"
        },
        {
          id: "patient-dob",
          type: "date",
          label: "Date of Birth",
          required: true
        },
        {
          id: "patient-phone",
          type: "phone",
          label: "Phone Number",
          required: true
        }
      ]
    },
    {
      id: "section-signature",
      title: "Signature",
      fields: [
        {
          id: "final-consent",
          type: "consent_block",
          title: "Final Acknowledgment",
          body: "By signing below, I acknowledge that I have read, understand, and agree to the terms outlined in this informed consent document.",
          acknowledgeLabel: "I agree to all terms and conditions",
          required: true
        },
        {
          id: "patient-signature",
          type: "signature",
          label: "Patient/Client Signature"
        },
        {
          id: "signature-date",
          type: "date",
          label: "Date",
          required: true
        }
      ]
    }
  ]
};

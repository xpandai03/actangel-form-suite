import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertFormSchema,
  insertSubmissionSchema,
  generateFormRequestSchema,
  formSchemaDefinition,
  type FormSchemaDefinition,
  type FormSection,
  type FormField
} from "@shared/schema";
import {
  formSchemaDefinitionV2,
  type FormSchemaDefinitionV2
} from "@shared/schema_v2";
import {
  PROMPT_PDF_EXTRACTION_V2,
  createPdfExtractionV2Prompt,
  PDF_EXTRACTION_V2_CONFIG
} from "./prompts/pdf_extraction_v2";
import OpenAI from "openai";
import multer from "multer";
import { randomUUID } from "crypto";
import { PDFParse } from "pdf-parse";

// =============================================================================
// FEATURE FLAGS
// =============================================================================

/**
 * V2 PDF Extraction Feature Flag
 *
 * When enabled, PDF extraction uses the V2 prompt that:
 * - Preserves ALL legal text verbatim
 * - Uses static_text, consent_block, initial, and signature block types
 * - Maintains document structure (PART I, PART II, etc.)
 *
 * Set to true to enable V2 extraction pipeline.
 */
const ENABLE_V2_PDF_EXTRACTION = true;

const upload = multer({ storage: multer.memoryStorage() });

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

const activeSessions = new Set<string>();

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const sessionToken = req.headers["x-session-token"] as string;
  if (!sessionToken || !activeSessions.has(sessionToken)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

const FORM_GENERATION_SYSTEM_PROMPT = `You are an expert form designer specializing in intake forms, particularly for healthcare and HIPAA-compliant applications. 
When given a description, generate a well-structured form schema in JSON format.

The form should have:
- A clear, professional title
- An optional description
- Logically organized sections with descriptive titles
- Appropriate field types based on the data being collected

Available field types:
- text: Short text input
- textarea: Long text input
- date: Date picker
- email: Email address
- phone: Phone number
- number: Numeric input
- dropdown: Single select from options
- radio: Single choice from options (displayed as radio buttons)
- checkbox: Yes/no toggle
- multiselect: Multiple selections from options

For dropdown, radio, and multiselect fields, include an "options" array with the choices.

Output ONLY valid JSON matching this exact structure:
{
  "title": "Form Title",
  "description": "Optional form description",
  "sections": [
    {
      "id": "unique-section-id",
      "title": "Section Title",
      "description": "Optional section description",
      "fields": [
        {
          "id": "unique-field-id",
          "label": "Field Label",
          "type": "text|textarea|date|email|phone|number|dropdown|radio|checkbox|multiselect",
          "required": true|false,
          "options": ["Option 1", "Option 2"],
          "placeholder": "Optional placeholder text",
          "helpText": "Optional help text"
        }
      ]
    }
  ]
}`;

async function generateFormFromDescription(description: string): Promise<FormSchemaDefinition> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: FORM_GENERATION_SYSTEM_PROMPT },
      { role: "user", content: `Create a form based on this description: ${description}` }
    ],
    response_format: { type: "json_object" },
    temperature: 0.7,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("No response from AI");
  }

  const parsed = JSON.parse(content);
  return formSchemaDefinition.parse(parsed);
}

async function extractFormFromPDF(pdfBuffer: Buffer): Promise<FormSchemaDefinition> {
  let extractedText: string;
  
  try {
    const parser = new PDFParse({ data: pdfBuffer });
    const textResult = await parser.getText();
    extractedText = textResult.text;
    
    if (!extractedText || extractedText.trim().length === 0) {
      throw new Error("No text could be extracted from the PDF. The file may be image-based or empty.");
    }
    
    console.log(`PDF parsed successfully. Extracted ${extractedText.length} characters.`);
  } catch (pdfError: any) {
    console.error("PDF parsing error:", pdfError);
    if (pdfError.message?.includes("No text could be extracted")) {
      throw pdfError;
    }
    throw new Error(`Failed to parse PDF file: ${pdfError.message || "Unknown error"}`);
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: FORM_GENERATION_SYSTEM_PROMPT },
        { 
          role: "user", 
          content: `Analyze this PDF form content and recreate it as a structured digital form. Extract all fields, sections, and options visible in the form:

${extractedText}

Create a complete form schema that captures all the fields and structure from this PDF.` 
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No response from AI");
    }

    const parsed = JSON.parse(content);
    return formSchemaDefinition.parse(parsed);
  } catch (aiError: any) {
    console.error("OpenAI API error:", aiError);
    throw new Error(`AI processing failed: ${aiError.message || "Unknown error"}`);
  }
}

/**
 * V2 PDF Extraction Function
 *
 * Uses the V2 prompt to preserve ALL legal text and extract:
 * - static_text blocks for legal paragraphs
 * - consent_block for acknowledgment sections
 * - initial blocks for initial lines
 * - signature blocks for signature areas
 * - Standard input fields (text, date, phone, etc.)
 */
async function extractFormFromPDFV2(pdfBuffer: Buffer): Promise<FormSchemaDefinitionV2> {
  let extractedText: string;

  try {
    const parser = new PDFParse({ data: pdfBuffer });
    const textResult = await parser.getText();
    extractedText = textResult.text;

    if (!extractedText || extractedText.trim().length === 0) {
      throw new Error("No text could be extracted from the PDF. The file may be image-based or empty.");
    }

    console.log(`[V2] PDF parsed successfully. Extracted ${extractedText.length} characters.`);
  } catch (pdfError: any) {
    console.error("[V2] PDF parsing error:", pdfError);
    if (pdfError.message?.includes("No text could be extracted")) {
      throw pdfError;
    }
    throw new Error(`Failed to parse PDF file: ${pdfError.message || "Unknown error"}`);
  }

  try {
    console.log("[V2] Sending to OpenAI with V2 legal-preserving prompt...");

    const response = await openai.chat.completions.create({
      model: PDF_EXTRACTION_V2_CONFIG.model,
      messages: [
        { role: "system", content: PROMPT_PDF_EXTRACTION_V2 },
        { role: "user", content: createPdfExtractionV2Prompt(extractedText) }
      ],
      response_format: PDF_EXTRACTION_V2_CONFIG.response_format,
      temperature: PDF_EXTRACTION_V2_CONFIG.temperature,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No response from AI");
    }

    console.log("[V2] OpenAI response received, parsing...");

    const parsed = JSON.parse(content);

    // Validate with V2 schema
    const validated = formSchemaDefinitionV2.parse(parsed);

    // Log summary of extracted content
    let staticTextCount = 0;
    let consentBlockCount = 0;
    let initialCount = 0;
    let signatureCount = 0;
    let inputFieldCount = 0;

    for (const section of validated.sections) {
      for (const field of section.fields) {
        switch (field.type) {
          case "static_text":
            staticTextCount++;
            break;
          case "consent_block":
            consentBlockCount++;
            break;
          case "initial":
            initialCount++;
            break;
          case "signature":
            signatureCount++;
            break;
          default:
            inputFieldCount++;
        }
      }
    }

    console.log(`[V2] Extraction complete: ${validated.sections.length} sections, ` +
      `${staticTextCount} static_text, ${consentBlockCount} consent_block, ` +
      `${initialCount} initial, ${signatureCount} signature, ${inputFieldCount} input fields`);

    return validated;
  } catch (aiError: any) {
    console.error("[V2] OpenAI API error:", aiError);
    throw new Error(`AI processing failed: ${aiError.message || "Unknown error"}`);
  }
}

function generateCSV(submissions: any[], form: any): string {
  if (submissions.length === 0) {
    return "No submissions";
  }

  const allFields: { id: string; label: string }[] = [];
  for (const section of form.sections) {
    for (const field of section.fields) {
      allFields.push({ id: field.id, label: field.label });
    }
  }

  const headers = ["Submission ID", "Submitted At", ...allFields.map(f => f.label)];
  
  const rows = submissions.map(sub => {
    const values = [
      sub.id,
      new Date(sub.submittedAt).toLocaleString(),
      ...allFields.map(f => {
        const value = sub.data[f.id];
        if (Array.isArray(value)) {
          return `"${value.join(", ")}"`;
        }
        if (typeof value === "string" && (value.includes(",") || value.includes("\n") || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value ?? "";
      })
    ];
    return values.join(",");
  });

  return [headers.join(","), ...rows].join("\n");
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { password } = req.body;
      if (password === ADMIN_PASSWORD) {
        const sessionToken = randomUUID();
        activeSessions.add(sessionToken);
        res.json({ success: true, token: sessionToken });
      } else {
        res.status(401).json({ error: "Invalid password" });
      }
    } catch (error) {
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.post("/api/auth/logout", async (req: Request, res: Response) => {
    try {
      const sessionToken = req.headers["x-session-token"] as string;
      if (sessionToken) {
        activeSessions.delete(sessionToken);
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Logout failed" });
    }
  });

  app.get("/api/auth/check", requireAuth, async (req: Request, res: Response) => {
    res.json({ authenticated: true });
  });

  app.get("/api/forms", requireAuth, async (req: Request, res: Response) => {
    try {
      const forms = await storage.getAllForms();
      res.json(forms);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch forms" });
    }
  });

  app.get("/api/forms/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const form = await storage.getForm(req.params.id);
      if (!form) {
        return res.status(404).json({ error: "Form not found" });
      }
      res.json(form);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch form" });
    }
  });

  app.post("/api/forms", requireAuth, async (req: Request, res: Response) => {
    try {
      const parsed = insertFormSchema.parse(req.body);
      const form = await storage.createForm(parsed);
      res.status(201).json(form);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to create form" });
    }
  });

  app.post("/api/forms/generate", requireAuth, async (req: Request, res: Response) => {
    try {
      const { description } = generateFormRequestSchema.parse(req.body);
      const formSchema = await generateFormFromDescription(description);
      
      const form = await storage.createForm({
        title: formSchema.title,
        description: formSchema.description,
        sections: formSchema.sections,
        status: "draft",
      });
      
      res.status(201).json(form);
    } catch (error: any) {
      console.error("Form generation error:", error);
      res.status(400).json({ error: error.message || "Failed to generate form" });
    }
  });

  app.post("/api/forms/extract-from-pdf", requireAuth, upload.single("pdf"), async (req: Request, res: Response) => {
    try {
      const useV2 = ENABLE_V2_PDF_EXTRACTION;
      console.log(`PDF extraction request received (V${useV2 ? "2" : "1"} pipeline)`);

      if (!req.file) {
        console.log("No file in request");
        return res.status(400).json({ error: "No PDF file uploaded. Please select a PDF file." });
      }

      console.log(`File received: ${req.file.originalname}, size: ${req.file.size}, mimetype: ${req.file.mimetype}`);

      if (!req.file.mimetype.includes("pdf") && !req.file.originalname.toLowerCase().endsWith(".pdf")) {
        return res.status(400).json({ error: "Invalid file type. Please upload a PDF file." });
      }

      let formSchema: FormSchemaDefinition | FormSchemaDefinitionV2;

      if (useV2) {
        // V2 extraction: preserves all legal text with new block types
        formSchema = await extractFormFromPDFV2(req.file.buffer);
      } else {
        // V1 extraction: standard field extraction
        formSchema = await extractFormFromPDF(req.file.buffer);
      }

      const form = await storage.createForm({
        title: formSchema.title,
        description: formSchema.description,
        sections: formSchema.sections as any, // V2 sections are compatible with storage
        status: "draft",
      });

      console.log(`Form created successfully: ${form.id} (V${useV2 ? "2" : "1"})`);
      res.status(201).json(form);
    } catch (error: any) {
      console.error("PDF extraction error:", error);
      res.status(400).json({ error: error.message || "Failed to extract form from PDF" });
    }
  });

  app.put("/api/forms/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const updates = insertFormSchema.partial().parse(req.body);
      const form = await storage.updateForm(req.params.id, updates);
      if (!form) {
        return res.status(404).json({ error: "Form not found" });
      }
      res.json(form);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to update form" });
    }
  });

  app.post("/api/forms/:id/publish", requireAuth, async (req: Request, res: Response) => {
    try {
      const form = await storage.updateForm(req.params.id, { status: "published" });
      if (!form) {
        return res.status(404).json({ error: "Form not found" });
      }
      res.json(form);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to publish form" });
    }
  });

  app.delete("/api/forms/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const deleted = await storage.deleteForm(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Form not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete form" });
    }
  });

  app.get("/api/forms/:id/public", async (req: Request, res: Response) => {
    try {
      const form = await storage.getForm(req.params.id);
      if (!form) {
        return res.status(404).json({ error: "Form not found" });
      }
      if (form.status !== "published") {
        return res.status(403).json({ error: "Form is not published" });
      }
      res.json(form);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch form" });
    }
  });

  app.post("/api/forms/:id/submit", async (req: Request, res: Response) => {
    try {
      const form = await storage.getForm(req.params.id);
      if (!form) {
        return res.status(404).json({ error: "Form not found" });
      }
      if (form.status !== "published") {
        return res.status(403).json({ error: "Form is not accepting submissions" });
      }

      const submissionData = insertSubmissionSchema.parse({
        formId: req.params.id,
        data: req.body.data || req.body,
      });
      
      const submission = await storage.createSubmission(submissionData);
      res.status(201).json(submission);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to submit form" });
    }
  });

  app.get("/api/forms/:id/submissions", requireAuth, async (req: Request, res: Response) => {
    try {
      const form = await storage.getForm(req.params.id);
      if (!form) {
        return res.status(404).json({ error: "Form not found" });
      }
      const submissions = await storage.getSubmissions(req.params.id);
      res.json(submissions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch submissions" });
    }
  });

  app.get("/api/forms/:id/export", requireAuth, async (req: Request, res: Response) => {
    try {
      const form = await storage.getForm(req.params.id);
      if (!form) {
        return res.status(404).json({ error: "Form not found" });
      }
      const submissions = await storage.getSubmissions(req.params.id);
      const csv = generateCSV(submissions, form);
      
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename="${form.title.replace(/[^a-z0-9]/gi, '_')}_submissions.csv"`);
      res.send(csv);
    } catch (error) {
      res.status(500).json({ error: "Failed to export submissions" });
    }
  });

  return httpServer;
}

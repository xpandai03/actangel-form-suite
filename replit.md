# Xpand Form Suite - AI-Powered HIPAA Form Generator

## Overview

Xpand Form Suite is an MVP form builder that enables admins to create professional intake forms from either PDF uploads or natural language descriptions. The application generates clean, shareable web forms that collect and store responses. Built as a rapid MVP, it prioritizes speed of development and visible end-to-end functionality over production-grade architecture.

**Core Capabilities:**
- Generate forms from natural language instructions using AI
- Extract form structure from PDF documents
- Visual form builder with drag-and-drop interface
- Public form rendering with submission collection
- Submission management with CSV export
- Admin authentication and dashboard

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework:** React with Vite as the build tool and development server

**UI Framework:** Shadcn UI (Radix UI primitives) with Tailwind CSS
- Component library based on the "new-york" style preset
- Neutral color scheme with CSS variables for theming
- Dark mode support via theme context provider
- Typography system using Inter font family (imported from Google Fonts)

**State Management:**
- TanStack Query (React Query) for server state management and caching
- React hooks for local component state
- Query client configured with custom fetch wrapper for API requests

**Routing:** Wouter - lightweight client-side routing library
- `/login` - Admin authentication
- `/admin` - Dashboard listing all forms
- `/admin/forms/:id/edit` - Form builder interface
- `/admin/forms/:id/submissions` - Submission viewer
- `/f/:id` - Public form rendering

**Form Handling:**
- React Hook Form with Zod resolvers for validation
- Custom field renderer supporting 10+ field types
- Unified JSON schema for form definitions

### Backend Architecture

**Runtime:** Node.js with Express framework

**Data Storage:** In-memory storage (MemStorage class)
- Forms stored in a Map data structure
- Submissions stored separately but linked by form ID
- No database persistence - data exists only during runtime
- Suitable for MVP demonstration purposes

**Authentication:**
- Simple password-based admin authentication
- Session tokens stored in Set collection
- Token passed via `x-session-token` header
- Admin password configured via `ADMIN_PASSWORD` environment variable (default: "admin123")

**API Endpoints:**
- `POST /api/auth/login` - Admin login
- `GET /api/forms` - List all forms (authenticated)
- `POST /api/forms` - Create new form (authenticated)
- `POST /api/forms/generate` - Generate form from natural language (authenticated)
- `POST /api/forms/extract-pdf` - Extract form from PDF (authenticated)
- `GET /api/forms/:id` - Get form details (authenticated)
- `GET /api/forms/:id/public` - Get form for public rendering (unauthenticated)
- `PUT /api/forms/:id` - Update form (authenticated)
- `DELETE /api/forms/:id` - Delete form (authenticated)
- `POST /api/forms/:id/submit` - Submit form response (unauthenticated)
- `GET /api/forms/:id/submissions` - Get all submissions (authenticated)
- `GET /api/forms/:id/export` - Export submissions as CSV (authenticated)

**Form Schema:**
Unified JSON structure used across the entire application:
```typescript
{
  title: string,
  description?: string,
  sections: [{
    id: string,
    title: string,
    description?: string,
    fields: [{
      id: string,
      label: string,
      type: "text" | "textarea" | "date" | "email" | "phone" | "number" | "dropdown" | "radio" | "checkbox" | "multiselect",
      required: boolean,
      options?: string[],
      placeholder?: string,
      helpText?: string
    }]
  }]
}
```

**Build System:**
- Custom build script using esbuild for server bundling
- Vite for client bundling
- Allowlist of dependencies to bundle with server code for faster cold starts
- TypeScript compilation without emission (type checking only)

### External Dependencies

**AI Integration:**
- **OpenAI API** - GPT model for form generation from natural language
  - Configured via `AI_INTEGRATIONS_OPENAI_API_KEY` environment variable
  - Optional custom base URL via `AI_INTEGRATIONS_OPENAI_BASE_URL`
  - System prompt optimized for healthcare/HIPAA form generation
  - Structured output ensuring valid form schema JSON

**File Processing:**
- **Multer** - Multipart form data handling for PDF uploads
  - Memory storage strategy (no disk writes)
  - Used for PDF extraction endpoint

**Utilities:**
- **UUID/Crypto** - Generate unique IDs for forms, sections, fields, and submissions
- **date-fns** - Date formatting for timestamps
- **Zod** - Runtime schema validation for API requests and form data
- **Drizzle ORM** - Schema definitions (configured but not actively used with in-memory storage)

**Development Tools:**
- Replit-specific Vite plugins for development experience
- Runtime error overlay
- Cartographer for code navigation
- Dev banner

**Database Configuration:**
Drizzle is configured to work with PostgreSQL (via `drizzle.config.ts` and connection string), but the current implementation uses in-memory storage. The schema is defined in `shared/schema.ts` using Drizzle-Zod integration, making it straightforward to migrate to persistent database storage in the future.
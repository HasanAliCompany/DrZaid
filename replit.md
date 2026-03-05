# Medical Clinic Management System

## Overview

This is an Arabic-language medical clinic management web application built for a doctor's practice. It allows clinic staff to manage patient records, upload medical files, create and print prescriptions, and maintain a searchable archive of all patient visits. The entire UI is RTL (right-to-left) for Arabic language support.

Key features:
- Patient archive with search and sort
- Patient profile pages with file attachments
- Prescription creation with diagnosis and drug selection
- Printable prescription pages (print-media-query optimized)
- Google Drive integration for persistent data and file storage
- Custom diagnosis and drug lists that can be extended by clinic staff

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

- **Framework**: React 18 with TypeScript, bundled via Vite
- **Routing**: `wouter` (lightweight client-side router)
- **State & Data Fetching**: TanStack React Query v5 for all server state; no Redux or Zustand
- **Forms**: React Hook Form with Zod resolvers for validation
- **UI Components**: shadcn/ui component library (Radix UI primitives + Tailwind CSS)
- **Styling**: Tailwind CSS with CSS variables for theming; medical teal/blue color scheme
- **Fonts**: Tajawal (Arabic-friendly), loaded from Google Fonts
- **RTL**: The entire app uses `dir="rtl"` for Arabic layout
- **Print Support**: Key pages (PrintablePrescription) use CSS print media queries to hide the app shell and format the document correctly for printing
- **Select Inputs**: `react-select/creatable` for multi-select comboboxes (diagnoses, drugs) that allow creating new entries inline

**Page structure** (`client/src/pages/`):
- `Archive.tsx` — Patient list with search/sort
- `AddPatient.tsx` — New patient form
- `PatientProfile.tsx` — Tabs: Info, Files, Prescriptions
- `NewPrescription.tsx` — Prescription creation with drug entries
- `PrintablePrescription.tsx` — Printable prescription with save-to-Drive option

Note: There are duplicate page files (e.g., `archive.tsx` vs `Archive.tsx`, `add-patient.tsx` vs `AddPatient.tsx`). The `App.tsx` router uses the capitalized versions (`Archive`, `AddPatient`, `PatientProfile`, `NewPrescription`, `PrintablePrescription`). The lowercase versions appear to be older/alternative implementations and are not actively used.

**Layout**: `AppLayout.tsx` provides a collapsible sidebar navigation on desktop and a mobile header with hamburger menu. The sidebar is hidden during print via `no-print` CSS class.

### Backend Architecture

- **Runtime**: Node.js with Express (TypeScript via `tsx`)
- **Entry point**: `server/index.ts` → registers routes → serves static files (production) or Vite dev middleware (development)
- **API routes**: Defined in `server/routes.ts`, typed against schemas in `shared/routes.ts`
- **Validation**: Zod schemas in `shared/schema.ts` validate all request bodies; errors return structured 400 responses
- **File uploads**: `multer` with in-memory storage; files are forwarded to Google Drive via the storage layer
- **Build**: `esbuild` bundles the server to `dist/index.cjs`; Vite builds the client to `dist/public`

### Data Storage

- **Primary storage**: Google Drive via `@replit/connectors-sdk` (the `DriveStorage` class in `server/storage.ts`)
  - All app data is stored in a single `data.json` file inside a `Clinic_Archive` folder on the connected Google Drive account
  - Patient files (images, documents) are uploaded as individual files into patient-specific subfolders on Drive
  - The `DriveStorage` class caches data in memory and lazily initializes on first request
  - Data is persisted by re-uploading the entire `data.json` on every mutation

- **Database**: The project includes Drizzle ORM configured for PostgreSQL (`drizzle.config.ts`, `server/db.ts`), but `server/db.ts` currently exports `null`. The Drizzle setup is scaffolded but not yet used — all data currently flows through the Google Drive storage layer instead.

- **Schema** (`shared/schema.ts`): Zod schemas (not Drizzle table schemas) define the data shapes:
  - `Patient`: id, name, phone, age, gender, notes, visitDate, files[], prescriptions[]
  - `Prescription`: id, date, diagnosis, drugs[], fileId, url
  - `DrugEntry`: name, dose, duration
  - `PatientFile`: id, name, title, notes, mimeType, url
  - `AppData`: patients[], diagnoses[], drugs[]

### Shared Code

The `shared/` directory contains code used by both client and server:
- `shared/schema.ts` — Zod schemas and TypeScript types
- `shared/routes.ts` — Typed API route definitions (method, path, input/output schemas); used by both the server to define routes and the client hooks to make typed fetch calls

### Authentication & Authorization

No authentication system is currently implemented. The app is intended for single-clinic use without user accounts.

## External Dependencies

### Google Drive (Primary Data Store)
- **Integration**: `@replit/connectors-sdk` (`ReplitConnectors`) proxies Google Drive API v3 requests
- **Usage**: Stores all patient data as JSON, and all uploaded files (images, documents, prescription screenshots)
- **Operations**: Folder creation/lookup, file creation/update/download, multipart upload for binary files
- **Limitation**: Entire `data.json` is re-uploaded on every write — not suitable for large datasets

### Replit-Specific Plugins
- `@replit/vite-plugin-runtime-error-modal` — Shows runtime errors as an overlay in dev mode
- `@replit/vite-plugin-cartographer` — Dev-only code navigation tool
- `@replit/vite-plugin-dev-banner` — Dev-only banner

### Key npm Packages
| Package | Purpose |
|---|---|
| `react-select` / `creatable` | Searchable, creatable multi-select for diagnoses and drugs |
| `date-fns` | Date formatting throughout the UI |
| `html2canvas` | Renders prescription DOM to canvas for saving as image to Drive |
| `multer` | Multipart file upload handling in Express |
| `wouter` | Lightweight React router |
| `@tanstack/react-query` | Server state management and caching |
| `react-hook-form` + `@hookform/resolvers` | Form state and Zod validation |
| `lucide-react` | Icon set used throughout the UI |
| `zod` | Schema validation (shared between client and server) |
| `drizzle-orm` + `drizzle-kit` | ORM scaffolded for PostgreSQL (not yet active) |
| `connect-pg-simple` + `express-session` | Session infrastructure (scaffolded, not yet active) |
| `adm-zip` + `xlsx` | File processing utilities (in build allowlist) |

### PostgreSQL
- Configured via `DATABASE_URL` environment variable
- Drizzle is set up and `db:push` script exists, but `server/db.ts` returns `null` — the database is not yet wired into the application logic
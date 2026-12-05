# LENDORA – Smart Loan Application Platform

**Tagline:** *"Your financial journey, made simpler."*

LENDORA is a responsive, production-structured 11-stage loan intake and pre-approval summary platform built with Next.js 14 (App Router), React 18, TypeScript (strict mode), Tailwind CSS, React Hook Form, Zod, Zustand, Supabase (optional), browser-side image compression, Signature Pad, Vitest, and Playwright.

## Project Links

- **GitHub repository:** [Ajairamanathan/lendora-loan-platform](https://github.com/Ajairamanathan/lendora-loan-platform)
- **Local development:** `http://localhost:3000` (only available on the machine running the app)
- **Public demo:** Not deployed yet. Deploy this repository to Netlify using the button below to create a public URL.

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/Ajairamanathan/lendora-loan-platform)

---

## Key Features

- **11-Stage Loan Application Wizard**:
  1. **Loan Type** (`Personal`, `Home`, `Business`) with conditional field engine
  2. **Personal Details** (age 21–70 check, email, Indian mobile validation)
  3. **Identity Verification (Simulated)** (PAN & Aadhaar format checks, masking `•••••1234F` / `XXXX XXXX 9012`, retry/correction controls, explicit non-government simulation notice)
  4. **Address Details** (configurable address autocomplete via `/api/address/search` with manual fallback and dependent permanent address validation)
  5. **Conditional Employment / Property / Business Details** (dynamically switches schemas and clears irrelevant loan-specific fields on loan type change)
  6. **Loan Requirements** (live reducing-balance EMI formula with illustrative rate disclaimer and zero-interest handling)
  7. **Financial Details** (income, expenses, conditional existing EMI validation, illustrative affordability & obligation-to-income band)
  8. **Document Upload** (PDF/JPG/JPEG/PNG validation, `browser-image-compression`, image & PDF preview modal, remove/replace, private Supabase Storage design)
  9. **Application Review** (grouped review cards, per-section Edit buttons, cross-step validation error summary)
  10. **E-Signature** (`signature_pad` mouse/touch canvas, clear/redraw, PNG preview, consent checkbox, confirmation dialog, statutory e-sign disclaimer)
  11. **Pre-Approval Summary** (Reference ID `LND-YYYY-XXXXXX`, status badges, illustrative EMI & affordability summary, printable view)
- **All 12 Required Pages**:
  - `/` (Landing + Quick EMI Estimator)
  - `/login`, `/signup`, `/forgot-password`
  - `/dashboard` (multiple drafts, status filters, completion %, resume & delete)
  - `/application`, `/application/new`, `/application/[id]`
  - `/documents`, `/review`, `/signature`, `/summary`, `/summary/[id]`, `/profile`
- **Security & Privacy Design**:
  - Raw PAN/Aadhaar numbers, identity document blobs, signature data URLs, and passwords are **never** stored in `localStorage` or logged.
  - Supabase SQL migrations (`supabase/migrations/001_initial_schema.sql`) enforce Row Level Security (`auth.uid() = user_id`) and a private `loan-documents` storage bucket.
  - When Supabase environment variables are absent, LENDORA runs in a clearly labeled **Development Mode**.

---

## Folder Structure

```text
├── app/
│   ├── api/                 # Server routes (/api/verify, /api/address/search, /api/documents/validate)
│   ├── application/         # Hub, /new, and /[id] 11-step wizard
│   ├── dashboard/           # Multi-draft dashboard
│   ├── documents/           # Standalone document management
│   ├── forgot-password/     # Password reset flow
│   ├── login/               # Sign in (Supabase Auth or labeled Development Mode)
│   ├── profile/             # Applicant profile & preferences
│   ├── review/              # Standalone application review
│   ├── signature/           # Standalone e-signature flow
│   ├── signup/              # Account registration
│   ├── summary/             # Pre-approval summary & /[id]
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx             # Landing page
├── components/
│   ├── branding/            # Custom geometric LENDORA SVG logo
│   ├── forms/               # Steps 1–7 React Hook Form + Zod steps
│   ├── layout/              # AppShell & AuthProvider
│   ├── loan/                # StepProgressBar, Step9Review, Step11Summary, Wizard
│   ├── signature/           # Step10ESignature (signature_pad)
│   ├── ui/                  # Button, Card, Badge, FormField, ConfirmDialog, ErrorBoundary
│   └── upload/              # Step8DocumentUpload (compression + preview)
├── lib/
│   ├── address/             # Address autocomplete client
│   ├── calculations/        # Reducing-balance EMI & affordability engine
│   ├── loan/                # Conditional field engine & step metadata
│   ├── storage/             # Image compression & secure persistence
│   ├── supabase/            # Browser/server Supabase clients & config check
│   └── validation/          # Zod schemas & cross-step validator
├── store/                   # Zustand auth & loan application stores
├── supabase/migrations/     # PostgreSQL schema, RLS policies & private bucket setup
├── tests/
│   ├── unit/                # Vitest unit & component tests
│   └── e2e/                 # Playwright E2E tests (Desktop & Mobile)
├── types/                   # Strict TypeScript interfaces
├── .env.example
├── playwright.config.ts
└── vitest.config.ts
```

---

## Local Setup & Execution

1. **Install dependencies**

```bash
npm install
```

2. **Configure environment variables (Optional)**

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Leave `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` blank to run in **Development Mode**, or populate them (and apply `supabase/migrations/001_initial_schema.sql` to your Supabase project) for full Supabase Auth, PostgreSQL persistence, and private Storage.

Optional address autocomplete provider:
- `NEXT_PUBLIC_ADDRESS_PROVIDER=geoapify`
- `ADDRESS_PROVIDER_API_KEY=<your_geoapify_key>` (server-only)

3. **Run development server**

```bash
npm run dev
```

Open `http://localhost:3000`.

4. **Run checks, unit tests, E2E tests, and production build**

```bash
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium   # first time only
npm run test:e2e
```

## Deployment

### Deploy to Netlify (Free plan)

1. Select **Deploy to Netlify** above and sign in to Netlify.
2. Authorize GitHub and import `Ajairamanathan/lendora-loan-platform` from the `main` branch.
3. Keep the detected Next.js build settings (`npm run build`). Netlify supports the Next.js App Router and API routes using its Next.js adapter.
4. Supabase is optional for a basic preview; without Supabase credentials the app runs in Development Mode. To enable Supabase Auth, database persistence, and private storage, add the two Supabase public variables from `.env.example` in Netlify's environment settings and apply `supabase/migrations/001_initial_schema.sql` to your Supabase project.
5. After deployment completes, Netlify will provide a public URL. Add that URL to the **Public demo** entry above.

Netlify's free plan has usage limits; check [Netlify pricing](https://www.netlify.com/pricing/) for current details. The local address `http://localhost:3000` is not a public deployment URL.

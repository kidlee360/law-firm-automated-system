This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started
LegalCase NY

LegalCase NY is an early-stage web application concept for New York matrimonial law practices. It aims to help a law office open and track divorce matters, capture preliminary financial information, and give clients a secure way to contribute information to their case.

The repository is an MVP prototype, not a production legal case-management system. The UI and several workflow building blocks exist, but important pieces are static, disconnected, or dependent on Supabase configuration that is not included in this repository. Do not treat marketing copy, sample calculations, or the presence of a component as proof that a complete workflow is available.

## Product Direction

The intended users are:

- **Attorneys and law-firm staff** who need to screen and open matters, keep case information organized, and track procedural deadlines.
- **Clients** who may need to provide financial and asset information to their attorney.

The current product direction is focused on New York matrimonial matters, particularly divorce intake, basic matter tracking, service deadlines, and financial disclosure preparation. The code does not yet establish a complete end-to-end workflow for either persona.

## Current Capabilities

### Present in the code

- A public landing page with links for attorney and client sign-in.
- Supabase Auth UI configured for Google sign-in and an OAuth callback route.
- Middleware that reads the signed-in user's `profiles.role` and routes lawyers to `/dashboard` and clients to `/portal`.
- An attorney dashboard that queries cases, related parties, and deadlines from Supabase.
- A new-matter sheet with a name-based conflict-check call, selectable divorce grounds, an asset-entry control, and a 120-day service-deadline preview.
- Server-side writes that create a case, create a service deadline, and optionally insert submitted assets.
- Standalone utilities/components for a basic child-support estimate, maintenance estimate, New York residency validation, service-deadline arithmetic, and a Statement of Net Worth PDF.
- Shared UI components based on Radix/shadcn patterns, Tailwind CSS, and Lucide icons.

### Prototype limitations to keep in mind

- The client portal currently shows a placeholder client name. Its asset list is held in component state, logged to the browser console, and is not submitted to Supabase.
- The new-case flow does not collect or persist party/client records. The dashboard expects related party data, so a newly created case may not have the client information it displays.
- The deadline preview is shown after entering a filing date, but the filing-date control is separate from the save button and the case/deadline write does not persist the filing date itself.
- The dashboard's “Pending Service,” “Urgent Deadlines,” and “Files to Review” counts are hard-coded sample values. There is no case-detail route or working “View File” action in the current route tree.
- The conflict check depends on a Supabase RPC named `check_for_conflict`; its SQL definition and database schema are not in the repository. The interface does not currently present a robust error state for a failed check.
- The residency form is not wired to the residency validator. The maintenance and child-support utilities are not connected to the primary case workflow. The child-support calculator is a rough standalone estimate, not a validated legal calculator.
- A PDF component and download control exist, but the download control is not used by a current page. The PDF is a minimal draft and should not be treated as an approved court form.
- There are no database migrations, generated database types, automated tests, or documented legal-review artifacts in the repository.
- Some UI copy describes security, encryption, or legal compliance as accomplished. Those claims must be independently verified against the deployed infrastructure and reviewed by qualified counsel before any real client data is handled.

## Technology

- **Application:** Next.js 16 App Router, React 19, TypeScript
- **Styling:** Tailwind CSS 4, shadcn/Radix UI primitives
- **Backend and authentication:** Supabase JS, Supabase SSR, Supabase Auth
- **Forms and validation packages:** React Hook Form, Zod (installed; not yet used to implement a complete intake workflow)
- **PDF generation:** `@react-pdf/renderer`
- **Package manager:** pnpm (a `pnpm-lock.yaml` is committed)
- **Linting:** ESLint with `eslint-config-next`

## Run Locally

### Prerequisites

- Node.js compatible with the installed Next.js 16 release.
- pnpm.
- A Supabase project configured for this application (see [Supabase setup](#supabase-setup)).

Install dependencies and start the development server:

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

Available scripts:

```bash
pnpm dev      # Start the local development server
pnpm build    # Create a production build
pnpm start    # Serve a production build
pnpm lint     # Run ESLint
```

There is currently no test script in `package.json`.

## Environment Variables

Create `.env.local` in the repository root and provide the values for your own Supabase project:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
```

The URL and publishable key are used by the browser client and middleware. The server-side Supabase helper currently reads `SUPABASE_SERVICE_ROLE_KEY`. A service-role key is highly privileged: it must never be exposed to browser code, committed to source control, or shared in prompts/logs. Before handling real or sensitive data, review why this key is being used in the SSR client, confirm the authorization behavior of every server action/query, and implement/test an explicit least-privilege access model. Environment variable names and access patterns should be revisited as part of production hardening.

Restart the development server after changing environment variables. No `.env.example` or secret-management configuration is currently included.

## Supabase Setup

The application expects a Supabase project, but this repository does **not** contain migrations or a complete schema setup guide. Database setup must be implemented and reviewed before the app can be used end to end.

### Authentication configuration

1. Configure Google as an enabled Supabase Auth provider and supply the provider credentials in the Supabase dashboard.
2. Add the local and deployed application callback URLs to the Supabase Auth redirect allowlist. The application callback route is `/auth/callback`.
3. Create profile records associated with authenticated user IDs. Middleware reads `profiles.id` and `profiles.role`; the role values understood by the current routing code are `lawyer` and `client`.
4. Verify redirects and authorization for both roles in a real browser. The UI links include role query parameters, but the current login component does not use those parameters to assign a role.

### Database contract currently assumed by code

These are observed code dependencies, not supplied migrations or a recommended final schema:

- `profiles`: `id` (matching the auth user ID) and `role`.
- `cases`: `id`, `case_number`, `status`, `grounds`, `date_filed`, and `created_at`. Case creation currently inserts `case_number`, `grounds`, and `status`.
- `parties`: related to a case and exposing `first_name`, `last_name`, `role`, and `is_client` for dashboard reads.
- `deadlines`: related to a case and exposing `title`, `due_date`, and `completed`. New-case creation inserts the “Service of Process (120-Day Rule)” deadline.
- `assets`: related to a case and accepting `asset_type`, `description`, `estimated_value`, and `is_marital_property`.
- RPC `check_for_conflict(search_name)`: returns rows with at least `full_name` and `case_id`, as consumed by the new-case UI.

The dashboard relies on Supabase relationship discovery for `cases -> parties` and `cases -> deadlines`. Define explicit foreign keys and test the joins when creating the schema. Decide whether and how to associate cases with an assigned attorney; the current dashboard query does not add an attorney filter itself, so data visibility must not be left to assumptions.

Before enabling real users, define and test Row Level Security policies, role provisioning, tenant/firm boundaries, record ownership, audit requirements, retention/deletion rules, and access to sensitive financial records. The current repository does not provide these policies or migrations.

## Routes and Workflows

| Route | Intended use | Current behavior |
| --- | --- | --- |
| `/` | Product entry point | Public landing page when signed out; middleware redirects signed-in users according to their profile role. |
| `/login` | Sign in | Supabase Auth UI with Google provider. |
| `/auth/callback` | Complete OAuth flow | Exchanges the authorization code for a session, then redirects. |
| `/dashboard` | Attorney case list | Queries cases, parties, and deadlines; some dashboard metrics are placeholders. |
| `/dashboard/newCase` | Open a matter | Displays the new-case sheet with conflict-check, grounds, assets, and deadline-preview controls. |
| `/portal` | Client workspace | Displays a static welcome and in-memory asset entry; not connected to the signed-in client's matter or database. |

Middleware currently treats `/login`, Next.js assets, and the favicon as public, and applies role-based protection to dashboard and portal routes. Review all route and server-action authorization before production; middleware redirects are not a substitute for authorization at the data boundary.

## Source Map

```text
app/
	page.tsx                          Public landing page
	login/page.tsx                    Supabase Google sign-in UI
	auth/callback/route.ts            OAuth code exchange
	dashboard/page.tsx                Attorney dashboard
	dashboard/newCase/page.tsx        New matter entry point
	portal/page.tsx                   Client portal prototype
	components/
		cases/NewCaseSheet.tsx          Case intake UI and write orchestration
		cases/DownloadCaseFiles.tsx     PDF download control (not currently routed)
		docs/NetWorthPDF.tsx             Draft Statement of Net Worth PDF layout
		intake/AssetTracker.tsx          Reusable in-memory asset editor
		intake/ResidencyStep.tsx         Unconnected residency form prototype
		intake/childSupportCalculator.tsx Standalone child-support calculator UI
lib/supabase/queries.ts              Server-side Supabase queries and writes
utils/supabase/client.ts             Browser Supabase client
utils/supabase/server.ts             Cookie-aware server Supabase client
utils/nyLawValidators.ts             Residency helper and service deadline arithmetic
utils/nyCalculations2026.ts          Maintenance estimate helper
utils/childSupport2026.ts            Child-support estimate helper
utils/supabase/                       Supabase client helpers
components/ui/                       Shared UI components
```

## Legal and Security Boundaries

This software is not legal advice and does not replace attorney judgment, court rules, statutory research, or review of current official forms. The calculation constants and formulas in this repository are not independently validated here and may become outdated. In particular, do not rely on the “2026” calculation labels or deadline calculations for a filing or client advice without qualified legal review and tests against authoritative sources.

The current repository is not ready for confidential client or matter data. Production readiness requires, at minimum, a documented threat model, verified authentication and authorization, least-privilege database access, tested RLS, secure document storage and sharing, audit trails, backup/recovery, retention and deletion policy, incident response, and review of applicable professional, privacy, and court requirements. Do not interpret “encrypted” or “attorney-client privileged” UI copy as a technical or legal guarantee.

## Productization Planning

When using this README to brainstorm the next stage, ask the planning agent to:

1. Treat the current repository as an early prototype and separate working functionality from static UI and unconnected utilities.
2. Propose a prioritized path from a demonstrable MVP to a dependable product for a narrowly defined law-firm pilot. State assumptions and identify decisions that require attorney, security, or compliance review.
3. Define complete attorney and client workflows, including matter creation, party association, conflict-check review, client invitations, financial disclosure, document handling, deadline ownership, and matter closure.
4. Identify the minimum secure data model, migrations, role/firm model, RLS policy strategy, audit events, and document-storage approach before recommending broader feature development.
5. Prioritize work by user value, legal/security risk, operational dependency, and effort. Include milestones, acceptance criteria, testing strategy, and explicit items that should not be built until verified.
6. Challenge product claims and legal calculations against authoritative New York sources rather than assuming the current code is legally correct.

## Deployment

Build and run the production server with:

```bash
pnpm build
pnpm start
```

The project can be hosted on a Next.js-compatible platform, but deployment is not just a build exercise: configure production environment secrets, Supabase OAuth redirect URLs, database migrations and policies, logging/monitoring, backups, and a reviewed security model. No CI pipeline, deployment manifest, or production operations runbook is included in this repository.

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

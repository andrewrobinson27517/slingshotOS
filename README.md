# Slingshot OS

**Maintenance, Simplified.** A QR-code-driven work order and maintenance
operations platform for real estate portfolios.

> Scan a QR code, submit a maintenance issue in under a minute, and track its
> status like a pizza tracker — without creating extra admin work.

Built with **Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 ·
Supabase-ready**.

---

## Quick start (zero config)

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. The app runs immediately in **demo mode** with a
seeded portfolio for _Slingshot Real Estate_ — no database or API keys required.

### Demo accounts

| Role   | Email                | Password    |
| ------ | -------------------- | ----------- |
| Admin  | `admin@slingshot.dev`  | `slingshot` |
| Vendor | `vendor@slingshot.dev` | `slingshot` |

### Try the flows

- **Tenant submission** — `/request/qr390slingshot` (a pre-filled QR target)
- **Live tracker** — `/track/trk390hvac001`
- **Admin dashboard** — sign in at `/login`
- **Vendor portal** — sign in as the vendor account → `/vendor/dashboard`

---

## Architecture

The UI, server actions, and business logic depend on a single **data-access
interface** (`src/lib/data/repository.ts`). Two adapters implement it:

| Adapter                | When it's used                       | Purpose               |
| ---------------------- | ------------------------------------ | --------------------- |
| `InMemoryRepository`   | default (no Supabase env vars)       | demo / local dev      |
| `SupabaseRepository`   | when Supabase env vars are present   | production (Postgres) |

This keeps the product runnable out of the box while remaining production-ready.
The same pattern wraps email (`Resend` ↔ console fallback), so the full
notification pipeline runs in demo mode too.

```
src/
├─ app/
│  ├─ (auth)/            login, forgot-password
│  ├─ (app)/             admin: dashboard, work-orders, properties, units, vendors, qr-codes, settings
│  ├─ vendor/            vendor portal (dashboard + job detail)
│  ├─ request/[qrToken]/ public QR submission form
│  ├─ track/[token]/     public Domino's-style tracker
│  └─ work-order-confirmation/
├─ components/           design system (ui/) + app chrome (app/)
└─ lib/
   ├─ domain/            types, constants, status mappings
   ├─ data/              repository interface + in-memory + supabase adapters
   ├─ email/             provider + branded templates
   ├─ auth/              signed-cookie sessions + role gating
   └─ notifications.ts   who-gets-notified orchestration
supabase/migrations/     0001 schema · 0002 RLS · 0003 seed
```

### Status model

Detailed **internal statuses** (Submitted → Reviewed → Assigned → Scheduled →
In Progress → Waiting on Parts/Vendor → … → Completed/Closed/Cancelled) map to
five simplified **public statuses** shown on the tracker:

`Request Received → Reviewing → Scheduled → Work In Progress → Completed`

The mapping lives in `src/lib/domain/constants.ts` and is mirrored by a Postgres
trigger in `0001_init.sql`.

---

## Going to production

### 1. Supabase

1. Create a Supabase project.
2. In the SQL editor run, in order:
   - `supabase/migrations/0001_init.sql`
   - `supabase/migrations/0002_rls.sql`
   - `supabase/migrations/0003_seed.sql` _(optional demo data)_
3. Create auth users, then link profiles:

   ```sql
   -- After creating a user in Authentication → Users, link a profile:
   insert into profiles (id, organization_id, email, full_name, role)
   values ('<auth-user-uuid>', '11111111-1111-1111-1111-111111111111',
           'admin@slingshot.dev', 'Andrew Robinson', 'admin');

   -- For a vendor login, also set vendor_id:
   insert into profiles (id, organization_id, email, full_name, role, vendor_id)
   values ('<auth-user-uuid>', '11111111-1111-1111-1111-111111111111',
           'vendor@slingshot.dev', 'Marcus Lane', 'vendor',
           'c0000000-0000-0000-0000-000000000001');
   ```

4. Copy `.env.example` → `.env.local` and fill in the Supabase URL + keys.

Row-level security isolates every organization; vendors can only read the work
orders assigned to them. Public request/tracking flows run server-side with the
service-role key after the token is validated, so internal IDs are never
exposed.

### 2. Email (Resend)

Set `RESEND_API_KEY`, `EMAIL_FROM`, and `ADMIN_ALERT_EMAILS`. Notifications fire
on submission, status change, public update, and completion — submitter emails
are gated on opt-in; admin alerts always send. Without a key, emails are logged
to the console and recorded in `notification_logs` so the pipeline is fully
observable.

### 3. SMS (Twilio) — future

Text notifications are designed into the UI and recorded as `skipped` in the
notification log. Add a Twilio provider in `src/lib/email/provider.ts`'s sibling
pattern to enable delivery.

### 4. Deploy

Vercel-ready. Set the environment variables in your Vercel project and deploy.
Set `NEXT_PUBLIC_APP_URL` to your production URL so QR codes and email links
resolve correctly. For attachments in production, upload files to a Supabase
Storage bucket and store the public URL (the demo compresses images to data
URLs client-side).

---

## Scripts

| Command             | Description                     |
| ------------------- | ------------------------------- |
| `npm run dev`       | Start the dev server            |
| `npm run build`     | Production build                |
| `npm run start`     | Run the production build        |
| `npm run lint`      | ESLint                          |
| `npm run typecheck` | TypeScript, no emit             |

---

## Scope (MVP)

**In:** QR submission, public tracker, admin dashboard + work order management,
vendor portal, status/notification workflow, properties/units/vendors/QR
management, Supabase schema + RLS.

**Deliberately out (for now):** rent payments, leases, accounting, booking,
community feeds, native mobile apps. The schema is multi-tenant from day one so
these can be layered on without a rewrite.

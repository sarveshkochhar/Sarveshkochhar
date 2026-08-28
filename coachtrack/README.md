# CoachTrack

Fee tracking, attendance, and a no-login parent view for a single coaching
institute batch. Pilot-scoped MVP — see the root task description for full
product context.

## Stack

- Next.js 16 (App Router, TypeScript, Tailwind)
- Supabase (Postgres + Auth + RLS)
- Reminder sending is stubbed (`src/lib/reminders.ts`) — no Twilio calls yet

## Setup

1. Create a Supabase project.
2. Run the migration in `supabase/migrations/0001_init.sql` against it
   (Supabase Studio SQL editor, or `supabase db push` if you've linked the
   CLI).
3. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Project
     Settings → API
   - `SUPABASE_SERVICE_ROLE_KEY` — same page, **server-only**, used solely by
     the token-based parent view (`src/lib/supabase/server.ts`,
     `createServiceRoleClient`). Never expose this to the client.
4. `npm install`
5. `npm run dev`

## How it's laid out

- `src/app/(login|signup)` — teacher auth (Supabase email/password)
- `src/app/dashboard/*` — teacher-only, behind `src/proxy.ts` (Next 16's
  renamed `middleware.ts`) which redirects unauthenticated requests to
  `/login`
  - `fees/` — the wedge feature: fee records, mark-paid, and the reminder
    stub with a simulated "sent" toast
  - `attendance/` — daily present/absent per student
  - `scores/` — test score entry + recent trend
  - `students/` — add students, generate/copy each one's parent link
  - overview page (`page.tsx`) — the rule-based "Needs attention" list
    (`src/lib/risk.ts`)
- `src/app/parent/[token]/page.tsx` — read-only parent view. Looks the
  student up **server-side** by the unguessable `parent_links.token` using
  the service-role client, so no RLS policy grants anonymous access and no
  Supabase call happens from the browser.
- `supabase/migrations/0001_init.sql` — schema + RLS policies (teacher can
  only touch rows under their own batches, via `teacher_id` on `batches`)

## Notes for scaling past the pilot

- **Multi-tenancy**: every table already scopes through `batches.teacher_id`
  rather than assuming a single global batch, so adding an `institutes`
  table + `institute_id` column later is additive, not a rewrite.
- **Parent auth**: the unguessable-token link is acceptable for a pilot but
  should move to OTP-based access (phone number + code) before a wider
  rollout, since a leaked link currently grants read access indefinitely.
- **Twilio**: wire up real sending by following the comment block in
  `src/lib/reminders.ts` — the function signature is meant to stay stable so
  callers don't change.

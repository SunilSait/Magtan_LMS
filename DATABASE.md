# PostgreSQL design

Apply the versioned files in `supabase/migrations` in lexical order. They target Supabase Auth, Storage and pgvector. Seed execution is disabled by default. Fresh production projects start empty.

## Identity and roles

The auth insert trigger creates a student profile, role and cart, ignoring user-supplied roles. An authorised database operator must bootstrap the first owner using a verified UUID in the Supabase SQL editor, after verifying the corresponding account.

```sql
update app.user_roles r set role='admin'
from auth.users u
where r.id=u.id and u.email_confirmed_at is not null
  and u.id = '<verified-account-uuid>'::uuid;
```

Verify one updated row. Enrol the account in MFA. Dashboard actions may switch other non-admin users between teacher and student. Staff permission requires an aal2 JWT. A teacher edits assigned drafts. Publication and price changes require an admin.

## Boundaries

Tables are under the private app schema with RLS enabled and no direct API role grants. Do not expose this schema via PostgREST. The public lms RPC is the read and mutation boundary. It evaluates the caller for every operation. Functions with elevated privileges use fixed search paths. Bucket learning is private, capped at 10 MB, with PDF, PNG and JPEG MIME restrictions. Paths begin with the uploader UUID. Other readers need course access to an attached resource or instructor rights for the submitted assignment.

The catalogue joins courses to ordered modules and lessons. Lesson text is omitted when locked. Course previews require a signed-in user and module position 1. Paid access checks settled enrolments or an unexpired pass. Quiz options are separate from private answers. Attempts expire by server time. Completion requires all lessons, each quiz threshold and a grade of at least 50 on every assignment.

Orders snapshot price and bundle membership. Only the service role can associate a provider order, settle, process a full refund or apply recurring billing events. Unique identifiers and row locks protect settlement and certificate issuance. The annual and monthly single-payment passes last 365 and 30 days. Recurring subscriptions use the provider's paid-through timestamp.

## Operations

Before migration, back up the target and confirm recovery access. Test on staging first. Use forward migrations for corrections. Include Storage objects in backups separately. Run `npm test` for in-process PostgreSQL checks. Hosted JWT behaviour, grants, quotas, bucket validation, query plans and concurrency require a separate staging run. The initial snapshot aggregates records per caller. Paginate those reads server-side before high-volume deployment.

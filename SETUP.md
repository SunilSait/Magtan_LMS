# Development and service configuration

Use Node 24 LTS and the lockfile. On the Cloud computer run commands in `/workspace/Magtan_LMS`. The default Cloud npm cache may be read-only. Use `export npm_config_cache=/workspace/.npm DENO_DIR=/workspace/.deno`. Chromium at `/usr/bin/chromium` is detected automatically. Else run `npx playwright install chromium` after `npm ci`. The service uses port 3000, browser tests 3102 and build prerendering 4278. Leave those ports free for the corresponding command.

## Local database

No network credentials are needed. Vite provides a development-only endpoint backed by PGlite and pgvector. It runs the SQL migrations against lightweight substitutes for Supabase auth and storage metadata and loads `supabase/seed.sql`. The four test identities and test purchase exist only in `dev/database.ts`. Changes persist across page reloads while that process is alive. There are no shared demo passwords or real storage, email, streaming provider, model or payment requests. The local previews use captioned MP4s. To add public marketing clips, place matching files in public/previews with .mp4 and .vtt extensions and specify the shared path without extensions in Course details. Never store private lesson files there.

## Supabase staging

Create an isolated Supabase project in Mumbai if available. Install the Supabase CLI, authenticate and confirm the correct project ref. In this checkout run

```sh
supabase link --project-ref YOUR_STAGING_REF
supabase db push --dry-run
supabase db push
supabase functions deploy gateway
```

Review the migrations before applying. Do not load fictional records into production. For a disposable staging database only, optionally run the seed SQL once after migration. Create a first account with a verified email, promote it using [the database guide](DATABASE.md), and enable TOTP. Enable email confirmation in Auth and configure SMTP, exact redirect URLs and abuse protections. Both TOTP enrolment and verification must be enabled. Use an MFA-enabled admin to create categories, assign teachers and approve courses.

Copy `.env.example` to ignored `.env.local`. Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` and `VITE_SITE_URL` (the canonical HTTPS origin without a trailing slash). Optionally provide an approved public PNG asset path in `VITE_CERTIFICATE_SIGNATURE`. Restart Vite. Browser builds expose every VITE value. Never put private credentials there.

## Function secrets

Set these through the Supabase Edge Function secrets manager. Do not save values in source, chat or browser configuration. Supabase injects SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY for the gateway.

| Service | Names and requirements |
|---|---|
| Origin | SITE_URL, exact web origin for CORS |
| Razorpay | RAZORPAY_KEY_ID (test), RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET. For recurring passes also RAZORPAY_MONTHLY_PLAN and RAZORPAY_YEARLY_PLAN. Plan amount, interval, currency and period must match. Leave ALLOW_LIVE_PAYMENTS unset. |
| Video | BUNNY_LIBRARY_ID, BUNNY_TOKEN_KEY for embed view token authentication. Enable token authentication and allowed origins in Bunny Stream. Configure captions and playback options there. |
| Live | ZOOM_ACCOUNT_ID, ZOOM_CLIENT_ID, ZOOM_CLIENT_SECRET, ZOOM_HOST for a server-to-server OAuth application with meeting creation access |
| Tutor | GEMINI_API_KEY and GEMINI_MODEL, a supported generateContent model. Embeddings require gemini-embedding-001 with 768 output dimensions. |
| Mail | RESEND_API_KEY and FROM_EMAIL from a verified sending domain. REMINDER_TOKEN is a separate high-entropy secret for the scheduled reminder job. |

The cloud setup uses only the package registry. To test a connected instance here, allow the exact Supabase project hostname in cloud networking and the required sandbox domains for browser checkout and playback. Edge Function provider requests originate in Supabase. Validate callbacks, storage and hosted Auth separately.

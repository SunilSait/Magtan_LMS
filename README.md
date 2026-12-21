# MAGTAN Learning

A website for instructor-led online learning in India. This implementation follows [the uploaded requirements](PROJECT_REQUIREMENTS.md), which supersede the stack in the original planning PDF. See [phase status and limitations](PROJECT_PROGRESS.md) before considering production use.

## Start locally

Use Node.js 24 LTS, npm and Chromium. From the repository root run

```sh
npm ci
npm run dev
```

Open the address printed by Vite. With both public Supabase settings absent, the development server builds an in-memory PostgreSQL database and exposes **four fictional accounts** under Log in. Each sample course includes a 21-second captioned preview. The accounts share one database and are selected per browser tab. No genuine authentication happens in this mode. Never enter personal information. Restarting the development server resets changes.

1. Choose **Free learner**, explore a course, save it and open Module 1. The second module requires payment. Try coupon `LEARN10` in checkout.
2. Choose **Paid student** for the seeded Full Stack Web Development enrolment. Complete the lessons, quiz and project. Use an HTTPS project link locally.
3. In another tab choose **Teacher** and grade the submission. Return to the student dashboard, refresh, claim the certificate and check its ID in Verify.
4. Create a new course as Teacher. Add a module and lesson and request approval. Choose **Admin** and use Course builder to publish the reviewed course.

## Commands

| Command | Purpose |
|---|---|
| `npm run typecheck`, `npm run lint` | Strict TypeScript and ESLint |
| `npm run check:edge` | Deno type check for the Supabase gateway |
| `npm test` | Vitest, React Testing Library, PGlite migrations, access control, grading and billing |
| `npm run e2e` | Playwright with an independent Vite process and local accounts. Leave Supabase settings unset. |
| `npm run build` | Type check, bundle, then prerender with Chromium. Without public configuration this produces a read-only sample site. |
| `npm run preview` | Inspect the static output |

## Guides

[Setup](SETUP.md) · [Database](DATABASE.md) · [API](docs/API.md) · [Security](SECURITY.md) · [Hostinger](DEPLOYMENT.md)

Frontend code lives in `src`. Local-only infrastructure lives in `dev`. SQL and the Deno gateway live under `supabase`. The Vite server and local accounts are excluded from production builds.

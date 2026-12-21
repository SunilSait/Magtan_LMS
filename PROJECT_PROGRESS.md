# MAGTAN Learning — implementation status

The original main checkout at 321ed3e contained only the planning PDF. The website follows [PROJECT_REQUIREMENTS.md](PROJECT_REQUIREMENTS.md). This is an implemented development version. Commercial release remains blocked on the outstanding checks and product work below.

| Phase | Implemented | Remaining work |
|---|---|---|
| 1. Setup and design | Vite, strict React TypeScript, Tailwind, shadcn-style button, Lucide, local fonts, responsive CSS variables, original images and lockfile | Review branding and image licences for release. |
| 2. Public site | Homepage, categories, catalogue, search, eight filters and sorting, wishlist, grid/list, details, cart, plans, bundles, help, support, verification and legal routes. Eight fictional courses with captioned video trailers. | Replace seed curriculum and draft legal copy. Add richer instructor profiles and per-course prerequisites. |
| 3. Authentication | Supabase registration, confirmation redirects, login, recovery, settings, TOTP requirement for staff. Four explicit local role fixtures. | Test hosted Auth and real email delivery. Review MFA recovery and account lifecycle. |
| 4. Database | Eight migrations, private RLS tables, scoped RPCs, pgvector, private bucket policies and optional seed. | Verify hosted Supabase permissions, scale and backup restoration. Local PostgreSQL uses stand-ins for Auth and Storage metadata. |
| 5. Student | Dashboard, history, study time estimate, progress charts, gated player, signed video endpoint, notes, bookmarks, progress and resources. | Verify real Bunny embeds, captions, playback events, cross-device resume and token renewal. |
| 6. Teacher | Assigned drafts, modules, drag ordering, lessons, resource upload, review requests, announcements, quiz/project creation, grading and learner reports. | Expand inline editing and versioning of published curriculum. Module drag-and-drop, lesson reordering and adding questions to a quiz are implemented. |
| 7. Admin | Role assignment, instructor assignments, pricing, publication, products, coupons, analytics, order date filter, CSV, searchable users, support, homepage editing, AI limit, certificate revocation and audit history. | Expand bulk operations, subscription controls, detailed storage and AI reporting, audit retention and user moderation. |
| 8. Commerce | INR pricing, server coupons, Razorpay orders, one-time passes, optional recurring mandates, signature checks, capture confirmation, deduplicated settlement, expiry, cancellation, full refunds, receipt records and Resend call. | Run provider sandbox end to end. Reconcile pending/failed orders, coupon races, chargebacks and partial refunds. Add delivery retries, invoicing and independent billing review. |
| 9. Assessments | Timed server-side grading, four question types, attempt history, link/file submissions, grading, feedback, resubmission and opt-in peer review for shared links. | Robust file scanning and hosted upload tests. |
| 10. Live and forum | IST schedule, local rescheduling/cancellation, Zoom creation, gated join logging, reminder job, protected replay attachment, discussions, replies and moderation. | Sync later changes with Zoom, verify attendance using provider events, full calendar, automatic recording transfer and test scheduler. |
| 11. AI | Gateway Gemini requests, course permissions, pgvector search, lazy embeddings, conversation history, daily and minute quotas, tokens, fixed hints during assessments. | Validate with real provider, pre-index all approved material, evaluate citations and adversarial prompts, add usage detail and spend alerts. |
| 12. Credentials | Server eligibility, revocation, certificate UUID, verification page, downloadable PDF, optional signature PNG, QR and LinkedIn link. | Supply approved signature and test all recipient scripts and lengthy names. |
| 13. Validation | Strict type check, ESLint, Prettier, Vitest, Testing Library, PostgreSQL and Chromium tests. | Hosted security review, load tests, manual accessibility, Core Web Vitals and additional browser/device coverage. |
| 14. Hostinger | Static build, prerender, metadata, robots, sitemap, .htaccess routing, caching, security headers, setup and deployment guides. | Build against a staging project, test Apache and callbacks, obtain production approval. No deployment performed. |

## Validation and handoff

Use [SETUP.md](SETUP.md) and [README.md](README.md) to reproduce. Local tests use PGlite and subject-specific test users. They do not authenticate to real services or charge money. Server restart resets only ephemeral development data.

- Clean npm ci, npm audit (zero reported vulnerabilities), Deno check, strict TypeScript and ESLint passed.
- Vitest passed 12 tests in two files, including denial of staff actions, module gates, grading, certificates, payment signatures, duplicate settlement, refunds, expiry, renewal, private storage, opt-in peer review and AI access.
- The static build prerenders the homepage and eight sample courses without backend credentials. A local Chromium spot check after font preloading and preserving initial HTML measured LCP of 692 ms (390 px) and 916 ms (1440 px), and CLS of 0 at both widths. These single-run measurements are not field performance or accessibility certification.
- All four Playwright scenarios passed in the final run. The Chromium suite covers 320, 390, 768 and 1280 px home layouts, public navigation, learner access, video progress, cart, staff tools, assessment, submission, grading, PDF download and public verification. An intermittent video resume issue reproduced on two of four reloads. Waiting for canplay instead of loadedmetadata restored the correct timestamp on six consecutive reloads.
- The cloud draft contains the original Git base and tested install and startup instructions. The implementation is present in the workspace and source archive. A fresh clone of the original PDF-only commit does not include it. Publishing the cloud environment and deploying the website are separate from pushing the source to GitHub.

Next work should address the integration and release risks above using disposable staging resources, keeping live payments disabled. Preserve existing functionality and run both local test suites after changes.

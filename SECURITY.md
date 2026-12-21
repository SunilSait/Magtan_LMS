# Security model and release checks

This code has local regression coverage. A commercial launch still requires hosted security and integration testing.

- Keep test accounts and seed data out of production. Dev mode trusts the selected fixture. Run it only inside an isolated workspace.
- Use verified Supabase Auth, narrowly scoped redirect origins, TOTP for staff and exact CORS origins. Service roles belong only in Supabase. Restrict privileged project access and rotate credentials after any suspected exposure.
- Do not expose the app schema or grant direct table access. Test RLS as anon, student, teacher, admin without MFA and admin with MFA. Validate the storage policies on real Supabase. Confirm that revoked and expired access cannot obtain new video links. Previously issued URLs remain valid until expiry.
- The gateway accepts requests without platform JWT verification to receive Razorpay callbacks. The handler checks raw-body HMAC on webhook requests, a scheduler token on reminders and validated Auth access tokens on browser actions. Do not add a new route before authentication without a specific equivalent protection.
- Razorpay test keys only. Never grant access based on a redirect, browser amount, screenshot or checkout callback alone. Confirm capture, replay protection, refund behaviour, charge failures and payment reconciliation with provider fixtures. Have an operator reconcile pending and duplicate orders. Add retry and alerting for receipt delivery before launch.
- Render user text as text. Keep the production CSP under review during staging. Limit accepted files, verify MIME and size at storage, scan uploaded content before release and define deletion/retention procedures. Never put untrusted uploads in the static web root.
- Review rate limits at the project edge in addition to database checks. Enable bot protection for support, email and authentication. Test provider concurrency, AI cost ceilings and prompt safety. Do not include student secrets, unreleased answers or other courses in model prompts.
- Use a separate staging origin and production origin. Confirm no demo.json or privileged values are in release artifacts. Rebuild after catalogue or URL changes. Do not expose the staging instance publicly with test accounts enabled.
- Obtain Indian privacy, consent, refund, accessibility, invoicing and tax review. The included legal pages are draft copy. Approve the certificate signatory and asset rights. Public credential verification, rather than the client-generated PDF, is the authoritative record.
- Run npm audit, npm test, npm run e2e, npm run check:edge and npm run build after updates. Report security issues privately without sharing live data or secrets.

# API guide

## Database requests

Use the Supabase client with its public project key and the signed-in user's access token. Call `supabase.rpc("lms", {action, p})`, where p is a JSON object. Server-side identity comes from auth.uid(). Do not pass a user identity as a substitute. See src/types/index.ts for the response shapes and migration 003 for the operation contract.

| Operation | Payload and result |
|---|---|
| snapshot | Empty object. Returns the caller's catalogue, current user, scoped dashboard and study records. No answer keys, playback secrets or meeting credentials. |
| verify | id is a certificate UUID. Returns the credential's public fields, revocation flag, or null. |
| ticket | email, body. Creates support request. |
| wish, cart | id toggles a course or product. |
| quote | items is a nonempty array of unique product IDs, coupon optional. Returns INR rupees. |
| progress, heartbeat, note, bookmark | id is the lesson. Progress accepts seconds and done. Notes use body. Bookmarks use seconds. |
| begin | id is a quiz. Returns attempt, expires and questions. Resumes an unexpired attempt. |
| finish | id is the attempt UUID. answers maps question IDs to arrays of selected labels or short answers. Read the score from snapshot. |
| submit, grade | Submit uses assignment id and HTTPS url or private file path. Grade uses submission id, marks and body. The optional share flag on submit opts a public project URL into peer review. peer_review takes the submission id and body. It never changes the teacher grade. |
| discuss, review, certificate | course and body for discussions and reviews, optional parent id for a reply, rating for reviews. Certificate only needs course. |
| draft, module, lesson, quiz, assignment, status | See teacher builder forms for field names. Specify course for an existing course, module id for a new lesson. |
| class, schedule, join, replay | Use course plus class id for existing sessions. Join yields an authorised link during the join window. |

A successful mutation usually returns true. Refresh snapshot after writing. Constraint violations should be treated as invalid requests. Raise-exception errors use PostgreSQL P0001. Treat effectful requests as non-retryable unless the operation documents idempotency.

## Supabase Edge gateway

POST JSON to `/functions/v1/gateway/<action>`. Browser calls use the Supabase client with a valid access token. The gateway calls Auth to validate identity and confirmation before user operations. Never forward backend keys from the browser.

| Action | Input | Effect |
|---|---|---|
| order | items, coupon | Creates local and test Razorpay orders. Returns id, public key, provider order ID and paise. |
| verify | id, razorpay_order_id, razorpay_payment_id, razorpay_signature | Verifies HMAC, identity, amount, INR currency and provider capture before atomic settlement. |
| subscribe | items with one matching pass | Creates a provider mandate. No coupon. |
| confirm-subscription | id, razorpay_subscription_id, razorpay_payment_id, razorpay_signature | Checks signed authorization. Access waits for a signed charge event. |
| cancel | id is the caller's subscription ID | Requests cancellation and preserves paid access through expiry. |
| refund | id is a paid order | MFA admin requests a full refund. The verified webhook reconciles access. |
| webhook | Exact Razorpay body, x-razorpay-signature and x-razorpay-event-id | Signature-protected public callback. Store event IDs for reconciliation. |
| video | id is a lesson | Checks unlock status, issues an expiring Bunny embed URL. |
| tutor | course, question | Reserves quota, retrieves course lessons and records the exchange. Active graded attempts receive only a fixed study hint. |
| zoom | course, title, starts with timezone | Authorised staff create a meeting and class entry. |
| reminders | Scheduler bearer token | Sends up to 20 reminders for the next hour to eligible learners and records successful sends. |

In development, Vite handles POST /__demo only for the local fixtures. It is intentionally unauthenticated, ephemeral and unsuitable for deployment. It is never the production API.

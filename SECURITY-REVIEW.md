# Security Review

## Scope

This review covers the application flow and security-sensitive implementation in the React frontend and Laravel API. Findings are based on source inspection; deployment settings and runtime behavior were not independently verified.

## Application Flow

1. The React single-page app initializes the current user through `GET /api/auth/me`; frontend route guards control which pages are shown.
2. The frontend uses cookie-based Sanctum authentication and obtains CSRF state before authenticated requests.
3. Customers register or log in, browse services and availability, and submit individual or grouped bicycle bookings.
4. The API validates booking ownership, service selection, and capacity, then records a booking for review and notifies administrators.
5. An administrator reviews the booking and can create a payment reservation. Customers submit payment proof, which is reviewed before the booking proceeds.
6. Mechanics/admins update repair progress, estimates, parts, and completion. Private booking photos and payment proof are served after ownership or administrator checks.

Frontend route guards are not a substitute for API authorization; sensitive operations must remain protected by backend middleware and ownership checks.

## Findings

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🟠 HIGH | [AuthController.php](BACKEND/app/Http/Controllers/Api/AuthController.php) | 100-106 | Password-reset token/link is included in the API response for `local` or `development` environments. If a deployed environment is configured with either value, a caller who knows an account email may obtain its reset token. | 9/10 |
| 2 | 🟡 MEDIUM | [AuthController.php](BACKEND/app/Http/Controllers/Api/AuthController.php) | 94-107 | Password-reset delivery is incomplete outside local/development: a token is created but no mail is sent, so a production user cannot complete recovery through the intended flow. | 10/10 |
| 3 | 🟡 MEDIUM | [session.php](BACKEND/config/session.php) | 172 | The session cookie `Secure` setting has no source-level default. A deployment that omits `SESSION_SECURE_COOKIE` may emit a cookie without the `Secure` attribute. | 8/10 |

## Recommended Remediation

1. Do not return password-reset tokens or reset URLs in API responses. Deliver reset links through a configured mail provider and use a generic, non-disclosing API response.
2. Complete and verify password-reset mail delivery in staging and production; retain token expiry and one-time-use checks.
3. Set `SESSION_SECURE_COOKIE=true` in HTTPS staging/production environments and confirm the resulting cookie attributes at the deployed edge.

## Safe Owner-Controlled Checks

Run these checks only against an isolated local/test environment or authorized staging environment with test accounts and data:

- Confirm unauthenticated requests are rejected and a customer account cannot access another customer's booking, repair, payment, notification, or private-file records.
- Confirm customer-only and administrator-only API actions reject the wrong role, regardless of what frontend page or route is opened.
- Exercise the documented booking/payment/repair workflow with test data and verify invalid or out-of-order state changes are rejected.
- Confirm password-reset responses do not disclose tokens or links in staging, mail delivery reaches the test mailbox, and expired or already-used links fail.
- Over HTTPS in staging, inspect the session cookie for `Secure`, `HttpOnly`, and the intended `SameSite` setting.
- Run backend tests only with the isolated test database; do not use live customer data.

## Limitations

The review did not verify deployed environment variables, proxy/TLS configuration, mail-provider delivery, or runtime behavior. Test coverage and production configuration should be checked separately.

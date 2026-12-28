# @manacommunityapp/api-sdk

Typed HTTP client for the shared Mana backend. Uses HttpOnly cookie sessions,
CSRF double-submit headers, portal identification and structured errors.

```ts
import { createApiClient, createAuthApi, ManaApiError } from "@manacommunityapp/api-sdk";

const client = createApiClient({
  baseUrl: "/api",
  portal: "vendor",
  onUnauthorized: () => { /* redirect to login */ },
});

const auth = createAuthApi(client);
const me = await auth.getMe();
const orders = await client.get("/commerce/orders", { params: { page: 0 } });
```

## Features

- `credentials: "include"` with `X-Platform: web` and `X-Mana-Portal`.
- `X-XSRF-TOKEN` from the `XSRF-TOKEN` cookie on mutating requests.
- `X-Request-Id` correlation header (injectable generator for tests).
- Unwraps `{ success, data }` envelopes; `204` returns `undefined`.
- `ManaApiError` exposes `status`, `code`, `details`, `correlationId`,
  `isNetworkError`, `isUnauthorized`, `isForbidden`, `isRetryable`.
- Renews an expired session in the background and sends the request again.
  `onUnauthorized` runs only when the session has really ended.
- `createAuthApi` covers login/logout/refresh/public-key/me/communities/switch.

Paths are relative to `baseUrl` (default `/api`), so call `"/orders"` rather
than `"/api/orders"`. The SDK provides resident marketplace, vendor commerce,
visitor gate, staff parcel, and service-provider profile, offering, request, and
work-order operations.
The staff parcel projection excludes collection OTPs. Add additional domain APIs per portal (or generated OpenAPI
clients) on top of this core client rather than duplicating transport logic.

Unified payments: use `createUnifiedPaymentApi` for server checkout options, reference-scoped payment history, idempotent order creation and server verification. Payment amounts and final outcomes are authoritative only on the backend.

/**
 * Shared API base defaults (isomorphic, safe for client and server bundles).
 * Browser BASE resolution lives in lib/api/http.ts. RSC and BFF upstream live in lib/server/apiBase.ts.
 */

// Direct gateway default for server-side fetches when INTERNAL_API_URL is unset.
// Matches local Spring Cloud Gateway on :8082 with the /api/v1 prefix.
export const DEFAULT_GATEWAY = 'http://localhost:8082/api/v1'

// Same-origin BFF path for the browser. Next Route Handlers proxy to the gateway.
// Keeps the HttpOnly jwt cookie on this origin. Browser JS never reads the token.
export const DEFAULT_CLIENT_BFF = '/api/v1'

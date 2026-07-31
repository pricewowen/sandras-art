// Auth package barrel: browser session helpers, Edge role decode, and API 401 handling.
// Browser never reads the JWT from document.cookie. Session UI uses /api/auth/session.
export * from './auth'
export * from './authEdge'
export * from './authApiError'

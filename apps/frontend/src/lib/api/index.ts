// Gateway client barrel for the Next.js browser app. All hops go through BASE, not microservices directly.
// Split by domain: http (shared fetch/error plumbing), artworks, auth, commissions, orders,
// adminUsers, ai (admin AI drafts), studioSettings (AI + Instagram vault panels).
export * from './http'
export * from './artworks'
export * from './auth'
export * from './commissions'
export * from './orders'
export * from './adminUsers'
export * from './ai'
export * from './studioSettings'

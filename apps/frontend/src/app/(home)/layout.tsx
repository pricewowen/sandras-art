/**
 * Route-group layout for the marketing home at /.
 * Pass-through only. Root layout already supplies header, footer, and auth modal.
 * Kept so home-specific metadata or chrome can land here later without moving page.tsx.
 */
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  // VideoHeroMedia sets video.preload to auto. Avoid link as video which Chrome does not support.
  return children
}

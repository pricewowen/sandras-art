export default function HomeLayout({ children }: { children: React.ReactNode }) {
  // Pass-through route group layout for the marketing home.
  // VideoHeroMedia sets video.preload to auto. Avoid link as video which Chrome does not support.
  return children
}

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  // VideoHeroMedia sets video.preload to auto. Avoid link as video which Chrome does not support.
  return children
}

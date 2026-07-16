export default function HomeLayout({ children }: { children: React.ReactNode }) {
  // VideoHeroMedia sets video.preload = 'auto' — avoid <link as="video"> (unsupported in Chrome).
  return children
}

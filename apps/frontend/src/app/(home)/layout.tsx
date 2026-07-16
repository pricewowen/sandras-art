export default function HomeLayout({ children }: { children: React.ReactNode }) {
  // Preload the hero loop so VideoHeroMedia can attach without a cold fetch.
  return (
    <>
      <link rel="preload" href="/videos/hero/hero-home-loop.mp4" as="video" type="video/mp4" />
      {children}
    </>
  )
}

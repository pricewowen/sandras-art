export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <link rel="preload" href="/videos/hero/hero-home-loop.mp4" as="video" type="video/mp4" />
      {children}
    </>
  )
}

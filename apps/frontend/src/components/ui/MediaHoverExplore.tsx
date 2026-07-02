function ExploreArrow() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
      className="media-hover__explore-arrow"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  )
}

interface MediaHoverExploreProps {
  label: string
  className?: string
}

export default function MediaHoverExplore({ label, className }: MediaHoverExploreProps) {
  return (
    <span className={['media-hover__explore', className].filter(Boolean).join(' ')} aria-hidden="true">
      <span>{label}</span>
      <ExploreArrow />
    </span>
  )
}

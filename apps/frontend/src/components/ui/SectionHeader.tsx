interface SectionHeaderProps {
  eyebrow?: string
  title: string
  description?: string
  className?: string
  titleAs?: 'h1' | 'h2'
}

export default function SectionHeader({
  eyebrow,
  title,
  description,
  className = '',
  titleAs: TitleTag = 'h2',
}: SectionHeaderProps) {
  return (
    <header className={`section-header ${className}`.trim()}>
      {eyebrow ? <p className="subheading">{eyebrow}</p> : null}
      <TitleTag className="section-header__title font-display text-3xl">{title}</TitleTag>
      {description ? <p className="section-header__description">{description}</p> : null}
    </header>
  )
}

interface ArtworkListingMetaProps {
  title: string
  medium?: string
  dimensions?: string
  priceLabel?: string
  sold?: boolean
  /** Portfolio: full created date, e.g. March 15, 2024 */
  dateLabel?: string
  category?: string
  listing: 'shop' | 'portfolio'
  className?: string
}

export default function ArtworkListingMeta({
  title,
  medium,
  dimensions,
  priceLabel,
  sold = false,
  dateLabel,
  category,
  listing,
  className = '',
}: ArtworkListingMetaProps) {
  const rootClass = `artwork-listing-meta artwork-listing-meta--${listing}${
    className ? ` ${className}` : ''
  }`.trim()

  if (listing === 'shop') {
    return (
      <div className={rootClass}>
        {priceLabel ? (
          <p
            className={`artwork-listing-meta__price artwork-listing-meta__price--hero${
              sold ? ' artwork-listing-meta__price--sold' : ''
            }`}
          >
            {priceLabel}
          </p>
        ) : null}

        <h3 className="artwork-listing-meta__title font-display">{medium || title}</h3>

        <div className="artwork-listing-meta__summary">
          <span className="artwork-listing-meta__name font-display">{title}</span>
          {dimensions ? (
            <>
              <span className="artwork-listing-meta__divider" aria-hidden="true" />
              <span className="artwork-listing-meta__meta-item">{dimensions}</span>
            </>
          ) : null}
          {category ? (
            <>
              <span className="artwork-listing-meta__divider" aria-hidden="true" />
              <span className="artwork-listing-meta__meta-item">{category}</span>
            </>
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <div className={rootClass}>
      <h3 className="artwork-listing-meta__title font-display">{title}</h3>

        {priceLabel ? (
            <p
                className={`artwork-listing-meta__price${
                    sold ? ' artwork-listing-meta__price--sold' : ''
                }`}
            >
                {priceLabel}
            </p>
        ) : null}

      <div className="artwork-listing-meta__specs">
        {medium ? (
          <span className="artwork-listing-meta__spec artwork-listing-meta__spec--truncate">
            {medium}
          </span>
        ) : null}
        {medium && dimensions ? (
          <span className="artwork-listing-meta__divider" aria-hidden="true" />
        ) : null}
        {dimensions ? (
          <span className="artwork-listing-meta__spec artwork-listing-meta__spec--fixed">
            {dimensions}
          </span>
        ) : null}
      </div>

      <div className="artwork-listing-meta__summary">
        {dateLabel ? (
          <span className="artwork-listing-meta__meta-item">{dateLabel}</span>
        ) : null}
        {dateLabel && category ? (
          <span className="artwork-listing-meta__divider" aria-hidden="true" />
        ) : null}
        {category ? (
          <span className="artwork-listing-meta__meta-item">{category}</span>
        ) : null}
      </div>
    </div>
  )
}

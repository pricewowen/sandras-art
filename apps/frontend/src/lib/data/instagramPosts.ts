// Discriminated union for each Instagram media type shown on the homepage feed.
export type InstagramImageSlide = {
  src: string
  alt: string
}

/** Live Instagram Graph post mapped for the homepage feed. */
export type InstagramPost =
  | {
      id: string
      type: 'image'
      image: string
      alt: string
      timeAgo: string
      permalink: string
    }
  | {
      id: string
      type: 'carousel'
      slides: InstagramImageSlide[]
      timeAgo: string
      permalink: string
    }
  | {
      id: string
      type: 'video'
      video: string
      poster: string
      alt: string
      timeAgo: string
      permalink: string
    }

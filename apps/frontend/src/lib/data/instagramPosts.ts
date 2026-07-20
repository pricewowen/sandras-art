export type InstagramImageSlide = {
  src: string
  alt: string
}

export type InstagramPost =
  | {
      id: string
      type: 'image'
      image: string
      alt: string
      timeAgo: string
    }
  | {
      id: string
      type: 'carousel'
      slides: InstagramImageSlide[]
      timeAgo: string
    }
  | {
      id: string
      type: 'video'
      video: string
      poster: string
      alt: string
      timeAgo: string
    }

/**
 * EXCEPTION: curated studio Instagram-style feed for the homepage.
 * These are local workshop assets + relative timestamps, not a live Instagram API
 * and not product/catalog data. Allowed until a real IG integration is wired.
 * Do not use this pattern for artwork descriptions, contact facts, or empty API fields.
 */
export const instagramPosts: InstagramPost[] = [
  {
    id: '1',
    type: 'image',
    image: '/images/instagram/ig-workshop-01-sorting.png',
    alt: 'Sorting wood slices on the workbench',
    timeAgo: '2 days ago',
  },
  {
    id: '2',
    type: 'image',
    image: '/images/instagram/ig-workshop-02-clamping.png',
    alt: 'Clamping slices during assembly',
    timeAgo: '4 days ago',
  },
  {
    id: '3',
    type: 'carousel',
    slides: [
      {
        src: '/images/instagram/ig-workshop-07-glue-prep.png',
        alt: 'Glue and tools laid out on the bench',
      },
      {
        src: '/images/instagram/ig-workshop-08-gluing.png',
        alt: 'Spreading adhesive on a backing board',
      },
    ],
    timeAgo: '1 week ago',
  },
  {
    id: '4',
    type: 'image',
    image: '/images/instagram/ig-workshop-03-tools-wall.png',
    alt: 'Tools on the workshop pegboard',
    timeAgo: '1 week ago',
  },
  {
    id: '5',
    type: 'video',
    video: '/videos/instagram/workshop-loop-v2.mp4',
    poster: '/images/instagram/ig-workshop-05-storage-bins.png',
    alt: 'Workshop video of sanding in the studio',
    timeAgo: '2 weeks ago',
  },
  {
    id: '6',
    type: 'image',
    image: '/images/instagram/ig-workshop-05-storage-bins.png',
    alt: 'Wood slices stored in workshop bins',
    timeAgo: '2 weeks ago',
  },
  {
    id: '7',
    type: 'carousel',
    slides: [
      {
        src: '/images/instagram/ig-workshop-09-cleanup.png',
        alt: 'Cleaning sawdust off the workbench',
      },
      {
        src: '/images/instagram/ig-workshop-10-window-light.png',
        alt: 'Afternoon light in the workshop',
      },
    ],
    timeAgo: '3 weeks ago',
  },
  {
    id: '8',
    type: 'carousel',
    slides: [
      {
        src: '/images/instagram/ig-workshop-06-measuring.png',
        alt: 'Measuring and marking wood on the bench',
      },
      {
        src: '/images/instagram/ig-workshop-04-sanding.png',
        alt: 'Sanding a panel on the workbench',
      },
    ],
    timeAgo: '3 weeks ago',
  },
]

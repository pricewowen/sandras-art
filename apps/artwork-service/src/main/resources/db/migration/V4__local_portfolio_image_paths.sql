-- V4: Point seed artwork images to local frontend static paths (public/images/portfolio)
-- Production uploads still use Azure Blob URLs; this migration only replaces V2 seed blob placeholders.

UPDATE artwork_images
SET image_url = '/images/portfolio/boreal-wall-panel.png'
WHERE image_url = 'https://sandrasartdev.blob.core.windows.net/artworks/forest-at-dusk-main.jpg';

UPDATE artwork_images
SET image_url = '/images/portfolio/canopy-wall-panel.png'
WHERE image_url = 'https://sandrasartdev.blob.core.windows.net/artworks/forest-at-dusk-detail.jpg';

UPDATE artwork_images
SET image_url = '/images/portfolio/lodge-dining-table.png'
WHERE image_url = 'https://sandrasartdev.blob.core.windows.net/artworks/river-table-no3-main.jpg';

UPDATE artwork_images
SET image_url = '/images/portfolio/summit-wall-panel.png'
WHERE image_url = 'https://sandrasartdev.blob.core.windows.net/artworks/mountain-range-commission-main.jpg';

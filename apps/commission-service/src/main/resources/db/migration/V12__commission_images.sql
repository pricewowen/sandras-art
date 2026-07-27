-- V12: Customer reference images (Azure references container URLs).
-- Seed about 75 percent of existing requests with 1 to 3 shared demo blobs under folder 0/.

CREATE TABLE commission_images (
    id                  BIGSERIAL PRIMARY KEY,
    commission_id       BIGINT       NOT NULL REFERENCES commission_requests (id) ON DELETE CASCADE,
    image_url           VARCHAR(1024) NOT NULL,
    original_filename   VARCHAR(255),
    sort_order          INTEGER      NOT NULL DEFAULT 0,
    date_created        TIMESTAMP    NOT NULL DEFAULT now()
);

CREATE INDEX idx_commission_images_commission_id ON commission_images (commission_id);

-- Shared demo blob URLs and filenames for seed rows
WITH seed_urls AS (
    SELECT *
    FROM (
        VALUES
            (0, 'https://sandraartdevstorage.blob.core.windows.net/references/0/36744b06-3fed-46c7-8428-5cc271501910.png',
             'commission-reference-01-river-table.png'),
            (1, 'https://sandraartdevstorage.blob.core.windows.net/references/0/c2d40936-5ef0-4f8d-83b5-9091aa4f294c.png',
             'commission-reference-02-round-mosaic.png'),
            (2, 'https://sandraartdevstorage.blob.core.windows.net/references/0/86a64bcf-1c72-402a-99dc-04e6dc375c96.png',
             'commission-reference-03-vertical-wall.png')
    ) AS t(ord, url, filename)
),
-- Skip every 4th request. Assign 1, 2, or 3 images by id modulo 3
targets AS (
    SELECT
        id,
        CASE (id % 3)
            WHEN 0 THEN 3
            WHEN 1 THEN 1
            ELSE 2
        END AS image_count
    FROM commission_requests
    WHERE id % 4 <> 0
)
INSERT INTO commission_images (commission_id, image_url, original_filename, sort_order)
SELECT t.id, s.url, s.filename, s.ord
FROM targets t
JOIN seed_urls s ON s.ord < t.image_count;

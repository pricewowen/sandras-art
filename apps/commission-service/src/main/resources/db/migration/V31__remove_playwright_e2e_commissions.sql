-- V31: Remove commission inbox rows created by Playwright commission-reference-upload.
-- Images cascade via commission_images.commission_id ON DELETE CASCADE.

DELETE FROM commission_requests
WHERE description = 'E2E smoke: commission with one reference photo.'
   OR email ~ '^qa_ref_[0-9]+@example\.com$';

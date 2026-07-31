import { FieldLimits } from '@/lib/validation/fieldLimits'

// Accept string used by file inputs for PNG and JPEG uploads.
// Keep in sync with the MIME and extension checks inside validateImageFiles.
export const IMAGE_ACCEPT = '.png,.jpg,.jpeg,image/png,image/jpeg'

// Central limits object so commission and artwork forms stay aligned.
// All numeric caps come from FieldLimits so UI and API stay in sync.
const imageUploadLimits = {
  maxFiles: FieldLimits.attachments,
  maxBytes: FieldLimits.imageMaxBytes,
  minWidth: FieldLimits.imageMinWidth,
  minHeight: FieldLimits.imageMinHeight,
  maxWidth: FieldLimits.imageMaxWidth,
  maxHeight: FieldLimits.imageMaxHeight,
} as const

// Short hint string shown under upload controls in both forms.
export function imageSizeHint(): string {
  return `PNG or JPEG · ${imageUploadLimits.minWidth}×${imageUploadLimits.minHeight} to ${imageUploadLimits.maxWidth}×${imageUploadLimits.maxHeight}`
}

// True when either orientation fits inside the max pixel box.
// Landscape and portrait both pass if one side pairing fits the 1920 by 1080 box.
function fitsMaxBox(width: number, height: number): boolean {
  return (
    (width <= imageUploadLimits.maxWidth && height <= imageUploadLimits.maxHeight) ||
    (width <= imageUploadLimits.maxHeight && height <= imageUploadLimits.maxWidth)
  )
}

// True when either orientation meets the minimum pixel box.
// Same swap logic as fitsMaxBox so rotated phone photos are not rejected wrongly.
function meetsMinBox(width: number, height: number): boolean {
  return (
    (width >= imageUploadLimits.minWidth && height >= imageUploadLimits.minHeight) ||
    (width >= imageUploadLimits.minHeight && height >= imageUploadLimits.minWidth)
  )
}

// Read pixel dimensions from a File using createImageBitmap or Image fallback.
// Returns null when decode fails so callers can soft-fail with a clear message.
function readImageSize(
  file: File,
): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    // Prefer createImageBitmap when available for faster decode.
    if (typeof createImageBitmap === 'function') {
      createImageBitmap(file)
        .then((bitmap) => {
          const size = { width: bitmap.width, height: bitmap.height }
          // Close the bitmap promptly to free GPU memory in long upload batches.
          bitmap.close()
          resolve(size)
        })
        .catch(() => resolve(null))
      return
    }
    // Fallback path for browsers without createImageBitmap.
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      const size = { width: image.naturalWidth, height: image.naturalHeight }
      URL.revokeObjectURL(url)
      resolve(size)
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      // Soft-fail. Caller turns null into a user-facing read error.
      resolve(null)
    }
    image.src = url
  })
}

// Validate a batch of new files plus any images already on the record.
// Runs inside artwork and commission validators before multipart upload to the API.
export async function validateImageFiles(
  files: File[],
  existingCount = 0,
  options?: { maxFiles?: number; minFiles?: number },
): Promise<string | undefined> {
  // existingCount plus new files must stay under the attachment cap.
  const maxFiles = options?.maxFiles ?? imageUploadLimits.maxFiles
  // minFiles defaults to 0 so commission references stay optional.
  const minFiles = options?.minFiles ?? 0
  const total = existingCount + files.length
  if (total < minFiles) {
    return minFiles === 1
      ? 'Add at least one image.'
      : `Add at least ${minFiles} images.`
  }
  if (total > maxFiles) {
    return `You can upload up to ${maxFiles} images.`
  }
  for (const file of files) {
    const name = file.name.toLowerCase()
    // Accept by MIME type or by file extension when type is missing.
    const typeOk =
      file.type === 'image/png' ||
      file.type === 'image/jpeg' ||
      file.type === 'image/jpg' ||
      /\.(png|jpe?g)$/.test(name)
    if (!typeOk) return 'Images must be PNG or JPEG.'
    // Byte cap mirrors FieldLimits.imageMaxBytes (10 MB).
    if (file.size > imageUploadLimits.maxBytes) {
      return 'Each image must be 10 MB or smaller.'
    }
    const size = await readImageSize(file)
    // Unreadable files fail closed so corrupt uploads never reach the API.
    if (!size || size.width < 1 || size.height < 1) {
      return 'Could not read one of the images. Try another PNG or JPEG.'
    }
    if (!meetsMinBox(size.width, size.height)) {
      return `Each image must be at least ${imageUploadLimits.minWidth}×${imageUploadLimits.minHeight} pixels.`
    }
    if (!fitsMaxBox(size.width, size.height)) {
      return `Each image must fit within ${imageUploadLimits.maxWidth}×${imageUploadLimits.maxHeight} pixels.`
    }
  }
  // Undefined means every file in the batch passed.
  return undefined
}

import { FieldLimits } from '@/lib/validation/fieldLimits'

export const IMAGE_ACCEPT = '.png,.jpg,.jpeg,image/png,image/jpeg'

export const imageUploadLimits = {
  maxFiles: FieldLimits.attachments,
  maxBytes: FieldLimits.imageMaxBytes,
  minWidth: FieldLimits.imageMinWidth,
  minHeight: FieldLimits.imageMinHeight,
  maxWidth: FieldLimits.imageMaxWidth,
  maxHeight: FieldLimits.imageMaxHeight,
} as const

export function imageSizeHint(): string {
  return `PNG or JPEG · ${imageUploadLimits.minWidth}×${imageUploadLimits.minHeight} to ${imageUploadLimits.maxWidth}×${imageUploadLimits.maxHeight}`
}

function fitsMaxBox(width: number, height: number): boolean {
  return (
    (width <= imageUploadLimits.maxWidth && height <= imageUploadLimits.maxHeight) ||
    (width <= imageUploadLimits.maxHeight && height <= imageUploadLimits.maxWidth)
  )
}

function meetsMinBox(width: number, height: number): boolean {
  return (
    (width >= imageUploadLimits.minWidth && height >= imageUploadLimits.minHeight) ||
    (width >= imageUploadLimits.minHeight && height >= imageUploadLimits.minWidth)
  )
}

export function readImageSize(
  file: File,
): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    if (typeof createImageBitmap === 'function') {
      createImageBitmap(file)
        .then((bitmap) => {
          const size = { width: bitmap.width, height: bitmap.height }
          bitmap.close()
          resolve(size)
        })
        .catch(() => resolve(null))
      return
    }
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      const size = { width: image.naturalWidth, height: image.naturalHeight }
      URL.revokeObjectURL(url)
      resolve(size)
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      resolve(null)
    }
    image.src = url
  })
}

export async function validateImageFiles(
  files: File[],
  existingCount = 0,
): Promise<string | undefined> {
  if (existingCount + files.length > imageUploadLimits.maxFiles) {
    return `You can upload up to ${imageUploadLimits.maxFiles} images.`
  }
  for (const file of files) {
    const name = file.name.toLowerCase()
    const typeOk =
      file.type === 'image/png' ||
      file.type === 'image/jpeg' ||
      file.type === 'image/jpg' ||
      /\.(png|jpe?g)$/.test(name)
    if (!typeOk) return 'Images must be PNG or JPEG.'
    if (file.size > imageUploadLimits.maxBytes) {
      return 'Each image must be 10 MB or smaller.'
    }
    const size = await readImageSize(file)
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
  return undefined
}

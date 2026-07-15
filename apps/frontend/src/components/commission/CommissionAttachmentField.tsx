'use client'

import ArtworkMediaField, {
  type ArtworkMediaSlot,
} from '@/components/admin/ArtworkMediaField'
import { commissionFieldMaxLength } from '@/lib/validation/commission'
import { useMemo } from 'react'

type CommissionAttachmentFieldProps = {
  files: File[]
  onFilesChange: (files: File[]) => void
  error?: string
  disabled?: boolean
  maxFiles?: number
  inputId?: string
}

/** Commission reference photos — ArtworkMediaField in references mode (no reorder). */
export default function CommissionAttachmentField({
  files,
  onFilesChange,
  error,
  disabled = false,
  maxFiles = commissionFieldMaxLength.attachments,
  inputId,
}: CommissionAttachmentFieldProps) {
  const slots: ArtworkMediaSlot[] = useMemo(
    () =>
      files.map((file, index) => ({
        key: `ref-${file.name}-${file.size}-${file.lastModified}-${index}`,
        kind: 'file' as const,
        file,
      })),
    [files],
  )

  return (
    <ArtworkMediaField
      variant="references"
      slots={slots}
      onSlotsChange={(next) => {
        onFilesChange(
          next
            .filter((slot): slot is Extract<ArtworkMediaSlot, { kind: 'file' }> =>
              slot.kind === 'file',
            )
            .map((slot) => slot.file),
        )
      }}
      error={error}
      disabled={disabled}
      maxFiles={maxFiles}
      inputId={inputId}
      inputName="attachments"
    />
  )
}

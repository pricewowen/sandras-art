'use client'

// Reference photo picker for the commission brief step.
// Data hop: File[] stay local then uploadCommissionImages after submitCommission returns id and token.
import ArtworkMediaField, {
  type ArtworkMediaSlot,
} from '@/components/admin/ArtworkMediaField'
import { commissionFieldMaxLength } from '@/lib/validation/commission'
import { useMemo } from 'react'

type CommissionAttachmentFieldProps = {
  // Raw File objects upload after submitCommission returns an id and token.
  files: File[]
  onFilesChange: (files: File[]) => void
  error?: string
  disabled?: boolean
  maxFiles?: number
  inputId?: string
}

// Commission reference photos. ArtworkMediaField in references mode with no reorder.
export default function CommissionAttachmentField({
  files,
  onFilesChange,
  error,
  disabled = false,
  maxFiles = commissionFieldMaxLength.attachments,
  inputId,
}: CommissionAttachmentFieldProps) {
  // Parent keeps File[]. Slots match the media field shape for previews and remove.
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
        // Convert slots back to File[] for uploadCommissionImages after submit.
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

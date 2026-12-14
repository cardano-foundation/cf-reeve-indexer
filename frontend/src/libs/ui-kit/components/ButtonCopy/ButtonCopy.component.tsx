import { CloseCircle, Copy, TickCircle } from 'iconsax-react'
import { useEffect, useState } from 'react'

import { useTranslations } from 'libs/translations/hooks/useTranslations.ts'
import { Tooltip } from 'libs/ui-kit/components/Tooltip/Tooltip.component.tsx'

import { COPY_RESET_DELAY } from './ButtonCopy.consts'
import { ButtonCopyStyled } from './ButtonCopy.styles'
import type { ButtonCopyProps, CopyState } from './ButtonCopy.types'

export const ButtonCopy = ({ label, value }: ButtonCopyProps) => {
  const { t } = useTranslations()
  const [copyState, setCopyState] = useState<CopyState>('idle')

  useEffect(() => {
    if (copyState === 'idle') return

    const timeoutId = window.setTimeout(() => setCopyState('idle'), COPY_RESET_DELAY)

    return () => window.clearTimeout(timeoutId)
  }, [copyState])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
  }

  const copyLabel = t({ id: 'copyValue' }, { label })
  const tooltipTitle = copyState === 'copied' ? t({ id: 'copied' }) : copyState === 'failed' ? t({ id: 'copyFailed' }) : copyLabel

  return (
    <Tooltip title={tooltipTitle} disableTouchListener>
      <ButtonCopyStyled aria-label={tooltipTitle} onClick={() => void handleCopy()}>
        {copyState === 'copied' ? (
          <TickCircle size={20} variant="Outline" />
        ) : copyState === 'failed' ? (
          <CloseCircle size={20} variant="Outline" />
        ) : (
          <Copy size={20} variant="Outline" />
        )}
      </ButtonCopyStyled>
    </Tooltip>
  )
}

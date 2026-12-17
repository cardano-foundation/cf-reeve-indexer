import { Copy, TickCircle } from 'iconsax-react'
import { useEffect, useState } from 'react'

import { ButtonSecondary } from 'features/common'
import { useTranslations } from 'libs/translations/hooks/useTranslations.ts'
import { COPY_RESET_DELAY } from 'libs/ui-kit/components/ButtonCopy/ButtonCopy.consts'
import type { CopyState } from 'libs/ui-kit/components/ButtonCopy/ButtonCopy.types'
import { EmptyStatePage } from 'libs/ui-kit/components/EmptyStatePage/EmptyStatePage.component'

export const TransactionsSmallScreen = () => {
  const { t } = useTranslations()
  const [copyState, setCopyState] = useState<CopyState>('idle')

  useEffect(() => {
    if (copyState === 'idle') return

    const timeoutId = window.setTimeout(() => setCopyState('idle'), COPY_RESET_DELAY)

    return () => window.clearTimeout(timeoutId)
  }, [copyState])

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
  }

  return (
    <EmptyStatePage
      message={t({ id: 'publicTransactionsSmallScreenMessage' })}
      hint={t({ id: 'publicTransactionsSmallScreenHint' })}
      action={
        <ButtonSecondary
          startIcon={copyState === 'copied' ? <TickCircle size={20} variant="Outline" /> : <Copy size={20} variant="Outline" />}
          onClick={() => void handleCopyLink()}
        >
          {copyState === 'copied' ? t({ id: 'copied' }) : copyState === 'failed' ? t({ id: 'copyFailed' }) : t({ id: 'publicTransactionsCopyLink' })}
        </ButtonSecondary>
      }
    />
  )
}

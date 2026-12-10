import Link from '@mui/material/Link'
import { ExportSquare } from 'iconsax-react'

import { useTranslations } from 'libs/translations/hooks/useTranslations.ts'
import { Tooltip } from 'libs/ui-kit/components/Tooltip/Tooltip.component.tsx'
import { touchTargetStyles } from 'libs/ui-kit/theme/components.ts'

import { EXPLORER_TX_URL } from './LinkExplorer.consts'
import type { LinkExplorerProps } from './LinkExplorer.types'

export const LinkExplorer = ({ value }: LinkExplorerProps) => {
  const { t } = useTranslations()

  return (
    <Tooltip title={t({ id: 'openInExplorer' })} disableTouchListener>
      <Link
        aria-label={t({ id: 'openInExplorer' })}
        borderRadius="50%"
        color="inherit"
        display="flex"
        href={`${EXPLORER_TX_URL}${encodeURIComponent(value)}`}
        p={0.5}
        position="relative"
        rel="noreferrer"
        target="_blank"
        sx={touchTargetStyles}
      >
        <ExportSquare size={20} variant="Outline" />
      </Link>
    </Tooltip>
  )
}

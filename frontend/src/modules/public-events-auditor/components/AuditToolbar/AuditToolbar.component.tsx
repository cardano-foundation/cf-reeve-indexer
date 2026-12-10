import { useTheme } from '@mui/material'
import Box from '@mui/material/Box'

import { DRAWER_TYPES } from 'consts'
import { ICONSAX_NAMES, IconsaxIcon } from 'features/iconsax'
import { Badge } from 'features/mui/base'
import { useLayoutPublicContext } from 'libs/layout-kit/layout-public/hooks/useLayoutPublicContext.ts'
import { useTranslations } from 'libs/translations/hooks/useTranslations.ts'
import { ButtonSecondary } from 'libs/ui-kit/components/ButtonSecondary/ButtonSecondary.component.tsx'
import { Chip } from 'libs/ui-kit/components/Chip/Chip.component.tsx'
import { DataGridContainer } from 'libs/ui-kit/components/DataGrid/DataGridContainer.component.tsx'
import { formatAuditDate } from 'modules/public-events-auditor/utils/format.ts'

import type { AuditToolbarProps } from './AuditToolbar.types'

export const AuditToolbar = ({ hasFiltersSelected, lastEventDate, onViewAllEvents }: AuditToolbarProps) => {
  const { t } = useTranslations()
  const theme = useTheme()
  const { handleDrawerOpen } = useLayoutPublicContext()

  return (
    <Box
      mt={{ xs: -2, sm: -1 }}
      position="sticky"
      pb={2}
      pt={2}
      top={0}
      zIndex="appBar"
      sx={{ background: `linear-gradient(${theme.palette.background.paper} calc(100% - ${theme.spacing(1)}), transparent)` }}
    >
      <DataGridContainer>
        <DataGridContainer.Toolbar>
          <Box display="flex" gap={1} justifyContent="space-between" width="100%">
            <Badge color="success" variant="dot" invisible={!hasFiltersSelected}>
              <ButtonSecondary
                value={DRAWER_TYPES.FILTERS}
                startIcon={<IconsaxIcon name={ICONSAX_NAMES.SORT} size={24} variant="Outline" />}
                onClick={(event) => handleDrawerOpen(event, DRAWER_TYPES.FILTERS)}
              >
                {t({ id: 'filters' })}
              </ButtonSecondary>
            </Badge>
            <ButtonSecondary onClick={onViewAllEvents}>{t({ id: 'auditViewAllEvents' })}</ButtonSecondary>
          </Box>
        </DataGridContainer.Toolbar>
      </DataGridContainer>
      {lastEventDate && (
        <Box display="flex" mt={2}>
          <Chip color="info" label={t({ id: 'auditLastUpdated' }, { date: formatAuditDate(lastEventDate) })} />
        </Box>
      )}
    </Box>
  )
}

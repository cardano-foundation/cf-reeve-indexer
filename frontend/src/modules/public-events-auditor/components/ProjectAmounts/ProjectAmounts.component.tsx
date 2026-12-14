import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

import { useTranslations } from 'libs/translations/hooks/useTranslations.ts'
import { DetailSectionRow } from 'libs/ui-kit/components/DetailSection/DetailSection.component.tsx'
import { colors } from 'libs/ui-kit/theme/colors.ts'
import { UtilisationBar } from 'modules/public-events-auditor/components/UtilisationBar/UtilisationBar.component.tsx'
import { formatAuditAmount } from 'modules/public-events-auditor/utils/format.ts'

import type { ProjectAmountsProps } from './ProjectAmounts.types'

export const ProjectAmounts = ({ allocated, refunded, spent, currency, hasUtilisation = true }: ProjectAmountsProps) => {
  const { t } = useTranslations()

  return (
    <Box display="flex" flexDirection="column" gap={1}>
      <Box display="flex" flexDirection="column" gap={0.5}>
        <DetailSectionRow label={t({ id: 'auditFunding' })} value={formatAuditAmount(allocated, currency)} />
        <DetailSectionRow label={t({ id: 'auditSpent' })} value={formatAuditAmount(spent, currency)} />
        <DetailSectionRow label={t({ id: 'auditRemaining' })} value={formatAuditAmount(Math.max(allocated - spent, 0), currency)} />
        {refunded > 0 && <DetailSectionRow label={t({ id: 'auditTotalRefunded' })} value={formatAuditAmount(refunded, currency)} />}
      </Box>
      {hasUtilisation && <UtilisationBar allocated={allocated} spent={spent} />}
      {!hasUtilisation && spent > allocated && (
        <Typography color={colors.red[500]} variant="caption">
          {t({ id: 'auditSpendingExceedsFunding' })}
        </Typography>
      )}
    </Box>
  )
}

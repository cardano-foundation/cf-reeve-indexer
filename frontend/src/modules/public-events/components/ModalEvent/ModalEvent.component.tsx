import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Fragment } from 'react'

import { Modal } from 'features/common'
import { useMediaQueries } from 'hooks'
import { truncateHash } from 'libs/documents-kit/utils/format.ts'
import { useTranslations } from 'libs/translations/hooks/useTranslations.ts'
import { ButtonCopy } from 'libs/ui-kit/components/ButtonCopy/ButtonCopy.component.tsx'
import { DetailRow } from 'libs/ui-kit/components/DetailRow/DetailRow.component.tsx'
import { DetailSectionRow } from 'libs/ui-kit/components/DetailSection/DetailSection.component.tsx'
import { DetailSectionHeaderStyled, DetailSectionStyled } from 'libs/ui-kit/components/DetailSection/DetailSection.styles.tsx'
import { LinkExplorer } from 'libs/ui-kit/components/LinkExplorer/LinkExplorer.component.tsx'
import { ModalFullScreenContentStyled } from 'libs/ui-kit/components/ModalFullScreen/ModalFullScreen.styles.tsx'
import { Tooltip } from 'libs/ui-kit/components/Tooltip/Tooltip.component.tsx'
import { formatEventAmount, formatEventDate, formatEventType } from 'modules/public-events/utils/format.ts'

import type { EventDetailField, ModalEventProps } from './ModalEvent.types'

export const ModalEvent = ({ event, isOpen, onClose }: ModalEventProps) => {
  const { t } = useTranslations()
  const { isMobile } = useMediaQueries()

  const fields: EventDetailField[] = [
    { label: t({ id: 'eventDate' }), value: formatEventDate(event.date) },
    { label: t({ id: 'amountRcy' }), value: formatEventAmount(event.totalAmount, event.currencyCustCode) },
    { label: t({ id: 'fundingEntity' }), value: event.fundingEntity },
    { label: t({ id: 'fundingId' }), value: event.fundingId },
    { label: t({ id: 'fundingTransaction' }), value: event.fundingTx, type: 'transaction' },
    { label: t({ id: 'spendingCategory' }), value: event.spendingCategory },
    { label: t({ id: 'vendor' }), value: event.vendor },
    { label: t({ id: 'amountFcy' }), value: formatEventAmount(event.amountFcy, event.currencyFcyCustCode) },
    { label: t({ id: 'exchangeRate' }), value: event.fxRate },
    { label: t({ id: 'blockchainHash' }), value: event.txHash, type: 'transaction' },
    { label: t({ id: 'documentHash' }), value: event.hash, type: 'hash' },
    { label: t({ id: 'notes' }), value: event.notes }
  ]

  const allocations = event.allocations.flatMap((allocation) =>
    allocation.milestones.map((milestone) => ({ allocation, milestone, key: `${allocation.projectId}-${milestone.milestoneId}` }))
  )

  return (
    <Modal aria-labelledby="modal-event-title" fullScreen={isMobile} isOpen={isOpen} onClose={onClose}>
      <Modal.Header id="modal-event-title" backButtonLabel={isMobile ? t({ id: 'back' }) : undefined} hasCloseButton={!isMobile}>
        {t({ id: 'eventDetailsTitle' })}
      </Modal.Header>
      <ModalFullScreenContentStyled>
        <Box display="flex" flexDirection="column" gap={3}>
          <DetailSectionStyled display="flex" flexDirection="column" gap={2} p={{ xs: 2, sm: 3 }}>
            <Typography color="textPrimary" component="h3" variant="h3" sx={{ overflowWrap: 'anywhere' }}>
              {formatEventType(event.eventType)}
            </Typography>
            <Stack spacing={1}>
              {fields
                .filter((field) => field.value)
                .map(({ label, value, type }) => (
                  <DetailRow
                    key={label}
                    label={label}
                    actions={
                      type &&
                      value && (
                        <>
                          <ButtonCopy label={label} value={value} />
                          {type === 'transaction' && <LinkExplorer value={value} />}
                        </>
                      )
                    }
                  >
                    <Typography color="text.primary" component="div" variant="body1" sx={{ overflowWrap: 'anywhere', whiteSpace: 'pre-line' }}>
                      {type && value ? (
                        <Tooltip title={value} disableTouchListener>
                          <span>{truncateHash(value, 4, 4)}</span>
                        </Tooltip>
                      ) : (
                        value
                      )}
                    </Typography>
                  </DetailRow>
                ))}
            </Stack>
          </DetailSectionStyled>
          {allocations.length > 0 && (
            <DetailSectionStyled overflow="hidden">
              <DetailSectionHeaderStyled>
                <Typography color="inherit" fontWeight="inherit" variant="body2">
                  {t({ id: 'allocationsWithCount' }, { count: allocations.length })}
                </Typography>
              </DetailSectionHeaderStyled>
              {allocations.map(({ allocation, milestone, key }, index) => (
                <Fragment key={`${key}-${index}`}>
                  {index > 0 && <Divider />}
                  <Box display="flex" flexDirection="column" gap={0.5} px={2} py={1.5}>
                    <Typography mb={0.5} variant="subtitle2" sx={{ overflowWrap: 'anywhere' }}>
                      {allocation.projectTitle || allocation.projectId}
                    </Typography>
                    {allocation.subProjectTitle && <DetailSectionRow label={t({ id: 'auditSubprojectTitle' })} value={allocation.subProjectTitle} />}
                    {allocation.subProjectProId && <DetailSectionRow label={t({ id: 'auditSubProjectProId' })} value={allocation.subProjectProId} />}
                    {milestone.milestoneTitle && <DetailSectionRow label={t({ id: 'auditMilestoneTitle' })} value={milestone.milestoneTitle} />}
                    {milestone.proId && <DetailSectionRow label={t({ id: 'auditMilestoneProId' })} value={milestone.proId} />}
                    <DetailSectionRow label={t({ id: 'amountRcy' })} value={formatEventAmount(milestone.allocatedAmount, event.currencyCustCode) ?? '-'} />
                  </Box>
                </Fragment>
              ))}
            </DetailSectionStyled>
          )}
        </Box>
      </ModalFullScreenContentStyled>
    </Modal>
  )
}

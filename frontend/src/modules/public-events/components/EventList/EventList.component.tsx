import { useTheme } from '@mui/material'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import { ArrowRight2, Box2, FilterRemove } from 'iconsax-react'

import { useSelectedOrganisationName } from 'libs/layout-kit/layout-public/hooks/useSelectedOrganisationName.ts'
import { useTranslations } from 'libs/translations/hooks/useTranslations.ts'
import { ButtonSecondary } from 'libs/ui-kit/components/ButtonSecondary/ButtonSecondary.component.tsx'
import { useCardListLoadMore } from 'libs/ui-kit/components/CardList/CardList.hooks.ts'
import { CardActionStyled, CardDetailStyled, CardListStyled } from 'libs/ui-kit/components/CardList/CardList.styles.tsx'
import { DetailSectionRow } from 'libs/ui-kit/components/DetailSection/DetailSection.component.tsx'
import { EmptyStateTable } from 'libs/ui-kit/components/EmptyStateTable/EmptyStateTable.component.tsx'
import { LoaderCentered } from 'libs/ui-kit/components/LoaderCentered/LoaderCentered.component.tsx'
import { formatEventAmount, formatEventDate, formatEventType } from 'modules/public-events/utils/format.ts'

import type { EventListProps } from './EventList.types'

export const EventList = ({ data, hasFiltersSelected, isFetching, onOpen, onLoadMore }: EventListProps) => {
  const { t } = useTranslations()
  const organisationName = useSelectedOrganisationName()

  const theme = useTheme()

  const events = data?.events ?? []
  const total = data?.total ?? 0

  const { listRef, loadMoreRef, handleLoadMore } = useCardListLoadMore(events.length, isFetching, onLoadMore)

  if (isFetching && !events.length) {
    return (
      <Box py={6}>
        <EmptyStateTable asset={<LoaderCentered size={56} />} hint={t({ id: 'loadingHint' })} message={t({ id: 'loadingMessage' })} />
      </Box>
    )
  }

  if (!events.length) {
    return (
      <Box py={6}>
        {hasFiltersSelected ? (
          <EmptyStateTable
            asset={<FilterRemove color={theme.palette.action.disabled} size={56} variant="Outline" />}
            hint={t({ id: 'noResultsHint' })}
            message={t({ id: 'noResultsMessage' })}
          />
        ) : (
          <EmptyStateTable
            asset={<Box2 color={theme.palette.action.disabled} size={56} variant="Outline" />}
            hint={t({ id: 'noPublicEventsHint' }, { organisation: organisationName })}
            message={t({ id: 'nothingHereMessage' })}
          />
        )}
      </Box>
    )
  }

  return (
    <Box display="flex" flexDirection="column" gap={2}>
      <CardListStyled ref={listRef} aria-busy={isFetching} component="ul">
        {events.map((event) => {
          const [firstProjectTitle, ...remainingProjectTitles] = Array.from(
            new Set(event.allocations.map((allocation) => allocation.projectTitle || allocation.projectId))
          )
          const date = formatEventDate(event.date)
          const amount = formatEventAmount(event.totalAmount, event.currencyCustCode)
          const counterparty = event.vendor
            ? { label: t({ id: 'vendor' }), value: event.vendor }
            : event.fundingEntity && { label: t({ id: 'fundingEntity' }), value: event.fundingEntity }

          return (
            <CardDetailStyled key={event.id} component="li">
              <Box alignItems="center" display="flex" gap={2} justifyContent="space-between">
                <CardActionStyled aria-haspopup="dialog" aria-label={[formatEventType(event.eventType), date].filter(Boolean).join(', ')} onClick={() => onOpen(event)}>
                  <Typography component="span" variant="subtitle2" sx={{ overflowWrap: 'anywhere' }}>
                    {formatEventType(event.eventType)}
                  </Typography>
                </CardActionStyled>
                <ArrowRight2 aria-hidden color={theme.palette.text.secondary} size={16} style={{ flex: 'none' }} />
              </Box>
              <Divider />
              <Box display="flex" flexDirection="column" gap={0.5}>
                {date && <DetailSectionRow label={t({ id: 'eventDate' })} value={date} />}
                {amount && <DetailSectionRow label={t({ id: 'amountRcy' })} value={amount} />}
                {firstProjectTitle && (
                  <DetailSectionRow
                    label={t({ id: 'project' })}
                    value={remainingProjectTitles.length ? `${firstProjectTitle} +${remainingProjectTitles.length}` : firstProjectTitle}
                  />
                )}
                {counterparty && <DetailSectionRow label={counterparty.label} value={counterparty.value} />}
              </Box>
            </CardDetailStyled>
          )
        })}
      </CardListStyled>
      <Box alignItems="center" display="flex" flexDirection="column" gap={1}>
        <Typography color="text.secondary" role="status" variant="body2">
          {t({ id: 'eventsLoadedCount' }, { count: events.length, total })}
        </Typography>
        {events.length < total && (
          <ButtonSecondary ref={loadMoreRef} loading={isFetching} onClick={handleLoadMore} fullWidth>
            {t({ id: 'loadMore' })}
          </ButtonSecondary>
        )}
      </Box>
    </Box>
  )
}

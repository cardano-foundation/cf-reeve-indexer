import { ArrowDown, ArrowUp } from 'iconsax-react'

import { DRAWER_TYPES } from 'consts'
import { TableToolbar } from 'features/common'
import { FieldDateCombobox, FieldText, FieldCombobox } from 'features/forms'
import { Badge, Box, Divider, ToggleButton, ToggleButtonGroup } from 'features/mui/base'
import { useMediaQueries } from 'hooks'
import { useTranslations } from 'libs/translations/hooks/useTranslations'
import { ButtonSecondary } from 'libs/ui-kit/components/ButtonSecondary/ButtonSecondary.component.tsx'
import { DEFAULT_SEARCH_FILTERS_VALUES } from 'modules/public-events/components/SearchFilters/SearchFilters.consts'

import { useSearchActionControls, useSearchQuickFilters, useSearchToolbar } from './SearchToolbar.hooks'
import { SearchIconStyled, SortIconStyled } from './SearchToolbar.styles'
import type { SearchQuickFiltersProps } from './SearchToolbar.types'

const SearchQuickFilters = ({ options }: SearchQuickFiltersProps) => {
  const { t } = useTranslations()

  const { dateFromMaxDate, dateFromMinDate, dateToMaxDate, dateToMinDate, values } = useSearchQuickFilters()

  const { eventTypeOptions, projectOptions, isOptionsLoading } = options

  return (
    <TableToolbar.QuickFilters isFirstFieldSkipped>
      <TableToolbar.QuickFilters.Field maxWidth="20rem" width="100%">
        <FieldText name="search" slotProps={{ input: { startAdornment: <SearchIconStyled /> } }} placeholder={t({ id: 'publicEventsSearchPlaceholder' })} type="text" />
      </TableToolbar.QuickFilters.Field>
      <Divider orientation="vertical" flexItem />
      <TableToolbar.QuickFilters.Field>
        <FieldCombobox label={t({ id: 'project' })} limitTags={1} name="project" options={projectOptions} loading={isOptionsLoading} multiple />
      </TableToolbar.QuickFilters.Field>
      <TableToolbar.QuickFilters.FieldGroup>
        <TableToolbar.QuickFilters.Field>
          <FieldDateCombobox label={t({ id: 'from' })} name="dateFrom" minDate={dateFromMinDate} maxDate={values.dateTo?.isValid() ? values.dateTo : dateFromMaxDate} />
        </TableToolbar.QuickFilters.Field>
        <TableToolbar.QuickFilters.Field>
          <FieldDateCombobox label={t({ id: 'to' })} name="dateTo" minDate={values.dateFrom?.isValid() ? values.dateFrom : dateToMinDate} maxDate={dateToMaxDate} />
        </TableToolbar.QuickFilters.Field>
      </TableToolbar.QuickFilters.FieldGroup>
      <TableToolbar.QuickFilters.Field>
        <FieldCombobox label={t({ id: 'eventType' })} limitTags={1} name="eventType" options={eventTypeOptions} loading={isOptionsLoading} multiple />
      </TableToolbar.QuickFilters.Field>
    </TableToolbar.QuickFilters>
  )
}

const SearchActionControls = () => {
  const { drawer, visibilityCount, hasFiltersTouched } = useSearchActionControls()

  const { type, onDrawerOpen, isDrawerOpen } = drawer

  const totalCount = Object.keys(DEFAULT_SEARCH_FILTERS_VALUES).length

  return (
    <TableToolbar.ActionControls>
      <ToggleButtonGroup aria-label="Public events toolbar control actions" value={type}>
        {visibilityCount < totalCount && (
          <Badge color="success" variant="dot" invisible={isDrawerOpen || !hasFiltersTouched}>
            <ToggleButton value={DRAWER_TYPES.FILTERS} onClick={onDrawerOpen}>
              <SortIconStyled />
            </ToggleButton>
          </Badge>
        )}
      </ToggleButtonGroup>
    </TableToolbar.ActionControls>
  )
}

const SearchCompactActionControls = () => {
  const { t } = useTranslations()

  const { drawer, filters, sorting } = useSearchToolbar()

  const { sortBy, sortOrder, handleSorting } = sorting

  const isOldest = sortBy === 'date' && sortOrder === 'asc'

  return (
    <Box display="flex" gap={1} justifyContent="space-between" width="100%">
      <Badge color="success" variant="dot" invisible={!filters.hasFiltersSelected}>
        <ButtonSecondary value={DRAWER_TYPES.FILTERS} startIcon={<SortIconStyled />} onClick={(event) => drawer.onDrawerOpen(event, DRAWER_TYPES.FILTERS)}>
          {t({ id: 'filterAndSearch' })}
        </ButtonSecondary>
      </Badge>
      <ButtonSecondary
        aria-label={t({ id: isOldest ? 'sortedByDateOldest' : 'sortedByDateNewest' })}
        endIcon={isOldest ? <ArrowUp size={20} /> : <ArrowDown size={20} />}
        onClick={() => handleSorting('date', isOldest ? 'desc' : 'asc')}
      >
        {t({ id: isOldest ? 'oldest' : 'newest' })}
      </ButtonSecondary>
    </Box>
  )
}

export const SearchToolbar = () => {
  const { isTablet } = useMediaQueries()

  const { drawer, filters, options } = useSearchToolbar()

  const { hasFiltersTouched } = filters

  if (isTablet) return <SearchCompactActionControls />

  return (
    <TableToolbar {...{ drawer, hasFiltersTouched }}>
      <SearchQuickFilters {...{ options }} />
      <SearchActionControls />
    </TableToolbar>
  )
}

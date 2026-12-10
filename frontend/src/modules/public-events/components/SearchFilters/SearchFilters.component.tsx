import { Form } from 'formik'

import { FieldCombobox, FieldDateCombobox, FieldNumeric, FieldText } from 'features/forms'
import { Grid, Divider, Typography } from 'features/mui/base'
import { useMediaQueries } from 'hooks'
import { useTranslations } from 'libs/translations/hooks/useTranslations'
import { SearchIconStyled } from 'modules/public-events/components/SearchToolbar/SearchToolbar.styles'

import { useSearchFilters } from './SearchFilters.hooks'

export const SearchFilters = () => {
  const { t } = useTranslations()
  const { isTablet } = useMediaQueries()

  const { values, dateFromMaxDate, dateFromMinDate, dateToMaxDate, dateToMinDate, options } = useSearchFilters()

  const { eventTypeOptions, projectOptions, isOptionsLoading } = options

  return (
    <Form id="public-events-filters" noValidate>
      <Grid container flexDirection="column" size="grow" spacing={4} width="100%">
        <Grid container size="grow" columnSpacing={2} rowSpacing={3}>
          <Typography variant="h3">{t({ id: 'eventDetails' })}</Typography>
          {isTablet && (
            <Grid size={12}>
              <FieldText
                name="search"
                slotProps={{ input: { startAdornment: <SearchIconStyled /> }, htmlInput: { 'aria-label': t({ id: 'search' }) } }}
                placeholder={t({ id: 'publicEventsSearchPlaceholder' })}
                type="text"
              />
            </Grid>
          )}
          <Grid size={12}>
            <FieldCombobox label={t({ id: 'project' })} name="project" options={projectOptions} loading={isOptionsLoading} multiple />
          </Grid>
          <Grid size={12}>
            <FieldDateCombobox label={t({ id: 'from' })} name="dateFrom" minDate={dateFromMinDate} maxDate={values.dateTo?.isValid() ? values.dateTo : dateFromMaxDate} />
          </Grid>
          <Grid size={12}>
            <FieldDateCombobox label={t({ id: 'to' })} name="dateTo" minDate={values.dateFrom?.isValid() ? values.dateFrom : dateToMinDate} maxDate={dateToMaxDate} />
          </Grid>
          <Grid size={12}>
            <FieldCombobox label={t({ id: 'eventType' })} name="eventType" options={eventTypeOptions} loading={isOptionsLoading} multiple />
          </Grid>
        </Grid>
        <Divider flexItem orientation="horizontal" />
        <Grid container size="grow" columnSpacing={2} rowSpacing={3}>
          <Typography variant="h3">{t({ id: 'amount' })}</Typography>
          <Grid size={12}>
            <FieldNumeric label={t({ id: 'minAmount' })} name="minAmount" />
          </Grid>
          <Grid size={12}>
            <FieldNumeric label={t({ id: 'maxAmount' })} name="maxAmount" />
          </Grid>
        </Grid>
      </Grid>
    </Form>
  )
}

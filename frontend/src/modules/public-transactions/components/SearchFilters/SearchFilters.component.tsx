import { Form } from 'formik'

import { FieldCombobox, FieldDateCombobox, FieldNumeric } from 'features/forms'
import { Grid, Divider, Typography } from 'features/mui/base'
import { useTranslations } from 'libs/translations/hooks/useTranslations'

import { useSearchFilters } from './SearchFilters.hooks'

export const SearchFilters = () => {
  const { t } = useTranslations()

  const { values, dateFromMaxDate, dateFromMinDate, dateToMaxDate, dateToMinDate, options, isTransactionNumbersLoading, transactionNumberSearchTerm, setTransactionNumberSearchTerm, debouncedTransactionNumberSearchTerm } = useSearchFilters()

  const {
    costCenterOptions,
    counterpartyOptions,
    counterpartyTypeOptions,
    currencyOptions,
    documentNumberOptions,
    eventOptions,
    projectOptions,
    transactionNumberOptions,
    transactionTypeOptions,
    vatCodeOptions,
    isOptionsLoading
  } = options

  return (
    <Form id="public-transactions-filters" noValidate>
      <Grid container flexDirection="column" size="grow" spacing={4} width="100%">
        <Grid container size="grow" columnSpacing={2} rowSpacing={3}>
          <Typography variant="h3">{t({ id: 'transactionDetails' })}</Typography>
          <Grid size={12}>
            <FieldDateCombobox label={t({ id: 'from' })} name="dateFrom" minDate={dateFromMinDate} maxDate={values.dateTo?.isValid() ? values.dateTo : dateFromMaxDate} />
          </Grid>
          <Grid size={12}>
            <FieldDateCombobox label={t({ id: 'to' })} name="dateTo" minDate={values.dateFrom?.isValid() ? values.dateFrom : dateToMinDate} maxDate={dateToMaxDate} />
          </Grid>
          <Grid size={12}>
            <FieldCombobox 
              label={t({ id: 'transactionNumber' })} 
              name="transactionNumber" 
              options={transactionNumberOptions}
              loading={isTransactionNumbersLoading}
              multiple
              noOptionsText={debouncedTransactionNumberSearchTerm ? t({ id: 'noOptionsTransactionNumber' }) : t({ id: 'transactionNumberSearchPlaceholder' })}
              inputValue={transactionNumberSearchTerm} 
              onInputChange={(_event, value, reason) => { 
                if (!['reset', 'selectOption', 'removeOption'].includes(reason)) setTransactionNumberSearchTerm(value) }}
              filterOptions={(x) => x} />
          </Grid>
          <Grid size={12}>
            <FieldCombobox label={t({ id: 'transactionType' })} name="transactionType" options={transactionTypeOptions} loading={isOptionsLoading} multiple />
          </Grid>
        </Grid>
        <Divider flexItem orientation="horizontal" />
        <Grid container size="grow" columnSpacing={2} rowSpacing={3}>
          <Typography variant="h3">{t({ id: 'transactionItems' })}</Typography>
          <Grid size={12}>
            <FieldCombobox label={t({ id: 'documentNumber' })} name="documentNumber" options={documentNumberOptions} loading={isOptionsLoading} multiple />
          </Grid>
          <Grid size={12}>
            <FieldCombobox label={t({ id: 'currency' })} name="currency" options={currencyOptions} loading={isOptionsLoading} multiple />
          </Grid>
          <Grid size={6}>
            <FieldNumeric label={t({ id: 'minAmountFCY' })} name="minAmountFcy" />
          </Grid>
          <Grid size={6}>
            <FieldNumeric label={t({ id: 'maxAmountFCY' })} name="maxAmountFcy" />
          </Grid>
          <Grid size={6}>
            <FieldNumeric label={t({ id: 'minAmountLCY' })} name="minAmountLcy" />
          </Grid>
          <Grid size={6}>
            <FieldNumeric label={t({ id: 'maxAmountLCY' })} name="maxAmountLcy" />
          </Grid>
          <Grid size={12}>
            <FieldCombobox label={t({ id: 'vatCode' })} name="vatCode" options={vatCodeOptions} loading={isOptionsLoading} multiple />
          </Grid>
          <Grid size={12}>
            <FieldCombobox label={t({ id: 'costCenter' })} name="costCenter" options={costCenterOptions} loading={isOptionsLoading} multiple />
          </Grid>
          <Grid size={12}>
            <FieldCombobox label={t({ id: 'projectCode' })} name="project" options={projectOptions} loading={isOptionsLoading} multiple />
          </Grid>
          <Grid size={12}>
            <FieldCombobox label={t({ id: 'counterparty' })} name="counterparty" options={counterpartyOptions} loading={isOptionsLoading} multiple />
          </Grid>
          <Grid size={12}>
            <FieldCombobox label={t({ id: 'counterpartyType' })} name="counterpartyType" options={counterpartyTypeOptions} loading={isOptionsLoading} multiple />
          </Grid>
          <Grid size={12}>
            <FieldCombobox label={t({ id: 'event' })} name="event" options={eventOptions} loading={isOptionsLoading} multiple />
          </Grid>
        </Grid>
      </Grid>
    </Form>
  )
}

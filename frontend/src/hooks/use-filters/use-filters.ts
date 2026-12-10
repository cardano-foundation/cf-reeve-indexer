import { FormikContextType } from 'formik'
import { useEffect, useState } from 'react'

import { useDebounce, useMediaQueries } from 'hooks'

interface FiltersState<FiltersValues extends Record<string, unknown>, QuickFiltersValues extends Record<string, unknown>> {
  initialFiltersValues: FiltersValues
  initialQuickFiltersValues: QuickFiltersValues
  filters: FormikContextType<FiltersValues>
  quickFilters: FormikContextType<QuickFiltersValues>
  isDrawerOpen?: boolean
}

export const useFilters = <FiltersValues extends Record<string, unknown>, QuickFiltersValues extends Record<string, unknown>>(
  state: FiltersState<FiltersValues, QuickFiltersValues>
) => {
  const { initialFiltersValues, initialQuickFiltersValues, filters, quickFilters, isDrawerOpen } = state

  const [combinedFilters, setCombinedFilters] = useState<FiltersValues & QuickFiltersValues>({ ...initialQuickFiltersValues, ...initialFiltersValues })

  const debouncedQuickFilters = useDebounce(quickFilters.values)

  const { isTablet } = useMediaQueries()

  const hasFiltersSelected = Object.values(combinedFilters).some((value) => (Array.isArray(value) ? value.length > 0 : Boolean(value)))
  const hasFiltersTouched = filters.dirty && Object.values(filters.touched).some((touched) => Boolean(touched))

  const areBothFiltersPristine = !filters.dirty && !quickFilters.dirty
  const isInitialFiltersState = JSON.stringify(combinedFilters) === JSON.stringify({ ...initialQuickFiltersValues, ...initialFiltersValues })
  const isClearDisabled = areBothFiltersPristine && isInitialFiltersState
  const isApplyDisabled = (areBothFiltersPristine && isInitialFiltersState) || !filters.isValid

  const handleClearFilters = () => {
    filters.resetForm({ values: initialFiltersValues, touched: {} })
    quickFilters.resetForm({ values: initialQuickFiltersValues, touched: {} })
  }

  useEffect(() => {
    if (!isDrawerOpen || !isTablet) return

    const activeValues = { ...combinedFilters, ...quickFilters.values }

    filters.setValues((prevValues) => ({
      ...prevValues,
      ...Object.fromEntries(Object.entries(activeValues).filter(([key]) => Object.prototype.hasOwnProperty.call(prevValues, key)))
    }))
  }, [isDrawerOpen])

  useEffect(() => {
    filters.setValues((prevValues) => ({
      ...prevValues,
      ...Object.fromEntries(Object.entries(quickFilters.values).filter(([key]) => Object.prototype.hasOwnProperty.call(prevValues, key)))
    }))
  }, [quickFilters.values, filters.setValues])

  useEffect(() => {
    quickFilters.setValues((prevValues) => ({
      ...prevValues,
      ...Object.fromEntries(Object.entries(filters.values).filter(([key]) => Object.prototype.hasOwnProperty.call(prevValues, key)))
    }))
  }, [filters.submitCount, quickFilters.setValues])

  useEffect(() => {
    if (!quickFilters.isValid) return
    setCombinedFilters((prevState) => ({ ...prevState, ...debouncedQuickFilters }))
  }, [debouncedQuickFilters])

  useEffect(() => {
    setCombinedFilters((prevState) => ({ ...prevState, ...filters.values }))
  }, [filters.submitCount])

  return { combinedFilters, handleClearFilters, hasFiltersSelected, hasFiltersTouched, isApplyDisabled, isClearDisabled }
}

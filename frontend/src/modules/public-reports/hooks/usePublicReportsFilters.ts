import { useFilters } from 'hooks'
import { useLayoutPublicContext } from 'libs/layout-kit/layout-public/hooks/useLayoutPublicContext'
import { DEFAULT_REPORTS_FILTERS_VALUES } from 'modules/public-reports/components/ReportsFilters/ReportsFilters.consts'
import { useReportsDrawerFiltersForm } from 'modules/public-reports/components/ReportsFilters/ReportsFilters.hooks'
import { DEFAULT_REPORTS_QUICK_FILTERS_VALUES } from 'modules/public-reports/components/ReportsToolbar/ReportsToolbar.consts'
import { useReportsQuickFiltersForm } from 'modules/public-reports/components/ReportsToolbar/ReportsToolbar.hooks'

export const usePublicReportsFilters = () => {
  const { quickFilters } = useReportsQuickFiltersForm()
  const { filters } = useReportsDrawerFiltersForm()
  const { isDrawerOpen } = useLayoutPublicContext()

  const { combinedFilters, handleClearFilters, hasFiltersSelected, hasFiltersTouched, isApplyDisabled, isClearDisabled } = useFilters({
    initialFiltersValues: DEFAULT_REPORTS_FILTERS_VALUES,
    initialQuickFiltersValues: DEFAULT_REPORTS_QUICK_FILTERS_VALUES,
    filters,
    quickFilters,
    isDrawerOpen
  })

  return {
    combinedFilters,
    filters,
    quickFilters,
    handleClearFilters,
    hasFiltersSelected,
    hasFiltersTouched,
    isApplyDisabled,
    isClearDisabled
  }
}

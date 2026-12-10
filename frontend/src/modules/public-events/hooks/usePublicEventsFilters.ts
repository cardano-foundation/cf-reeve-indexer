import { useSearchParams } from 'react-router-dom'

import { useFilters } from 'hooks'
import { useLayoutPublicContext } from 'libs/layout-kit/layout-public/hooks/useLayoutPublicContext.ts'
import { DEFAULT_SEARCH_FILTERS_VALUES } from 'modules/public-events/components/SearchFilters/SearchFilters.consts.ts'
import { useSearchDrawerFiltersForm } from 'modules/public-events/components/SearchFilters/SearchFilters.hooks.ts'
import { DEFAULT_SEARCH_QUICK_FILTERS_VALUES } from 'modules/public-events/components/SearchToolbar/SearchToolbar.consts.ts'
import { useSearchQuickFiltersForm } from 'modules/public-events/components/SearchToolbar/SearchToolbar.hooks.ts'

export const usePublicEventsFilters = (lockedProjectId?: string | null) => {
  const { quickFilters } = useSearchQuickFiltersForm(lockedProjectId)
  const { filters } = useSearchDrawerFiltersForm(lockedProjectId)
  const { isDrawerOpen } = useLayoutPublicContext()

  const { combinedFilters, handleClearFilters, hasFiltersSelected, hasFiltersTouched, isApplyDisabled, isClearDisabled } = useFilters({
    initialFiltersValues: DEFAULT_SEARCH_FILTERS_VALUES,
    initialQuickFiltersValues: DEFAULT_SEARCH_QUICK_FILTERS_VALUES,
    filters,
    quickFilters,
    isDrawerOpen
  })

  const [, setSearchParams] = useSearchParams()

  const handleClearAllFilters = () => {
    handleClearFilters()
    setSearchParams(
      (params) => {
        params.delete('projectId')
        return params
      },
      { replace: true }
    )
  }

  return {
    combinedFilters,
    filters,
    quickFilters,
    handleClearFilters: handleClearAllFilters,
    hasFiltersSelected,
    hasFiltersTouched,
    isApplyDisabled,
    isClearDisabled
  }
}

import { useFilters } from 'hooks'
import { useLayoutPublicContext } from 'libs/layout-kit/layout-public/hooks/useLayoutPublicContext.ts'
import { DEFAULT_AUDIT_FILTERS_VALUES } from 'modules/public-events-auditor/components/AuditFilterBar/AuditFilterBar.consts.ts'
import { useAuditDrawerFiltersForm, useAuditQuickFiltersForm } from 'modules/public-events-auditor/components/AuditFilterBar/AuditFilterBar.hooks.ts'

export const useFundingAuditFilters = () => {
  const { quickFilters } = useAuditQuickFiltersForm()
  const { filters } = useAuditDrawerFiltersForm()
  const { isDrawerOpen } = useLayoutPublicContext()

  const { combinedFilters, handleClearFilters, hasFiltersSelected, isApplyDisabled, isClearDisabled } = useFilters({
    initialFiltersValues: DEFAULT_AUDIT_FILTERS_VALUES,
    initialQuickFiltersValues: DEFAULT_AUDIT_FILTERS_VALUES,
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
    isApplyDisabled,
    isClearDisabled
  }
}

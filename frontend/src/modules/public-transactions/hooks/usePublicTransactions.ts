import { useMediaQuery, useTheme } from '@mui/material'

import { usePagination } from 'libs/hooks/usePagination.ts'
import { useSorting } from 'libs/hooks/useSorting'
import { useLayoutPublicContext } from 'libs/layout-kit/layout-public/hooks/useLayoutPublicContext.ts'
import { useSearchFiltersOptions } from 'modules/public-transactions/components/SearchFilters/SearchFilters.hooks.ts'
import { usePublicTransactionsFilters } from 'modules/public-transactions/hooks/usePublicTransactionsFilters.ts'
import { usePublicTransactionsQueries } from 'modules/public-transactions/hooks/usePublicTransactionsQueries.ts'
import { TRANSACTIONS_MIN_WIDTH } from 'modules/public-transactions/utils/breakpoints.ts'

export const usePublicTransactions = () => {
  const theme = useTheme()
  const isSmallScreen = useMediaQuery(theme.breakpoints.down(TRANSACTIONS_MIN_WIDTH), { noSsr: true })

  const drawer = useLayoutPublicContext()

  const filters = usePublicTransactionsFilters()

  const pagination = usePagination()

  const sorting = useSorting({ field: 'entryDate', sort: 'desc' })

  const options = useSearchFiltersOptions(filters.quickFilters.values.transactionNumber ?? [])

  const data = usePublicTransactionsQueries({
    filters: filters.combinedFilters,
    pagination: { page: pagination.page, size: pagination.rowsPerPage },
    sorting: { sortBy: sorting.sortBy, sortOrder: sorting.sortOrder },
    isEnabled: !isSmallScreen
  })

  const hasEmptyPageState = !data.isFetching && !filters.hasFiltersSelected && !data.transactions?.transactions?.length

  return {
    data: { ...data, hasEmptyPageState },
    drawer,
    filters,
    options,
    pagination,
    sorting,
    isSmallScreen
  }
}

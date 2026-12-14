import { useMemo } from 'react'

import { useGetPublicTransactionsModel } from 'libs/models/transactions-model/GetPublicTransactions/GetPublicTransactionsModel.service.ts'
import { SearchFiltersValues } from 'modules/public-transactions/components/SearchFilters/SearchFilters.types'
import { SearchQuickFiltersValues } from 'modules/public-transactions/components/SearchToolbar/SearchToolbar.types'
import { mapSearchFiltersToRequestBody, mapSearchSortToRequestParameters } from 'modules/public-transactions/utils/payload.ts'
import { useLayoutPublicContext } from 'libs/layout-kit/layout-public/hooks/useLayoutPublicContext'

interface PublicTransactionsQueriesState {
  filters: SearchQuickFiltersValues & SearchFiltersValues
  pagination: { page: number; size: number }
  sorting: { sortBy: string; sortOrder: 'asc' | 'desc' | null | undefined }
  isEnabled: boolean
}

export const usePublicTransactionsQueries = (state: PublicTransactionsQueriesState) => {
  const {
    filters,
    pagination: { page, size },
    sorting: { sortBy, sortOrder },
    isEnabled
  } = state

  const { selectedOrganisation } = useLayoutPublicContext()

  const filtersPayload = useMemo(() => mapSearchFiltersToRequestBody(filters), [filters])

  const hasSomeFilters = Object.values(filtersPayload).some((value) => Boolean(value))

  const { transactions, isTransactionsFetching } = useGetPublicTransactionsModel(
    {
      parameters: { page, size, sort: mapSearchSortToRequestParameters(sortBy, sortOrder) },
      body: {
        organisationId: selectedOrganisation,
        ...(hasSomeFilters ? filtersPayload : {})
      }
    },
    [selectedOrganisation, filters, page, size, sortBy, sortOrder],
    Boolean(selectedOrganisation) && isEnabled
  )

  const isFetching = isTransactionsFetching

  return { transactions, isFetching }
}

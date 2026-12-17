import { type ReactNode } from 'react'

import { useSorting } from 'libs/hooks/useSorting'
import { useSearchFiltersOptions } from 'modules/public-events/components/SearchFilters/SearchFilters.hooks'
import { usePublicEventsFilters } from 'modules/public-events/hooks/usePublicEventsFilters'

export interface PublicEventsContextProps {
  filters: ReturnType<typeof usePublicEventsFilters>
  options: ReturnType<typeof useSearchFiltersOptions>
  sorting: ReturnType<typeof useSorting>
}

export interface PublicEventsContextProviderProps {
  children: ReactNode
  value: PublicEventsContextProps
}

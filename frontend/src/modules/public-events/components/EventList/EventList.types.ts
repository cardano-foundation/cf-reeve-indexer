import type { EventView, PostPublicEventsResponse200 } from 'libs/api-connectors/backend-connector-reeve/api/events/publicEventsApi.types.ts'

export interface EventListProps {
  data: PostPublicEventsResponse200 | null
  hasFiltersSelected: boolean
  isFetching: boolean
  onOpen: (event: EventView) => void
  onLoadMore: () => void
}

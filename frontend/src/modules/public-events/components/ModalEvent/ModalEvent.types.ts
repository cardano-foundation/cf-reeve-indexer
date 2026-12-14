import type { EventView } from 'libs/api-connectors/backend-connector-reeve/api/events/publicEventsApi.types.ts'

export interface ModalEventProps {
  event: EventView
  isOpen: boolean
  onClose: () => void
}

export interface EventDetailField {
  label: string
  value: string | null
  type?: 'hash' | 'transaction'
}
